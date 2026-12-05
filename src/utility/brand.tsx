/**
 * The SYNC mark: two offset rounded squares that meet in the middle (two
 * people, one board). Monochrome; takes the text colour.
 */
type BrandProps = {
    /** Show the wordmark next to the mark. */
    wordmark?: boolean;
    size?: number;
};

export function SyncMark({ size = 20 }: { size?: number }) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinejoin="round"
            aria-hidden="true"
        >
            <rect x="2.5" y="2.5" width="12" height="12" rx="3.5" />
            <rect x="9.5" y="9.5" width="12" height="12" rx="3.5" />
        </svg>
    );
}

export default function Brand({ wordmark = true, size = 20 }: BrandProps) {
    return (
        <span className="inline-flex items-center gap-2.5 text-text-primary">
            <SyncMark size={size} />
            {wordmark && (
                <span className="text-[0.95rem] font-bold tracking-[0.14em]">SYNC</span>
            )}
        </span>
    );
}
