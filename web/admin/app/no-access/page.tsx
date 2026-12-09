import type { Metadata } from "next";
import { NoAccess } from "@/components/auth/no-access";

export const metadata: Metadata = {
    title: "No access",
};

/** Shown by the proxy to signed-in people who aren't Haema admins. */
export default function NoAccessPage() {
    return <NoAccess />;
}
