import { describe, expect, it } from "vitest";
import { MAX_DOCUMENT_BYTES } from "@haema/shared";
import { assertAllowedDocument, sniffDocumentType } from "./file-type";
import { AppError } from "./app-error";

const pdf = Buffer.from("%PDF-1.7\n...");
const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00]);
const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);

describe("sniffDocumentType", () => {
  it.each([
    ["pdf", pdf, "application/pdf"],
    ["jpeg", jpeg, "image/jpeg"],
    ["png", png, "image/png"],
  ])("detects %s", (_n, bytes, type) => {
    expect(sniffDocumentType(bytes)).toBe(type);
  });

  it("rejects other content even if it claims to be allowed", () => {
    expect(sniffDocumentType(Buffer.from("<html><script>"))).toBeNull();
    expect(sniffDocumentType(Buffer.from("GIF89a"))).toBeNull();
  });
});

describe("assertAllowedDocument", () => {
  const codeOf = (fn: () => unknown) => {
    try {
      fn();
    } catch (e) {
      return e instanceof AppError ? e.code : "other";
    }
    return "none";
  };

  it("accepts an allowed type", () => {
    expect(assertAllowedDocument(pdf)).toBe("application/pdf");
  });

  it("rejects empty, oversized and disallowed files", () => {
    expect(codeOf(() => assertAllowedDocument(Buffer.alloc(0)))).toBe("FILE_EMPTY");
    const big = Buffer.concat([pdf, Buffer.alloc(MAX_DOCUMENT_BYTES)]);
    expect(codeOf(() => assertAllowedDocument(big))).toBe("FILE_TOO_LARGE");
    expect(codeOf(() => assertAllowedDocument(Buffer.from("hello")))).toBe("FILE_TYPE_NOT_ALLOWED");
  });
});
