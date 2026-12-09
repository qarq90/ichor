import { createDb } from "@haema/db";
import { env } from "./env";

/** The one database client the server uses. */
export const db = createDb(env.DATABASE_URL);
