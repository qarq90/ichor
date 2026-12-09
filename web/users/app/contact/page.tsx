import type { Metadata } from "next";
import { ContactPage as ContactContent } from "@/components/contact/contact-form";
import { SettingsFrame } from "@/components/settings/settings-page";

export const metadata: Metadata = {
    title: "Contact",
    description: "Send the Haema team a message. For blood in an emergency, raise a request instead.",
};

export default function ContactPage() {
    return (
        <SettingsFrame heading="Contact">
            <ContactContent />
        </SettingsFrame>
    );
}
