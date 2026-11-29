import type { Metadata } from "next";
import { ProfileContent } from "./profile-content";

export const metadata: Metadata = { title: "My profile · Haema" };

// TODO(ui): page layout pending.
export default function ProfilePage() {
  return (
    <main className="mx-auto w-full max-w-lg p-4">
      <ProfileContent />
    </main>
  );
}
