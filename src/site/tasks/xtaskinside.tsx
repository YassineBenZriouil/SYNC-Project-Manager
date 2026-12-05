import { useNavigate, useParams } from "react-router-dom";
import { fetchtaskById } from "../../connection/tasksDB";
import { peekTask } from "../../connection/userDB";
import { SkeletonBlock, SkeletonText } from "../../utility/loading";
import { BtnLink } from "../../utility/btn";
import Icon from "../../components/icon";
import PageHeader from "../ui/pageHeader";
import EmptyState from "../ui/emptyState";
import { useResource } from "../ui/resource";
import { TaskDetailSkeleton } from "../ui/skeletons";

const formatDue = (due: string) => {
    const date = new Date(`${due}T00:00:00`);
    return Number.isNaN(date.getTime())
        ? due
        : date.toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "long", year: "numeric" });
};

export default function Xtaskinside() {
    const { taskId = "" } = useParams();
    const navigate = useNavigate();
    const { data, error } = useResource(
        taskId ? `task:${taskId}` : null,
        () => fetchtaskById(taskId),
        () => peekTask(taskId)
    );
    const taskData = data ?? null;
    const loading = data === undefined && error === undefined;

    const back = { onClick: () => navigate(-1), label: "Back" };

    if (loading) {
        return (
            <div className="page">
                <div className="md:max-w-panel-wide">
                    <PageHeader
                        back={back}
                        title={<SkeletonText className="w-56" />}
                        meta={<SkeletonText className="w-40" />}
                        actions={
                            <>
                                <SkeletonBlock className="size-9 rounded-tab" />
                                <SkeletonBlock className="h-9 w-20 rounded-tab" />
                            </>
                        }
                    />
                    <TaskDetailSkeleton />
                </div>
            </div>
        );
    }

    if (!taskData) {
        return (
            <div className="page md:max-w-panel-wide">
                <PageHeader back={back} title="Task" />
                <EmptyState
                    icon="alert"
                    title={error === undefined ? "Task not found" : "Couldn't load the task"}
                    text={error === undefined ? "It may have been deleted, or the link is wrong." : "Check your connection and reload."}
                />
            </div>
        );
    }

    const steps = (taskData.steps ?? []).filter((s) => s.trim() !== "");

    return (
        <div className="page">
            <div className="md:max-w-panel-wide">
                <PageHeader
                    back={back}
                    title={taskData.taskName || "Untitled task"}
                    meta={
                        <span className="inline-flex flex-wrap items-center gap-2">
                            <span className="chip !text-text-primary">{taskData.state}</span>
                            {taskData.dueDate && (
                                <span className="inline-flex items-center gap-1.5">
                                    <Icon name="calendar" size={14} />
                                    Due {formatDue(taskData.dueDate)}
                                </span>
                            )}
                        </span>
                    }
                    actions={
                        <>
                            <BtnLink to={`/xdeletetask/${taskId}`} variant="plain" iconOnly icon="trash" label="Delete task" />
                            <BtnLink to={`/xedittask/${taskId}`} variant="ghost" pair icon="pencil">
                                Edit
                            </BtnLink>
                        </>
                    }
                />

                <section className="card flex flex-col gap-5" aria-label="Task details">
                    <div>
                        <h2 className="label !mb-2">Description</h2>
                        <p className="whitespace-pre-line text-[0.9rem] leading-[1.6] text-text-secondary">
                            {taskData.description || "No description."}
                        </p>
                    </div>
                    <div className="divider" />
                    <div>
                        <h2 className="label !mb-2">Details</h2>
                        <p className="whitespace-pre-line text-[0.9rem] leading-[1.6] text-text-secondary">
                            {taskData.details || "No details."}
                        </p>
                    </div>
                    {taskData.EditedBy && (
                        <>
                            <div className="divider" />
                            <div className="flex items-center justify-between gap-4">
                                <span className="text-body text-text-muted">Last moved by</span>
                                <span className="truncate text-value text-text-secondary">{taskData.EditedBy}</span>
                            </div>
                        </>
                    )}
                </section>

                <section className="card mt-stack-lg" aria-labelledby="steps-title">
                    <div className="mb-4 flex items-center justify-between">
                        <h2 id="steps-title" className="label !mb-0">
                            Steps
                        </h2>
                        <span className="text-caption tabular-nums text-text-muted">{steps.length}</span>
                    </div>
                    {steps.length > 0 ? (
                        <ol className="flex flex-col">
                            {steps.map((step, index) => (
                                <li
                                    key={index}
                                    className="flex gap-3 border-t border-border-subtle py-3 first:border-t-0 first:pt-0 last:pb-0"
                                >
                                    <span className="w-5 flex-none text-right text-caption tabular-nums leading-[1.6] text-text-muted">
                                        {index + 1}
                                    </span>
                                    <span className="text-[0.9rem] leading-[1.5] text-text-secondary">{step}</span>
                                </li>
                            ))}
                        </ol>
                    ) : (
                        <p className="text-body text-text-muted">No steps.</p>
                    )}
                </section>
            </div>
        </div>
    );
}
