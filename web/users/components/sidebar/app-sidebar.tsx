import { Suspense } from "react";
import { Sidebar, SidebarView } from "./sidebar";

/**
 * With cacheComponents on, reading the pathname can suspend, so the sidebar first renders
 * without a highlighted item and the live version takes over once the path is known.
 */
export function AppSidebar() {
    return (
        <Suspense fallback={<SidebarView pathname={null} />}>
            <Sidebar />
        </Suspense>
    );
}
