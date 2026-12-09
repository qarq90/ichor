import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

export function createDb(url: string) {
  return drizzle(neon(url), { schema, casing: "snake_case" });
}

export { schema };

// Query helpers, re-exported so the server uses the same drizzle-orm as the schema.
export { and, asc, desc, eq, ilike, inArray, isNull, or, sql } from "drizzle-orm";
