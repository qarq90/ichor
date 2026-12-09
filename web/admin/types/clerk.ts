import type { ClerkProvider } from "@clerk/nextjs";
import type { ComponentProps } from "react";

/** The `appearance` prop of ClerkProvider: colours, fonts and per-element styles. */
export type ClerkAppearance = NonNullable<ComponentProps<typeof ClerkProvider>["appearance"]>;
