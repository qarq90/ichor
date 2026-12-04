import type { ClerkProvider } from "@clerk/nextjs";
import type { ComponentProps } from "react";

type Appearance = NonNullable<ComponentProps<typeof ClerkProvider>["appearance"]>;

/**
 * Clerk's forms in Haema's colours. They read the theme's CSS variables, so they switch
 * between light and dark together with the rest of the page.
 */
export const clerkAppearance: Appearance = {
    variables: {
        colorPrimary: "var(--primary)",
        colorPrimaryForeground: "var(--primary-foreground)",
        colorBackground: "var(--background)",
        colorForeground: "var(--foreground)",
        colorNeutral: "var(--foreground)",
        colorInput: "var(--background)",
        colorInputForeground: "var(--foreground)",
        fontFamily: "inherit",
        borderRadius: "0.75rem",
    },
};
