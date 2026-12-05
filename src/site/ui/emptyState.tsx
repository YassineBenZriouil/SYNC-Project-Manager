import type { ReactNode } from "react";
import Icon, { type IconName } from "../../components/icon";

type EmptyStateProps = {
    icon: IconName;
    title: string;
    text?: ReactNode;
    action?: ReactNode;
};

/** A quiet, left-aligned empty state inside a card. */
export default function EmptyState({ icon, title, text, action }: EmptyStateProps) {
    return (
        <div className="card flex flex-col items-start">
            <span className="text-text-ghost">
                <Icon name={icon} size={22} />
            </span>
            <h2 className="mt-4 text-title text-text-primary">{title}</h2>
            {text && <p className="mt-1.5 max-w-[28rem] text-[0.85rem] leading-[1.5] text-text-muted">{text}</p>}
            {action && <div className="mt-5">{action}</div>}
        </div>
    );
}
