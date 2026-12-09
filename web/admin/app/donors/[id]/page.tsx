import type { Metadata } from "next";
import { Suspense } from "react";
import { DonorRecord } from "@/components/donors/donor-record";

export const metadata: Metadata = {
    title: "Donor",
};

// The record reads its id from the URL on the client, so the page shell can be prerendered.
export default function DonorPage() {
    return (
        <Suspense>
            <DonorRecord />
        </Suspense>
    );
}
