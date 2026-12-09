import type { Metadata } from "next";
import { DonorDirectory } from "@/components/donors/donor-directory";
import { PageLayout } from "@/components/page-layout/page-layout";

export const metadata: Metadata = {
    title: "Donors",
};

export default function DonorsPage() {
    return (
        <PageLayout title="Donors" description="Find donors by name, blood group or city, and see who can give today.">
            <DonorDirectory />
        </PageLayout>
    );
}
