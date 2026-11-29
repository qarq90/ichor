import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

// Blob layout: [version:1][iv:12][authTag:16][ciphertext]
// The version byte lets us rotate algorithms/keys later without guessing at old blobs.
const FORMAT_VERSION = 1;
const ALGORITHM = "aes-256-gcm";
const IV_BYTES = 12;
const TAG_BYTES = 16;
const HEADER_BYTES = 1 + IV_BYTES + TAG_BYTES;
export const FILE_KEY_BYTES = 32;

export class FileDecryptionError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "FileDecryptionError";
  }
}

function assertKey(key: Buffer): void {
  if (key.length !== FILE_KEY_BYTES) {
    throw new Error(`File encryption key must be ${FILE_KEY_BYTES} bytes`);
  }
}

/**
 * Encrypts a file for storage on Filebase/IPFS, where anyone holding the CID can fetch the bytes.
 * `objectKey` is bound as AAD so a blob can't be swapped in under another document's key.
 */
export function encryptFile(plaintext: Buffer, key: Buffer, objectKey: string): Buffer {
  assertKey(key);
  const iv = randomBytes(IV_BYTES);
  const cipher = createCipheriv(ALGORITHM, key, iv);
  cipher.setAAD(Buffer.from(objectKey, "utf8"));
  const ciphertext = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  return Buffer.concat([Buffer.from([FORMAT_VERSION]), iv, cipher.getAuthTag(), ciphertext]);
}

export function decryptFile(blob: Buffer, key: Buffer, objectKey: string): Buffer {
  assertKey(key);
  if (blob.length < HEADER_BYTES) throw new FileDecryptionError("Encrypted blob is truncated");
  if (blob[0] !== FORMAT_VERSION) throw new FileDecryptionError("Unknown encrypted blob version");

  const iv = blob.subarray(1, 1 + IV_BYTES);
  const tag = blob.subarray(1 + IV_BYTES, HEADER_BYTES);
  const ciphertext = blob.subarray(HEADER_BYTES);

  const decipher = createDecipheriv(ALGORITHM, key, iv);
  decipher.setAAD(Buffer.from(objectKey, "utf8"));
  decipher.setAuthTag(tag);
  try {
    return Buffer.concat([decipher.update(ciphertext), decipher.final()]);
  } catch {
    // GCM auth failure: wrong key, wrong objectKey, or tampered bytes. Don't leak which.
    throw new FileDecryptionError("Encrypted blob failed authentication");
  }
}
