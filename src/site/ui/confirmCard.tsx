import { useEffect, useRef } from "react";
import Btn from "../../utility/btn";
import Icon from "../../components/icon";
import { Spinner } from "../../utility/loading";

type ConfirmCardProps = {
    title: string;
    body: string;
    detail: string;
    actionLabel: string;
    busy: boolean;
    onCancel: () => void;
    onConfirm: () => void;
};

/**
 * Confirm an irreversible delete: an alert card with Cancel (focused, the
 * default) and an outlined danger action.
 */
export default function ConfirmCard({ title, body, detail, actionLabel, busy, onCancel, onConfirm }: ConfirmCardProps) {
    const cancelRef = useRef<HTMLButtonElement>(null);
    useEffect(() => cancelRef.current?.focus(), []);

    return (
        <div className="page">
            <section role="alertdialog" aria-labelledby="confirm-title" aria-describedby="confirm-body" className="card mx-auto mt-6 max-w-[420px] md:mt-16">
                <span className="flex size-9 items-center justify-center rounded-control border border-error-border text-error-border">
                    <Icon name="alert" size={16} />
                </span>
                <h1 id="confirm-title" className="mt-5 text-heading text-text-primary">
                    {title}
                </h1>
                <p id="confirm-body" className="mt-3 text-value text-text-secondary">
                    {body}
                </p>
                <p className="mt-1.5 text-body text-text-muted">{detail}</p>
                <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                    <Btn ref={cancelRef} variant="ghost" pair onClick={onCancel}>
                        Cancel
                    </Btn>
                    <Btn variant="danger" icon={busy ? undefined : "trash"} onClick={onConfirm} disabled={busy}>
                        {busy ? <Spinner label="Deleting" /> : actionLabel}
                    </Btn>
                </div>
            </section>
        </div>
    );
}
