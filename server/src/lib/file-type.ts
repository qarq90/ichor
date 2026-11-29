import { ALLOWED_DOCUMENT_TYPES, MAX_DOCUMENT_BYTES, type DocumentMimeType } from "@haema/shared";
import { AppError } from "./app-error";

// Magic bytes per allowed type. We trust the bytes, not the client's declared Content-Type.
const SIGNATURES: Record<DocumentMimeType, readonly number[]> = {
  "application/pdf": [0x25, 0x50, 0x44, 0x46, 0x2d], // %PDF-
  "image/jpeg": [0xff, 0xd8, 0xff],
  "image/png": [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
};

export function sniffDocumentType(bytes: Buffer): DocumentMimeType | null {
  for (const type of ALLOWED_DOCUMENT_TYPES) {
    const sig = SIGNATURES[type];
    if (bytes.length >= sig.length && sig.every((b, i) => bytes[i] === b)) return type;
  }
  return null;
}

/** Throws a 4xx AppError unless the file is an allowed type within the size limit. */
export function assertAllowedDocument(bytes: Buffer): DocumentMimeType {
  if (bytes.length === 0) throw new AppError(400, "FILE_EMPTY", "File is empty");
  if (bytes.length > MAX_DOCUMENT_BYTES) {
    throw new AppError(413, "FILE_TOO_LARGE", "File exceeds the 5 MB limit");
  }
  const type = sniffDocumentType(bytes);
  if (!type) {
    throw new AppError(415, "FILE_TYPE_NOT_ALLOWED", "Only PDF, JPEG and PNG files are allowed");
  }
  return type;
}
