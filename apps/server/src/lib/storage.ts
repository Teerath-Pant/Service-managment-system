import { randomUUID } from "node:crypto";

import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { env } from "@repo/env/server";

const s3 = new S3Client({
  endpoint: env.GARAGE_ENDPOINT,
  region: "us-east-005",
  credentials: {
    accessKeyId: env.GARAGE_ACCESS_KEY,
    secretAccessKey: env.GARAGE_SECRET_KEY,
  },
  forcePathStyle: true,
});

type UploadInput = {
  key: string;
  body: Buffer | Uint8Array | string;
  contentType?: string;
};

function bucketFor(bucket: "public" | "private") {
  return bucket === "public"
    ? env.GARAGE_PUBLIC_BUCKET
    : env.GARAGE_PRIVATE_BUCKET;
}

async function getPrivateUrl(key: string, expiresIn = 300) {
  return await getSignedUrl(
    s3,
    new GetObjectCommand({ Bucket: env.GARAGE_PRIVATE_BUCKET, Key: key }),
    { expiresIn }
  );
}

export const storage = {
  async uploadPublic({ key, body, contentType }: UploadInput) {
    await s3.send(
      new PutObjectCommand({
        Bucket: env.GARAGE_PUBLIC_BUCKET,
        Key: key,
        Body: body,
        ContentType: contentType,
      })
    );
    return { key, url: `${env.GARAGE_CDN_URL}/${key}` };
  },

  async uploadPrivate({ key, body, contentType }: UploadInput) {
    await s3.send(
      new PutObjectCommand({
        Bucket: env.GARAGE_PRIVATE_BUCKET,
        Key: key,
        Body: body,
        ContentType: contentType,
      })
    );
    return { key, url: await getPrivateUrl(key) };
  },

  generateKey(originalName: string, folder?: string) {
    const safeName = originalName.replaceAll(/[^a-zA-Z0-9._-]/gu, "_");
    const key = `${randomUUID()}-${safeName}`;
    return typeof folder === "string" ? `${folder}/${key}` : key;
  },

  generateSlugKey(slug: string, extension: string, folder?: string) {
    const safeSlug = slug
      .toLowerCase()
      .replaceAll(/[^a-z0-9-]+/gu, "-")
      .replaceAll(/^-+|-+$/gu, "");
    const shortId = randomUUID().slice(0, 8);
    const fileName = safeSlug
      ? `${safeSlug}-${shortId}.${extension}`
      : `${randomUUID()}.${extension}`;
    return typeof folder === "string" ? `${folder}/${fileName}` : fileName;
  },

  getPrivateUrl,

  async exists(key: string, bucket: "public" | "private") {
    try {
      await s3.send(
        new HeadObjectCommand({ Bucket: bucketFor(bucket), Key: key })
      );
      return true;
    } catch {
      return false;
    }
  },

  /** The key of a file in the public bucket, from the URL `uploadPublic` gave (null: not ours). */
  publicKeyOf(url: string): string | null {
    const prefix = `${env.GARAGE_CDN_URL}/`;
    return url.startsWith(prefix) ? url.slice(prefix.length) : null;
  },

  async delete(key: string, bucket: "public" | "private") {
    await s3.send(
      new DeleteObjectCommand({ Bucket: bucketFor(bucket), Key: key })
    );
  },

  async get(key: string, bucket: "public" | "private") {
    const res = await s3.send(
      new GetObjectCommand({ Bucket: bucketFor(bucket), Key: key })
    );
    return res.Body;
  },

  async getPrivateObject(key: string) {
    const res = await s3.send(
      new GetObjectCommand({ Bucket: env.GARAGE_PRIVATE_BUCKET, Key: key })
    );
    return { body: res.Body, contentType: res.ContentType };
  },

  // Public bucket private rakhi ja sakti hai (B2 public bucket ke liye card maangta hai);
  // /media/* route yahan se stream karta hai.
  async getPublicObject(key: string) {
    const res = await s3.send(
      new GetObjectCommand({ Bucket: env.GARAGE_PUBLIC_BUCKET, Key: key })
    );
    return { body: res.Body, contentType: res.ContentType };
  },

  async list(bucket: "public" | "private", prefix?: string) {
    const res = await s3.send(
      new ListObjectsV2Command({ Bucket: bucketFor(bucket), Prefix: prefix })
    );
    return res.Contents ?? [];
  },
};
