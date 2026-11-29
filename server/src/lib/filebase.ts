import { randomUUID } from "node:crypto";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  NoSuchKey,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import type { DocumentMimeType } from "@haema/shared";
import { env } from "../env";
import { AppError } from "./app-error";
import { decryptFile, encryptFile } from "./file-crypto";
import { assertAllowedDocument } from "./file-type";

// Filebase is S3-compatible; it ignores region but the SDK requires one.
const s3 = new S3Client({
  endpoint: env.FILEBASE_API_ENDPOINT,
  region: "us-east-1",
  forcePathStyle: true,
  credentials: {
    accessKeyId: env.FILEBASE_ACCESS_TOKEN,
    secretAccessKey: env.FILEBASE_SECRET_KEY,
  },
});

const bucket = env.FILEBASE_BUCKET_NAME;

export type StoredDocument = {
  /** S3 object key; store this in the DB. Random, so it reveals nothing about the file. */
  objectKey: string;
  /** IPFS CID of the *encrypted* blob. Safe to store; useless without FILE_ENCRYPTION_KEY. */
  cid: string | null;
  /** Detected from the bytes. Keep it in the DB: S3 only sees octet-stream. */
  mimeType: DocumentMimeType;
  sizeBytes: number;
};

/**
 * Validates, encrypts and uploads a user document.
 * Callers must already have checked the user may attach a document to the target entity.
 */
export async function uploadDocument(bytes: Buffer): Promise<StoredDocument> {
  const mimeType = assertAllowedDocument(bytes);
  const objectKey = `documents/${randomUUID()}`;

  await s3.send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: objectKey,
      Body: encryptFile(bytes, env.FILE_ENCRYPTION_KEY, objectKey),
      // Never the real type or filename: S3 metadata is stored in the clear.
      ContentType: "application/octet-stream",
    }),
  );

  // Filebase reports the IPFS CID as object metadata.
  const head = await s3.send(new HeadObjectCommand({ Bucket: bucket, Key: objectKey }));

  return { objectKey, cid: head.Metadata?.cid ?? null, mimeType, sizeBytes: bytes.length };
}

/**
 * Downloads and decrypts a document. Callers must check ownership/admin access first,
 * and should serve the result with the mimeType stored in the DB.
 */
export async function downloadDocument(objectKey: string): Promise<Buffer> {
  try {
    const res = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: objectKey }));
    if (!res.Body) throw new AppError(404, "DOCUMENT_NOT_FOUND", "Document not found");
    const blob = Buffer.from(await res.Body.transformToByteArray());
    return decryptFile(blob, env.FILE_ENCRYPTION_KEY, objectKey);
  } catch (err) {
    if (err instanceof NoSuchKey) throw new AppError(404, "DOCUMENT_NOT_FOUND", "Document not found");
    throw err;
  }
}

/** Removes the object from the bucket (Filebase also unpins it from IPFS). */
export async function deleteDocument(objectKey: string): Promise<void> {
  await s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: objectKey }));
}
