import type { Metadata } from "next";
import { ClerkProvider } from "@clerk/nextjs";
import { Providers } from "@/components/providers";
import { AppSidebar } from "@/components/sidebar/app-sidebar";
import { clerkAppearance } from "@/lib/clerk-appearance";
import "./globals.css";

// Keep in step with lib/display-preferences.ts (storage keys and attribute names).
const THEME_SCRIPT = "(function(){try{var r=document.documentElement,t=localStorage.getItem(\"haema-theme\");if(t===\"light\"||t===\"dark\"||t===\"contrast\")r.setAttribute(\"data-theme\",t);var d=JSON.parse(localStorage.getItem(\"haema-display\")||\"{}\");if(d.textSize===\"112.5\"||d.textSize===\"125\")r.setAttribute(\"data-text-size\",d.textSize)}catch(e){}})()";

export const metadata: Metadata = {
  title: {
    default: "Haema · Blood, when it's needed",
    template: "%s · Haema",
  },
  description: "Find blood, donate blood and follow your donations. Haema connects donors, patients and blood banks in real time.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The script below may add data-theme to <html> before React hydrates.
    <html lang="en" className="h-full antialiased" suppressHydrationWarning>
      <head>
        {/* Applies a saved theme choice before the first paint, so the page never flashes. */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="flex min-h-full">
        <ClerkProvider appearance={clerkAppearance}>
          <Providers>
            <AppSidebar />
            {/* .app-content is what the text-size setting scales (globals.css). */}
            <div className="app-content flex min-w-0 flex-1 flex-col">{children}</div>
          </Providers>
        </ClerkProvider>
      </body>
    </html>
  );
}
