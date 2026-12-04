import type { Metadata } from "next";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Haema · Blood, when it's needed",
    template: "%s · Haema",
  },
  description: "Find blood, donate blood and follow your donations. Haema connects donors, patients and blood banks in real time.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="flex min-h-full">
        <AppSidebar />
        <div className="flex min-w-0 flex-1 flex-col">{children}</div>
      </body>
    </html>
  );
}
