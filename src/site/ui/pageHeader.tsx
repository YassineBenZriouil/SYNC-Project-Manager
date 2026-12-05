import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import Icon from "../../components/icon";

type PageHeaderProps = {
    title: ReactNode;
    meta?: ReactNode;
    actions?: ReactNode;
    /** A quiet back link above the headline. */
    back?: { to: string; label: string } | { onClick: () => void; label: string };
};

/** Headline (one per page), optional one-line meta, actions on the right. */
export default function PageHeader({ title, meta, actions, back }: PageHeaderProps) {
    const backClass =
        "mb-4 inline-flex items-center gap-1.5 rounded-tab text-caption font-medium text-text-muted transition-colors duration-150 hover:text-text-primary motion-reduce:transition-none";
    return (
        <header className="mb-stack-xl flex flex-col gap-4 md:mb-stack-2xl md:flex-row md:items-end md:justify-between">
            <div className="min-w-0">
                {back &&
                    ("to" in back ? (
                        <Link to={back.to} className={backClass}>
                            <Icon name="arrowLeft" size={14} />
                            {back.label}
                        </Link>
                    ) : (
                        <button type="button" onClick={back.onClick} className={backClass}>
                            <Icon name="arrowLeft" size={14} />
                            {back.label}
                        </button>
                    ))}
                <h1 className="page-title break-words">{title}</h1>
                {meta && <p className="mt-2 text-[0.85rem] text-text-muted">{meta}</p>}
            </div>
            {actions && <div className="flex flex-none flex-wrap items-center gap-2">{actions}</div>}
        </header>
    );
}
