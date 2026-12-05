import Icon from "../components/icon";

/**
 * A static, illustrative SYNC board for the landing page: the product,
 * drawn in its own components instead of a screenshot. Decorative; the
 * content is described once for assistive technology.
 */
type PreviewTask = { title: string; meta: string; steps?: string; held?: boolean };

const columns: { name: string; tasks: PreviewTask[] }[] = [
    {
        name: "To do",
        tasks: [
            { title: "Write launch notes", meta: "Due 12 Dec", steps: "0 / 4" },
            { title: "Pricing page copy", meta: "Due 15 Dec" },
        ],
    },
    {
        name: "In progress",
        tasks: [
            { title: "Onboarding flow", meta: "Moved by sara@team.co", steps: "3 / 5", held: true },
            { title: "Invite by code", meta: "Due 10 Dec", steps: "2 / 3" },
        ],
    },
    {
        name: "In review",
        tasks: [{ title: "Board drag and drop", meta: "Moved by omar@team.co" }],
    },
    {
        name: "Done",
        tasks: [
            { title: "Project workflow", meta: "Done 2 Dec" },
            { title: "Favourites", meta: "Done 1 Dec" },
        ],
    },
];

export default function BoardPreview() {
    return (
        <figure
            className="overflow-hidden rounded-card border border-border-subtle bg-surface-chrome"
            aria-label="A SYNC board with four columns: To do, In progress, In review and Done, each holding task cards."
        >
            <div className="flex items-center gap-3 border-b border-border-subtle px-4 py-3 md:px-5" aria-hidden="true">
                <span className="text-[0.85rem] font-semibold tracking-ui text-text-primary">Website relaunch</span>
                <span className="chip">4 states</span>
                <span className="ml-auto hidden items-center gap-1.5 text-caption text-text-muted sm:flex">
                    <Icon name="users" size={14} /> 3 members
                </span>
            </div>
            <div className="grid grid-cols-2 gap-3 p-3 md:grid-cols-4 md:p-4" aria-hidden="true">
                {columns.map((column, ci) => (
                    <div
                        key={column.name}
                        className={`flex flex-col gap-2 rounded-[12px] border border-border-subtle bg-bg-page p-2.5 ${
                            ci > 1 ? "max-md:hidden" : ""
                        }`}
                    >
                        <div className="flex items-center justify-between px-1 pb-1 pt-0.5">
                            <span className="text-micro uppercase text-text-muted">{column.name}</span>
                            <span className="text-caption tabular-nums text-text-muted">{column.tasks.length}</span>
                        </div>
                        {column.tasks.map((task) => (
                            <div
                                key={task.title}
                                className={`rounded-control border bg-surface-card p-3 ${
                                    task.held ? "border-text-primary" : "border-border-subtle"
                                }`}
                            >
                                <p className="truncate text-[0.8rem] font-semibold tracking-ui text-text-primary">
                                    {task.title}
                                </p>
                                <div className="mt-2 flex items-center justify-between gap-2">
                                    <span className="truncate text-[0.7rem] text-text-muted">{task.meta}</span>
                                    {task.steps && (
                                        <span className="flex-none text-[0.7rem] tabular-nums text-text-muted">
                                            {task.steps}
                                        </span>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                ))}
            </div>
        </figure>
    );
}
