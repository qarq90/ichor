import type { Metadata } from "next";
import { OnboardingContent } from "./onboarding-content";

export const metadata: Metadata = { title: "Your donor profile · Haema" };

// TODO(ui): page layout pending.
export default function OnboardingPage() {
  return (
    <main className="mx-auto w-full max-w-lg p-4">
      <OnboardingContent />
    </main>
  );
}
