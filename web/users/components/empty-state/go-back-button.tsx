"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { actionClass, type ActionVariant } from "./action-class";

/**
 * Goes back to the previous page, or home when there is none (e.g. the link was
 * opened in a new tab).
 */
export function GoBackButton({
    variant = "ghost",
}: {
    variant?: ActionVariant;
}) {
    const router = useRouter();
    return (
        <button
            type="button"
            className={actionClass(variant)}
            onClick={() =>
                window.history.length > 1 ? router.back() : router.push("/")
            }
        >
            <ArrowLeft
                className="size-4"
                strokeWidth={1.75}
                aria-hidden="true"
            />
            Go back
        </button>
    );
}
