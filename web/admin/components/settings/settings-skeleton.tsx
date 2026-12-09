import { Skeleton } from "@/components/ui/skeleton";

/** Stands in for a settings section while its saved values load. */
export function SettingsSkeleton() {
    return (
        <div className="space-y-6" aria-busy="true" aria-label="Loading settings">
            {[0, 1].map((i) => (
                <div key={i} className="rounded-2xl border p-6">
                    <Skeleton className="h-5 w-40" />
                    <Skeleton className="mt-3 h-4 w-2/3" />
                    <div className="mt-6 space-y-4">
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                    </div>
                </div>
            ))}
        </div>
    );
}
