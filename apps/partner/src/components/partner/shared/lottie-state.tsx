import lottie from "lottie-web";
import type { AnimationItem, LottiePlayer } from "lottie-web";
import { useEffect, useRef } from "react";
import type { ReactNode } from "react";

type LottieSource = object | string;

type ZipEntry = {
  name: string;
  method: number;
  compSize: number;
  localOffset: number;
};

const dotLottieCache = new Map<string, object>();

function isLottiePlayer(value: unknown): value is LottiePlayer {
  return (
    typeof value === "object" &&
    value !== null &&
    "loadAnimation" in value &&
    typeof value.loadAnimation === "function"
  );
}

function getLottiePlayer(): LottiePlayer {
  const candidate: unknown = lottie;
  if (isLottiePlayer(candidate)) {
    return candidate;
  }
  if (typeof candidate === "object" && candidate !== null && "default" in candidate) {
    const nested: unknown = candidate.default;
    if (isLottiePlayer(nested)) {
      return nested;
    }
  }
  return lottie;
}

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readZipCentralDirectory(bytes: Uint8Array): ZipEntry[] {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let eocdOffset = -1;
  for (let i = bytes.byteLength - 22; i >= 0; i -= 1) {
    if (view.getUint32(i, true) === 0x06_05_4b_50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset < 0) {
    throw new Error("Invalid .lottie archive: missing EOCD");
  }

  const totalEntries = view.getUint16(eocdOffset + 10, true);
  let offset = view.getUint32(eocdOffset + 16, true);
  const decoder = new TextDecoder();
  const entries: ZipEntry[] = [];

  for (let i = 0; i < totalEntries; i += 1) {
    if (view.getUint32(offset, true) !== 0x02_01_4b_50) {
      throw new Error("Invalid .lottie archive: bad central directory entry");
    }
    const method = view.getUint16(offset + 10, true);
    const compSize = view.getUint32(offset + 20, true);
    const nameLen = view.getUint16(offset + 28, true);
    const extraLen = view.getUint16(offset + 30, true);
    const commentLen = view.getUint16(offset + 32, true);
    const localOffset = view.getUint32(offset + 42, true);
    const name = decoder.decode(bytes.subarray(offset + 46, offset + 46 + nameLen));

    entries.push({ name, method, compSize, localOffset });
    offset += 46 + nameLen + extraLen + commentLen;
  }

  return entries;
}

async function readZipEntryBytes(
  bytes: Uint8Array,
  entry: ZipEntry,
): Promise<Uint8Array> {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const localNameLen = view.getUint16(entry.localOffset + 26, true);
  const localExtraLen = view.getUint16(entry.localOffset + 28, true);
  const dataStart = entry.localOffset + 30 + localNameLen + localExtraLen;
  const compressed = bytes.subarray(dataStart, dataStart + entry.compSize);

  if (entry.method === 0) {
    return new Uint8Array(compressed);
  }

  const stream = new Blob([new Uint8Array(compressed)])
    .stream()
    .pipeThrough(new DecompressionStream("deflate-raw"));
  const buffer = await new Response(stream).arrayBuffer();
  return new Uint8Array(buffer);
}

async function readZipEntryText(bytes: Uint8Array, entry: ZipEntry): Promise<string> {
  const data = await readZipEntryBytes(bytes, entry);
  return new TextDecoder().decode(data);
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunkSize = 0x80_00;
  for (let i = 0; i < bytes.byteLength; i += chunkSize) {
    binary += String.fromCodePoint(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function getImageMime(filename: string): string {
  const lower = filename.toLowerCase();
  if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) {
    return "image/jpeg";
  }
  if (lower.endsWith(".webp")) {
    return "image/webp";
  }
  if (lower.endsWith(".svg")) {
    return "image/svg+xml";
  }
  if (lower.endsWith(".gif")) {
    return "image/gif";
  }
  return "image/png";
}

function getManifestAnimId(manifestText: string): string | null {
  const parsed: unknown = JSON.parse(manifestText);
  if (!isPlainRecord(parsed) || !Array.isArray(parsed.animations)) {
    return null;
  }
  const first: unknown = parsed.animations[0];
  if (isPlainRecord(first) && typeof first.id === "string") {
    return first.id;
  }
  return null;
}

async function resolveAnimationData(source: LottieSource): Promise<unknown> {
  if (typeof source !== "string") {
    return structuredClone(source);
  }

  const cached = dotLottieCache.get(source);
  if (cached !== undefined) {
    return structuredClone(cached);
  }

  const response = await fetch(source);
  if (!response.ok) {
    throw new Error(`Failed to fetch Lottie asset (${response.status})`);
  }

  if (source.endsWith(".json")) {
    const json: unknown = await response.json();
    if (isPlainRecord(json)) {
      dotLottieCache.set(source, json);
    }
    return structuredClone(json);
  }

  const bytes = new Uint8Array(await response.arrayBuffer());
  const entries = readZipCentralDirectory(bytes);
  const manifestEntry = entries.find((e) => e.name === "manifest.json");

  let animId: string | null = null;
  if (manifestEntry !== undefined) {
    const manifestText = await readZipEntryText(bytes, manifestEntry);
    animId = getManifestAnimId(manifestText);
  }

  const targetEntry =
    (animId === null
      ? undefined
      : entries.find(
          (e) =>
            e.name === `animations/${animId}.json` || e.name === `a/${animId}.json`,
        )) ??
    entries.find(
      (e) =>
        (e.name.startsWith("animations/") || e.name.startsWith("a/")) &&
        e.name.endsWith(".json"),
    );

  if (targetEntry === undefined) {
    throw new Error("No animation JSON found inside .lottie archive");
  }

  const animJson: unknown = JSON.parse(await readZipEntryText(bytes, targetEntry));

  if (isPlainRecord(animJson) && Array.isArray(animJson.assets)) {
    const imageEntries = entries.filter(
      (e) => e.name.startsWith("images/") || e.name.startsWith("i/"),
    );
    if (imageEntries.length > 0) {
      const resolvedImages = await Promise.all(
        imageEntries.map(async (imgEntry) => {
          const imgBytes = await readZipEntryBytes(bytes, imgEntry);
          const fileName = imgEntry.name.slice(imgEntry.name.lastIndexOf("/") + 1);
          const dataUrl = `data:${getImageMime(fileName)};base64,${bytesToBase64(imgBytes)}`;
          return [fileName, dataUrl] as const;
        }),
      );
      const imageMap = new Map<string, string>(resolvedImages);
      for (const asset of animJson.assets) {
        if (isPlainRecord(asset) && typeof asset.p === "string") {
          const dataUrl = imageMap.get(asset.p);
          if (dataUrl !== undefined) {
            asset.u = "";
            asset.p = dataUrl;
            asset.e = 1;
          }
        }
      }
    }
  }

  if (isPlainRecord(animJson)) {
    dotLottieCache.set(source, animJson);
  }
  return structuredClone(animJson);
}

function LottieCanvas({
  animationData,
  className = "h-full w-full",
}: {
  animationData: LottieSource;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    let anim: AnimationItem | null = null;
    let cancelled = false;

    const mount = async () => {
      try {
        const resolved = await resolveAnimationData(animationData);
        if (cancelled || container === null) {
          return;
        }
        container.replaceChildren();
        anim = getLottiePlayer().loadAnimation({
          container,
          renderer: "svg",
          loop: true,
          autoplay: true,
          animationData: resolved,
          rendererSettings: {
            preserveAspectRatio: "xMidYMid meet",
          },
        });
      } catch {
        // Ignore cancelled/invalid animation loads rather than crashing the view.
      }
    };

    void mount();

    return () => {
      cancelled = true;
      anim?.destroy();
      container?.replaceChildren();
    };
  }, [animationData]);

  return (
    <div
      ref={containerRef}
      className={className}
      style={{ width: "100%", height: "100%" }}
      aria-hidden="true"
    />
  );
}

type LottieEmptyStateProps = {
  animationData: LottieSource;
  title: string;
  description?: string;
  action?: ReactNode;
  compact?: boolean;
};

export function LottieEmptyState({
  animationData,
  title,
  description,
  action,
  compact = false,
}: LottieEmptyStateProps) {
  return (
    <div
      className={`flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-200 bg-white text-center ${
        compact ? "px-4 py-7 sm:py-9" : "px-5 py-10 sm:px-8 sm:py-14"
      }`}
    >
      <div
        className={
          compact
            ? "h-28 w-28 sm:h-36 sm:w-36 lg:h-40 lg:w-40"
            : "h-40 w-40 sm:h-56 sm:w-56 md:h-64 md:w-64 lg:h-72 lg:w-72"
        }
      >
        <LottieCanvas animationData={animationData} />
      </div>
      <p
        className={`mt-3 font-bold text-slate-800 ${
          compact ? "text-sm sm:text-base" : "text-base sm:text-lg"
        }`}
      >
        {title}
      </p>
      {description !== undefined && (
        <p
          className={`mt-1 max-w-sm font-medium text-slate-400 ${
            compact ? "text-xs" : "text-xs sm:text-sm"
          }`}
        >
          {description}
        </p>
      )}
      {action !== undefined && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function LottieBadge({
  animationData,
  className = "h-12 w-12",
}: {
  animationData: LottieSource;
  className?: string;
}) {
  return (
    <div className={`shrink-0 ${className}`} aria-hidden="true">
      <LottieCanvas animationData={animationData} />
    </div>
  );
}
