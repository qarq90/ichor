import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.string().url(),
  CLERK_SECRET_KEY: z.string().min(1),
  CLERK_PUBLISHABLE_KEY: z.string().min(1),
  FILEBASE_ACCESS_TOKEN: z.string().min(1),
  FILEBASE_SECRET_KEY: z.string().min(1),
  FILEBASE_API_ENDPOINT: z.string().url().default("https://s3.filebase.io"),
  FILEBASE_BUCKET_NAME: z.string().min(1),
  // Decoded once here so a bad key fails at boot, not on the first upload.
  FILE_ENCRYPTION_KEY: z
    .string()
    .transform((v) => Buffer.from(v, "base64"))
    .refine((b) => b.length === 32, "must be a base64-encoded 32-byte key"),
  CORS_ORIGINS: z
    .string()
    .default("http://localhost:3000,http://localhost:3001")
    .transform((v) => v.split(",").map((s) => s.trim()).filter(Boolean)),
  PORT: z.coerce.number().int().positive().default(4000),
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
});

// Crash at startup rather than failing on first use of a missing secret.
const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
  console.error("Invalid environment:", z.flattenError(parsed.error).fieldErrors);
  process.exit(1);
}

export const env = parsed.data;
