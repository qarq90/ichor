import { createDb } from "@haema/db";
import { env } from "../env";

export const db = createDb(env.DATABASE_URL);
