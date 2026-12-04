// oxlint-disable no-inline-comments
import sharp from "sharp";
import type { Metadata } from "sharp";
import { z } from "zod";

// ---- config -----------------------------------------------------------

const ALLOWED_TYPES = ["jpeg", "png", "webp", "gif", "avif"] as const;
type AllowedType = (typeof ALLOWED_TYPES)[number];

const MAX_BYTES = 8 * 1024 * 1024; // 8 MB decoded
const MAX_BASE64_CHARS = Math.ceil((MAX_BYTES * 4) / 3) + 4096; // rough upper bound incl. data-url prefix
const MAX_DIMENSION = 8000; // px, per side
const MAX_PIXELS = 40_000_000; // ~40MP, guards against decompression bombs (e.g. 1x100000px)

// magic bytes; checked on the decoded buffer before we even touch sharp
const SIGNATURES: Record<AllowedType, (buf: Buffer) => boolean> = {
  png: (b) =>
    b.length >= 8 &&
    b[0] === 0x89 &&
    b[1] === 0x50 &&
    b[2] === 0x4e &&
    b[3] === 0x47,
  jpeg: (b) => b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff,
  gif: (b) =>
    b.length >= 6 &&
    b[0] === 0x47 &&
    b[1] === 0x49 &&
    b[2] === 0x46 &&
    b[3] === 0x38 &&
    (b[4] === 0x37 || b[4] === 0x39) &&
    b[5] === 0x61,
  webp: (b) =>
    b.length >= 12 &&
    b.toString("ascii", 0, 4) === "RIFF" &&
    b.toString("ascii", 8, 12) === "WEBP",
  avif: (b) => b.length >= 12 && b.toString("ascii", 4, 12) === "ftypavif",
};

// ---- result type --------------------------------------------------------

export type ImageValidationResult =
  | {
      ok: true;
      buffer: Buffer;
      type: AllowedType;
      width: number;
      height: number;
    }
  | { ok: false; reason: string };

// ---- core validator -------------------------------------------------------

export async function validateBase64Image(
  input: string
): Promise<ImageValidationResult> {
  // 1. cheap length guard before any allocation
  if (input.length === 0) {
    return { ok: false, reason: "empty input" };
  }
  if (input.length > MAX_BASE64_CHARS) {
    return { ok: false, reason: "payload too large" };
  }

  // strip data-url prefix if present, and capture declared mime for cross-check
  let declaredMime: string | null = null;
  let raw = input;
  const dataUrlMatch = /^data:(?<mime>[^;]+);base64,(?<data>.*)$/su.exec(input);
  if (dataUrlMatch) {
    declaredMime = dataUrlMatch.groups?.mime ?? null;
    raw = dataUrlMatch.groups?.data ?? "";
  }

  // strict base64 charset check (avoids Buffer.from silently dropping bad chars)
  if (!/^[A-Za-z0-9+/]+={0,2}$/u.test(raw)) {
    return { ok: false, reason: "not valid base64" };
  }

  let buf: Buffer;
  try {
    buf = Buffer.from(raw, "base64");
  } catch {
    return { ok: false, reason: "base64 decode failed" };
  }

  // round-trip check: catches truncated/padded garbage Buffer.from would otherwise accept
  if (buf.toString("base64").replace(/=+$/u, "") !== raw.replace(/=+$/u, "")) {
    return { ok: false, reason: "base64 decode mismatch" };
  }

  if (buf.length === 0) {
    return { ok: false, reason: "decoded to empty buffer" };
  }
  if (buf.length > MAX_BYTES) {
    return { ok: false, reason: "decoded image too large" };
  }

  // 3. magic byte sniff -> reject before handing untrusted bytes to a decoder for types we don't allow
  const sniffedType = ALLOWED_TYPES.find((t) => SIGNATURES[t](buf));

  if (!sniffedType) {
    return { ok: false, reason: "unrecognized or disallowed image format" };
  }

  // optional: if a data-url mime was declared, it must agree with the sniffed type (defense against spoofing)
  if (
    declaredMime !== null &&
    !declaredMime.toLowerCase().includes(sniffedType)
  ) {
    return {
      ok: false,
      reason: "declared mime type does not match file contents",
    };
  }

  // 4. real decode -- this is what actually catches corrupted bodies, truncated streams,
  //    and most polyglot/embedded-payload tricks. sharp uses libvips, not a JS parser.
  let meta: Metadata;
  try {
    meta = await sharp(buf, {
      limitInputPixels: MAX_PIXELS,
      failOn: "error",
    }).metadata();
  } catch {
    return {
      ok: false,
      reason: "image failed to decode (corrupted or unsupported)",
    };
  }

  if (meta.width === undefined || meta.height === undefined) {
    return { ok: false, reason: "could not read image dimensions" };
  }

  // 5. dimension limits -- separate from MAX_PIXELS so you get a clearer error message
  if (meta.width > MAX_DIMENSION || meta.height > MAX_DIMENSION) {
    return {
      ok: false,
      reason: `image dimensions exceed ${MAX_DIMENSION}px limit`,
    };
  }
  if (meta.width * meta.height > MAX_PIXELS) {
    return { ok: false, reason: "image pixel count too high" };
  }

  // format reported by sharp should agree with our sniff; if not, something's off
  if (meta.format && meta.format !== sniffedType) {
    return {
      ok: false,
      reason: "format mismatch between signature and decoder",
    };
  }

  return {
    ok: true,
    buffer: buf,
    type: sniffedType,
    width: meta.width,
    height: meta.height,
  };
}

// ---- zod schema for orpc input ---------------------------------------------

/**
 * Use with .input(z.object({ image: base64ImageSchema })) on an orpc procedure.
 * On success the parsed value is replaced with the validated Buffer + metadata,
 * so the handler never has to re-validate or re-decode.
 */
export const base64ImageSchema = z
  .string()
  .superRefine(async (val, ctx) => {
    const result = await validateBase64Image(val);
    if (!result.ok) {
      ctx.addIssue({ code: "custom", message: result.reason });
    }
  })
  .transform(async (val) => {
    // superRefine already validated; this just re-resolves once more to attach the parsed data.
    // (zod runs transforms after all refinements pass)
    const result = await validateBase64Image(val);
    if (!result.ok) {
      throw new Error(result.reason);
    } // unreachable if superRefine passed
    return result;
  });
