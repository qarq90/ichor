import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Previous / next for a paged list; hidden when everything fits on one page. */
export function Pager({
    page,
    totalPages,
    onPage,
    busy,
}: {
    page: number;
    totalPages: number;
    onPage: (page: number) => void;
    busy?: boolean;
}) {
    if (totalPages <= 1) return null;
    return (
        <nav aria-label="Pages" className="flex items-center justify-between gap-4 pt-5">
            <Button variant="outline" size="sm" disabled={page <= 1 || busy} onClick={() => onPage(page - 1)}>
                <ChevronLeft aria-hidden="true" /> Previous
            </Button>
            <p className="text-sm text-muted-foreground">
                Page {page} of {totalPages}
            </p>
            <Button variant="outline" size="sm" disabled={page >= totalPages || busy} onClick={() => onPage(page + 1)}>
                Next <ChevronRight aria-hidden="true" />
            </Button>
        </nav>
    );
}
