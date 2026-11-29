import { randomBytes } from "node:crypto";
import { describe, expect, it } from "vitest";
import { decryptFile, encryptFile, FileDecryptionError } from "./file-crypto";

const key = randomBytes(32);
const objectKey = "documents/3f2c0e9a-0000-4000-8000-000000000000";
const plaintext = Buffer.from("%PDF-1.7 prescription body");

describe("file-crypto", () => {
  it("round-trips", () => {
    const blob = encryptFile(plaintext, key, objectKey);
    expect(decryptFile(blob, key, objectKey).equals(plaintext)).toBe(true);
  });

  it("does not contain the plaintext", () => {
    const blob = encryptFile(plaintext, key, objectKey);
    expect(blob.includes(plaintext)).toBe(false);
    expect(blob.includes(Buffer.from("%PDF"))).toBe(false);
  });

  it("uses a fresh IV per encryption", () => {
    const a = encryptFile(plaintext, key, objectKey);
    const b = encryptFile(plaintext, key, objectKey);
    expect(a.equals(b)).toBe(false);
  });

  it.each([
    ["wrong key", (blob: Buffer) => decryptFile(blob, randomBytes(32), objectKey)],
    ["wrong object key", (blob: Buffer) => decryptFile(blob, key, "documents/other")],
    [
      "tampered ciphertext",
      (blob: Buffer) => {
        const copy = Buffer.from(blob);
        copy[copy.length - 1] = (copy[copy.length - 1] ?? 0) ^ 0x01;
        return decryptFile(copy, key, objectKey);
      },
    ],
    ["truncated blob", (blob: Buffer) => decryptFile(blob.subarray(0, 10), key, objectKey)],
    [
      "unknown version",
      (blob: Buffer) => {
        const copy = Buffer.from(blob);
        copy[0] = 99;
        return decryptFile(copy, key, objectKey);
      },
    ],
  ])("rejects %s", (_name, attempt) => {
    const blob = encryptFile(plaintext, key, objectKey);
    expect(() => attempt(blob)).toThrow(FileDecryptionError);
  });

  it("rejects keys of the wrong length", () => {
    expect(() => encryptFile(plaintext, randomBytes(16), objectKey)).toThrow(/32 bytes/);
  });
});
