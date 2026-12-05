import type { ReactNode } from "react";
import Btn from "../../utility/btn";
import { Spinner } from "../../utility/loading";

type FormFooterProps = {
    onCancel: () => void;
    submitLabel: string;
    loading?: boolean;
    loadingLabel?: string;
    extra?: ReactNode;
};

/** Dialog-style footer: Cancel (ghost) then the one primary, right-aligned. */
export default function FormFooter({ onCancel, submitLabel, loading = false, loadingLabel, extra }: FormFooterProps) {
    return (
        <div className="mt-2 flex flex-col-reverse gap-2 border-t border-border-subtle pt-5 sm:flex-row sm:items-center sm:justify-end">
            {extra && <div className="sm:mr-auto">{extra}</div>}
            <Btn variant="ghost" pair onClick={onCancel}>
                Cancel
            </Btn>
            <Btn type="submit" disabled={loading} className="sm:min-w-[9rem]">
                {loading ? <Spinner label={loadingLabel ?? submitLabel} /> : submitLabel}
            </Btn>
        </div>
    );
}
