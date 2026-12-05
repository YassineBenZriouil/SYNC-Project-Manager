import type { ReactNode } from "react";

/**
 * Loading UI (YBZ).
 *
 * - Page loads show skeletons: flat grey blocks in the exact boxes the content
 *   will fill, so a screen goes straight from its skeleton to its content
 *   with nothing shifting. Page-shaped skeletons live in site/ui/skeletons.tsx.
 * - Button work shows a 14px spinner in place of the label.
 *
 * Both stop moving under reduced motion.
 */

/**
 * One grey line of text. Put it inside the element whose text it stands in
 * for (a heading, a paragraph): the non-breaking space gives it that
 * element's exact line height.
 */
export function SkeletonText({ className = "w-24" }: { className?: string }) {
    return (
        <span aria-hidden="true" className={`skeleton inline-block max-w-full align-middle ${className}`}>
            {" "}
        </span>
    );
}

/** A grey block of a given size (buttons, chips, fields, icons). */
export function SkeletonBlock({ className }: { className: string }) {
    return <span aria-hidden="true" className={`skeleton ${className}`} />;
}

/**
 * Wraps a skeleton so assistive tech hears one polite "Loading …" instead of
 * a pile of empty blocks.
 */
export function SkeletonRegion({ label, children, className }: { label: string; children: ReactNode; className?: string }) {
    return (
        <div role="status" aria-live="polite" aria-busy="true" className={className}>
            <span className="sr-only">{label}…</span>
            {children}
        </div>
    );
}

export function Spinner({ label = "Working" }: { label?: string }) {
    return (
        <span role="status" className="inline-flex items-center">
            <span className="spinner" aria-hidden="true" />
            <span className="sr-only">{label}…</span>
        </span>
    );
}
