import { Link } from "react-router-dom";
import type { Timestamp } from "firebase/firestore";
import { BtnLink } from "../../utility/btn";
import Icon from "../../components/icon";
import type { TaskWithId } from "../../types";

type XTaskCardProps = {
    task: TaskWithId;
    dragging?: boolean;
};

const formatDue = (due: string) => {
    if (!due) return null;
    const date = new Date(`${due}T00:00:00`);
    if (Number.isNaN(date.getTime())) return due;
    return date.toLocaleDateString(undefined, { day: "numeric", month: "short" });
};

export default function XTaskCard({ task, dragging = false }: XTaskCardProps) {
    if (!task) return null;

    const formatDate = (timestamp?: Timestamp) => {
        if (!timestamp || !timestamp.seconds) return null;
        return new Date(timestamp.seconds * 1000).toLocaleDateString(undefined, {
            day: "numeric",
            month: "short",
        });
    };

    const due = formatDue(task.dueDate);
    const created = formatDate(task.createdAt);
    const steps = task.steps?.filter((s) => s.trim() !== "").length ?? 0;
    const name = task.taskName || "Untitled task";

    return (
        <article
            className={`group rounded-control border bg-surface-card p-3.5 ${
                dragging ? "is-dragging border-text-primary" : "border-border-subtle hover:border-border-input"
            }`}
        >
            <h3 className="text-[0.875rem] font-semibold leading-[1.35] tracking-ui text-text-primary">
                <Link to={`/xtaskinside/${task.id}`} className="line-clamp-2 rounded-chip hover:underline hover:decoration-border-input hover:underline-offset-4">
                    {name}
                </Link>
            </h3>

            {task.description && (
                <p className="mt-1.5 line-clamp-2 text-caption text-text-muted">{task.description}</p>
            )}

            <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.7rem] text-text-muted">
                {due && (
                    <span className="inline-flex items-center gap-1">
                        <Icon name="calendar" size={12} />
                        {due}
                    </span>
                )}
                {steps > 0 && (
                    <span className="inline-flex items-center gap-1">
                        <Icon name="list" size={12} />
                        {steps} {steps === 1 ? "step" : "steps"}
                    </span>
                )}
                {!due && created && <span>Created {created}</span>}
            </div>

            <div className="mt-3 flex items-center gap-1 border-t border-border-subtle pt-2.5">
                <span className="mr-auto min-w-0 truncate text-[0.7rem] text-text-muted" title={task.EditedBy ?? undefined}>
                    {task.EditedBy ? `Moved by ${task.EditedBy}` : "Not moved yet"}
                </span>
                <BtnLink to={`/xtaskinside/${task.id}`} variant="plain" iconOnly icon="eye" label={`View ${name}`} className="!size-7 max-md:!size-9" />
                <BtnLink to={`/xedittask/${task.id}`} variant="plain" iconOnly icon="pencil" label={`Edit ${name}`} className="!size-7 max-md:!size-9" />
                <BtnLink to={`/xdeletetask/${task.id}`} variant="plain" iconOnly icon="trash" label={`Delete ${name}`} className="!size-7 max-md:!size-9" />
            </div>
        </article>
    );
}
