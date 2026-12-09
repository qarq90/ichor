import type { Metadata } from "next";
import { ContactInbox } from "@/components/messages/contact-inbox";
import { PageLayout } from "@/components/page-layout/page-layout";

export const metadata: Metadata = {
    title: "Messages",
};

export default function MessagesPage() {
    return (
        <PageLayout title="Messages" description="What people sent from the Contact page. Reply by email, then mark it closed.">
            <ContactInbox />
        </PageLayout>
    );
}
