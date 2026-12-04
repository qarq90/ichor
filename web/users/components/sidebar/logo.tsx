import { Droplet } from "lucide-react";

/**
 * The Haema mark. A placeholder drop for now: swap the icon for the real logo
 * (e.g. an <Image> from /public) here and the sidebar picks it up.
 */
export function LogoMark() {
    return (
        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Droplet className="size-[18px] fill-current" strokeWidth={1.75} aria-hidden="true" />
        </span>
    );
}

/** "Haema" spelt HαEMα: capitals, with each α a little larger. Screen readers hear "Haema". */
export function LogoWordmark() {
    const alpha = <span className="text-[1.4em] leading-none">α</span>;
    return (
        <span className="truncate text-[17px] font-semibold tracking-widest">
            <span aria-hidden="true">
                H{alpha}EM{alpha}
            </span>
            <span className="sr-only">Haema</span>
        </span>
    );
}
