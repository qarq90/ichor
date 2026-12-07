import type { Metadata } from "next";
import { SettingsFrame } from "@/components/settings/settings-page";

export const metadata: Metadata = {
    title: "Contact",
};

export default function ContactPage() {
    return <SettingsFrame heading="Contact" />;
}
