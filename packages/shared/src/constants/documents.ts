// Shared by client form validation and server upload checks.
export const ALLOWED_DOCUMENT_TYPES = ["application/pdf", "image/jpeg", "image/png"] as const;
export type DocumentMimeType = (typeof ALLOWED_DOCUMENT_TYPES)[number];

export const MAX_DOCUMENT_BYTES = 5 * 1024 * 1024;

// Postgres enums need a mutable tuple type; same values as ALLOWED_DOCUMENT_TYPES.
export const DOCUMENT_MIME_ENUM_VALUES: [DocumentMimeType, ...DocumentMimeType[]] = [...ALLOWED_DOCUMENT_TYPES];
