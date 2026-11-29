"use client";

import { ALLOWED_DOCUMENT_TYPES, MAX_DOCUMENT_BYTES } from "@haema/shared";
import { Input } from "@/components/ui/input";

/** Client-side pre-check only; the server re-checks the actual bytes. */
export function validateDocumentFile(file: File): string | null {
  if (!(ALLOWED_DOCUMENT_TYPES as readonly string[]).includes(file.type)) return "Choose a PDF, JPEG or PNG file.";
  if (file.size > MAX_DOCUMENT_BYTES) return "The file must be 5 MB or smaller.";
  if (file.size === 0) return "The file is empty.";
  return null;
}

type DocumentPickerProps = {
  id: string;
  onChange: (file: File | null, error: string | null) => void;
  disabled?: boolean;
};

export function DocumentPicker({ id, onChange, disabled }: DocumentPickerProps) {
  return (
    <Input
      id={id}
      type="file"
      accept={ALLOWED_DOCUMENT_TYPES.join(",")}
      disabled={disabled}
      onChange={(e) => {
        const file = e.target.files?.[0] ?? null;
        onChange(file, file ? validateDocumentFile(file) : null);
      }}
    />
  );
}
