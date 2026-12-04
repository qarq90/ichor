function cx(...classes: (string | false | null | undefined)[]) {
    return classes.filter(Boolean).join(" ");
}

export type ActionVariant = "primary" | "secondary" | "ghost";

/** The pill style of an empty state's buttons and links: filled, outlined or plain. */
export function actionClass(variant: ActionVariant = "primary") {
    return cx(
        "inline-flex h-11 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-full px-6 text-[15px] font-medium outline-none transition focus-visible:ring-2 focus-visible:ring-primary/60 focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        variant === "primary" &&
            "bg-primary text-primary-foreground hover:opacity-90",
        variant === "secondary" &&
            "border border-foreground/15 hover:bg-foreground/5",
        variant === "ghost" &&
            "text-foreground/65 hover:bg-foreground/5 hover:text-foreground",
    );
}
