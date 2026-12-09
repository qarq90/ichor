import { z } from "zod";

/** Server settings, checked once at startup so a missing one stops the server at once (CLAUDE.md §5). */
const envSchema = z.object({
    DATABASE_URL: z.url(),
    CLERK_SECRET_KEY: z.string().min(1),
    CLERK_PUBLISHABLE_KEY: z.string().min(1),
    CORS_ORIGINS: z
        .string()
        .min(1)
        .transform((v) => v.split(",").map((o) => o.trim()).filter(Boolean)),
    PORT: z.coerce.number().int().positive().default(4000),
});

const parsed = envSchema.safeParse(process.env);
if (!parsed.success) {
    // Names only: never print the values, they're secrets.
    const missing = parsed.error.issues.map((i) => i.path.join(".")).join(", ");
    console.error(`Missing or invalid environment variables: ${missing}`);
    process.exit(1);
}

export const env = parsed.data;
