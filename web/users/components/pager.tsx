"use client";

import type { PaginationMeta } from "@haema/shared";
import { Button } from "@/components/ui/button";

export function Pager({ meta, onPage }: { meta: PaginationMeta; onPage: (page: number) => void }) {
  const pages = Math.max(1, Math.ceil(meta.total / meta.pageSize));
  if (pages <= 1) return null;
  return (
    <div className="flex items-center gap-3 text-sm">
      <Button variant="outline" size="sm" disabled={meta.page <= 1} onClick={() => onPage(meta.page - 1)}>
        Previous
      </Button>
      <span>
        Page {meta.page} of {pages}
      </span>
      <Button variant="outline" size="sm" disabled={meta.page >= pages} onClick={() => onPage(meta.page + 1)}>
        Next
      </Button>
    </div>
  );
}
