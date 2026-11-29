import { z } from "zod";

/** ?page=&pageSize= query for paginated lists. */
export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(20),
});
export type PaginationQuery = z.infer<typeof paginationQuerySchema>;

export type PaginationMeta = { page: number; pageSize: number; total: number };
export type Paginated<T> = { data: T[]; meta: PaginationMeta };
