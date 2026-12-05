/**
 * YBZ progress: an indeterminate 2px bar with one line of text for page
 * loads, and a 14px spinner that replaces a button label during network work.
 * Both stop moving under reduced motion.
 */
type LoadingProps = {
    label?: string;
};

export default function Loading({ label = "Loading" }: LoadingProps) {
    return (
        <div role="status" aria-live="polite" className="w-full max-w-[240px] py-6">
            <div className="progress-track">
                <div className="progress-indeterminate" />
            </div>
            <p className="mt-3 text-caption text-text-muted">{label}…</p>
        </div>
    );
}

export function Spinner({ label = "Working" }: LoadingProps) {
    return (
        <span role="status" className="inline-flex items-center">
            <span className="spinner" aria-hidden="true" />
            <span className="sr-only">{label}…</span>
        </span>
    );
}
