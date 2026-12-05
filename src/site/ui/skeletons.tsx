import Brand from "../../utility/brand";
import { SkeletonBlock, SkeletonRegion, SkeletonText } from "../../utility/loading";
import { PROJECT_FIELDS, TASK_FIELDS, type FieldShape } from "./formShapes";

/**
 * Page-shaped skeletons for the dashboard. Each one uses the same boxes and
 * type classes as the content it stands in for, so a screen goes straight
 * from skeleton to content without anything moving.
 *
 * `DashboardBoot` is the whole shell (sidebar + the current route's page
 * skeleton). App renders it both while Firebase restores the session and as
 * the Suspense fallback while the dashboard chunk loads, so those two waits
 * look like one. This file ships in the entry chunk: keep it free of data
 * and heavy imports.
 */

/* ------------------------------------------------------------ pieces */

/** The page header (back link, headline, meta line, actions) in grey. */
export function HeaderSkeleton({
    back = false,
    title = "w-48",
    meta = true,
    actions = 0,
}: {
    back?: boolean;
    title?: string;
    meta?: boolean;
    actions?: number;
}) {
    return (
        <div className="mb-stack-xl flex flex-col gap-4 md:mb-stack-2xl md:flex-row md:items-end md:justify-between">
            <div className="min-w-0">
                {back && (
                    <p className="mb-4 text-caption">
                        <SkeletonText className="w-16" />
                    </p>
                )}
                <p className="page-title">
                    <SkeletonText className={title} />
                </p>
                {meta && (
                    <p className="mt-2 text-[0.85rem]">
                        <SkeletonText className="w-40" />
                    </p>
                )}
            </div>
            {actions > 0 && (
                <div className="flex flex-none flex-wrap items-center gap-2">
                    {Array.from({ length: actions }, (_, i) => (
                        <SkeletonBlock key={i} className={`h-9 rounded-control ${i === actions - 1 ? "w-32" : "w-20"}`} />
                    ))}
                </div>
            )}
        </div>
    );
}

/** The search field above the projects grid and the board. */
export function SearchSkeleton() {
    return <SkeletonBlock className="mb-stack-xl h-[42px] rounded-control md:max-w-panel-wide" />;
}

/** One project card (title, date, two lines, workflow chips, footer). */
function ProjectCardSkeleton() {
    return (
        <div className="card flex h-full flex-col">
            <p className="text-title">
                <SkeletonText className="w-40" />
            </p>
            <p className="mt-1 text-caption">
                <SkeletonText className="w-24" />
            </p>
            <p className="mt-3 text-[0.85rem] leading-[1.55]">
                <SkeletonText className="w-full" />
                <br />
                <SkeletonText className="w-2/3" />
            </p>
            <div className="mt-4 flex flex-wrap gap-1.5">
                {["w-14", "w-20", "w-16", "w-12"].map((w) => (
                    <SkeletonBlock key={w} className={`h-[1.6rem] ${w}`} />
                ))}
            </div>
            <div className="mt-auto flex items-center gap-1 pt-5">
                <SkeletonBlock className="mr-auto h-9 w-32 rounded-tab" />
                <SkeletonBlock className="size-9 rounded-tab" />
                <SkeletonBlock className="size-9 rounded-tab" />
                <SkeletonBlock className="size-9 rounded-tab" />
            </div>
        </div>
    );
}

/** The projects grid. */
export function ProjectGridSkeleton({ count = 4 }: { count?: number }) {
    return (
        <SkeletonRegion label="Loading projects">
            <ul className="grid grid-cols-1 gap-stack-lg lg:grid-cols-2">
                {Array.from({ length: count }, (_, i) => (
                    <li key={i}>
                        <ProjectCardSkeleton />
                    </li>
                ))}
            </ul>
        </SkeletonRegion>
    );
}

/** One task card on the board. */
function TaskCardSkeleton({ lines }: { lines: 1 | 2 }) {
    return (
        <div className="pb-2">
            <div className="rounded-control border border-border-subtle bg-surface-card p-3.5">
                <p className="text-[0.875rem] leading-[1.35]">
                    <SkeletonText className="w-3/4" />
                </p>
                <p className="mt-1.5 text-caption">
                    <SkeletonText className="w-full" />
                    {lines === 2 && (
                        <>
                            <br />
                            <SkeletonText className="w-1/2" />
                        </>
                    )}
                </p>
                <p className="mt-3 text-[0.7rem]">
                    <SkeletonText className="w-20" />
                </p>
                <div className="mt-3 flex items-center border-t border-border-subtle pt-2.5">
                    <span className="mr-auto text-[0.7rem]">
                        <SkeletonText className="w-24" />
                    </span>
                    <SkeletonBlock className="size-7 rounded-tab max-md:size-9" />
                </div>
            </div>
        </div>
    );
}

const COLUMN_CARDS = [3, 2, 1, 2];

/** Board columns with card placeholders (`columns` = workflow length when known). */
export function BoardSkeleton({ columns = 4 }: { columns?: number }) {
    return (
        <SkeletonRegion label="Loading board" className="-mx-panel-x-mobile overflow-x-hidden px-panel-x-mobile pb-4 md:-mx-panel-x md:px-panel-x">
            <div className="grid grid-cols-1 gap-3 md:auto-cols-[minmax(260px,1fr)] md:grid-flow-col md:grid-cols-none">
                {Array.from({ length: columns }, (_, c) => (
                    <section
                        key={c}
                        className="flex min-h-[200px] flex-col rounded-card-mobile border border-border-subtle bg-bg-page p-2.5 md:min-h-[420px] md:rounded-card"
                    >
                        <div className="flex items-center justify-between px-1.5 pb-2.5 pt-1">
                            <span className="text-micro">
                                <SkeletonText className="w-20" />
                            </span>
                            <span className="text-caption">
                                <SkeletonText className="w-3" />
                            </span>
                        </div>
                        {Array.from({ length: COLUMN_CARDS[c % COLUMN_CARDS.length] }, (_, i) => (
                            <TaskCardSkeleton key={i} lines={i % 2 === 0 ? 2 : 1} />
                        ))}
                    </section>
                ))}
            </div>
        </SkeletonRegion>
    );
}

/** The task detail cards (description, details, steps). */
export function TaskDetailSkeleton() {
    const block = (label: string, lines: string[]) => (
        <div>
            <p className="label !mb-2">
                <SkeletonText className="w-20" />
            </p>
            <p className="text-[0.9rem] leading-[1.6]" aria-label={label}>
                {lines.map((w, i) => (
                    <span key={w}>
                        {i > 0 && <br />}
                        <SkeletonText className={w} />
                    </span>
                ))}
            </p>
        </div>
    );
    return (
        <SkeletonRegion label="Loading task">
            <div className="card flex flex-col gap-5">
                {block("Description", ["w-full", "w-5/6"])}
                <div className="divider" />
                {block("Details", ["w-full", "w-2/3"])}
            </div>
            <div className="card mt-stack-lg">
                <div className="mb-4 flex items-center justify-between">
                    <p className="label !mb-0">
                        <SkeletonText className="w-12" />
                    </p>
                </div>
                <div className="flex flex-col">
                    {["w-3/4", "w-1/2", "w-2/3"].map((w, i) => (
                        <p key={w} className={`flex gap-3 py-3 text-[0.9rem] leading-[1.5] ${i === 0 ? "pt-0" : "border-t border-border-subtle"} ${i === 2 ? "pb-0" : ""}`}>
                            <SkeletonText className="w-5 flex-none" />
                            <SkeletonText className={w} />
                        </p>
                    ))}
                </div>
            </div>
        </SkeletonRegion>
    );
}

/** The board picker list on /tasks. */
export function BoardListSkeleton({ rows = 3 }: { rows?: number }) {
    return (
        <SkeletonRegion label="Loading boards" className="card flex flex-col !p-2 md:max-w-panel-wide">
            {Array.from({ length: rows }, (_, i) => (
                <div key={i} className="nav-row min-h-touch-target">
                    <SkeletonBlock className="size-3.5" />
                    <SkeletonText className="w-40" />
                    <span className="ml-auto">
                        <SkeletonText className="w-12" />
                    </span>
                </div>
            ))}
        </SkeletonRegion>
    );
}

/**
 * Form fields waiting for the record they edit: real labels, grey boxes at
 * each field's height (a textarea grows with its rows).
 */
export function FormFieldsSkeleton({ fields, label = "Loading" }: { fields: FieldShape[]; label?: string }) {
    return (
        <SkeletonRegion label={label} className="flex flex-col gap-6">
            {fields.map((field) => (
                <div key={field.label} className={field.narrow ? "md:max-w-[220px]" : undefined}>
                    <p className="label">{field.label}</p>
                    {/* input ≈ 42px; a textarea is rows × 1.5rem plus its padding and border */}
                    <span
                        aria-hidden="true"
                        className="skeleton rounded-control"
                        style={{ height: field.rows ? `calc(${field.rows} * 1.5rem + 1.6rem)` : "42px" }}
                    />
                </div>
            ))}
        </SkeletonRegion>
    );
}

/** A whole form page (header + card of fields + footer), for the boot shell. */
function FormPageSkeleton({ fields, wide = true }: { fields: FieldShape[]; wide?: boolean }) {
    return (
        <div className={wide ? "md:max-w-panel-wide" : "md:max-w-panel"}>
            <HeaderSkeleton back />
            <div className="card flex flex-col gap-6">
                <FormFieldsSkeleton fields={fields} />
                <div className="mt-2 flex justify-end gap-2 border-t border-border-subtle pt-5">
                    <SkeletonBlock className="h-9 w-20 rounded-tab" />
                    <SkeletonBlock className="h-9 w-36 rounded-control" />
                </div>
            </div>
        </div>
    );
}

/** Home: welcome banner, three totals, three shortcuts. */
function HomeSkeleton() {
    return (
        <SkeletonRegion label="Loading home" className="max-w-[1160px]">
            <div className="rounded-card-mobile border border-border-subtle bg-surface-card md:rounded-card">
                <div className="flex flex-col items-start gap-6 p-6 md:min-h-[220px] md:flex-row md:items-end md:justify-between md:p-10">
                    <div>
                        <p className="eyebrow">
                            <SkeletonText className="w-12" />
                        </p>
                        <p className="mt-3 text-headline-mobile md:text-[2.5rem] md:leading-[1.1]">
                            <SkeletonText className="w-64" />
                        </p>
                        <p className="mt-2 text-[0.9rem] leading-[1.5]">
                            <SkeletonText className="w-80" />
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <SkeletonBlock className="h-9 w-36 rounded-tab" />
                        <SkeletonBlock className="h-9 w-32 rounded-control" />
                    </div>
                </div>
            </div>
            <div className="mt-stack-lg grid grid-cols-3 gap-stack-sm md:gap-stack-lg">
                {[0, 1, 2].map((i) => (
                    <div key={i} className="card">
                        <p className="eyebrow">
                            <SkeletonText className="w-16" />
                        </p>
                        <StatValueSkeleton />
                    </div>
                ))}
            </div>
            <div className="mt-stack-2xl">
                <p className="eyebrow mb-stack-md">
                    <SkeletonText className="w-20" />
                </p>
                <div className="grid grid-cols-1 gap-stack-lg md:grid-cols-3">
                    {[0, 1, 2].map((i) => (
                        <div key={i} className="card flex items-start gap-4">
                            <SkeletonBlock className="mt-0.5 size-4" />
                            <span className="min-w-0 flex-1">
                                <span className="block text-title">
                                    <SkeletonText className="w-24" />
                                </span>
                                <span className="mt-1 block text-body">
                                    <SkeletonText className="w-full" />
                                </span>
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        </SkeletonRegion>
    );
}

/** A Home total while counts load (same line box as the number). */
export function StatValueSkeleton() {
    return (
        <p className="mt-4 text-display-mobile md:text-[2rem]">
            <SkeletonText className="w-12" />
        </p>
    );
}

/* -------------------------------------------------------------- routes */

/** The skeleton of a dashboard route's page, for the boot shell. */
export function RouteSkeleton({ pathname }: { pathname: string }) {
    const at = (prefix: string) => pathname.startsWith(prefix);
    let body;
    if (pathname === "/") body = <HomeSkeleton />;
    else if (at("/xprojects"))
        body = (
            <div className="max-w-[1160px]">
                <HeaderSkeleton title="w-36" actions={2} />
                <SearchSkeleton />
                <ProjectGridSkeleton />
            </div>
        );
    else if (at("/xtasks/"))
        body = (
            <>
                <HeaderSkeleton back title="w-56" actions={1} />
                <SearchSkeleton />
                <BoardSkeleton />
            </>
        );
    else if (at("/tasks"))
        body = (
            <div className="max-w-[1160px]">
                <HeaderSkeleton title="w-28" />
                <BoardListSkeleton />
            </div>
        );
    else if (at("/xtaskinside/"))
        body = (
            <div className="md:max-w-panel-wide">
                <HeaderSkeleton back title="w-56" actions={2} />
                <TaskDetailSkeleton />
            </div>
        );
    else if (at("/xaddproject") || at("/xeditproject/")) body = <FormPageSkeleton fields={PROJECT_FIELDS} />;
    else if (at("/xaddtask/") || at("/xedittask/")) body = <FormPageSkeleton fields={TASK_FIELDS} />;
    else if (at("/xjoinproject")) body = <FormPageSkeleton fields={[{ label: "Project code" }]} wide={false} />;
    else body = <HeaderSkeleton />;
    return <div className="page">{body}</div>;
}

/** Desktop sidebar and phone tab bar, same boxes as site/nav.tsx. */
function NavSkeleton() {
    return (
        <>
            <aside className="fixed inset-y-0 left-0 z-(--ybz-z-sheet) hidden w-sidebar flex-col border-r border-border-default bg-surface-chrome py-8 md:flex">
                <div className="px-5 pb-8">
                    <span className="inline-flex">
                        <Brand size={18} />
                    </span>
                </div>
                <div className="flex flex-col gap-8 px-3">
                    <div className="flex flex-col gap-0.5">
                        {["w-12", "w-16", "w-14"].map((w) => (
                            <div key={w} className="nav-row">
                                <SkeletonBlock className="size-3.5" />
                                <SkeletonText className={w} />
                            </div>
                        ))}
                    </div>
                </div>
            </aside>
            <div className="fixed inset-x-0 bottom-0 z-(--ybz-z-tab-bar) flex border-t border-border-default bg-surface-chrome pb-[env(safe-area-inset-bottom)] md:hidden">
                {[0, 1, 2, 3].map((i) => (
                    <div key={i} className="flex min-h-tab-bar flex-1 flex-col items-center justify-center gap-[3px]">
                        <SkeletonBlock className="size-[18px]" />
                        <span className="text-tab-bar">
                            <SkeletonText className="w-10" />
                        </span>
                    </div>
                ))}
            </div>
        </>
    );
}

/** The whole dashboard shell in grey: same DOM shape as layouts/dashboardLayout.tsx. */
export function DashboardBoot({ pathname }: { pathname: string }) {
    return (
        <div data-boot="dashboard" className="min-h-dvh bg-bg-page text-text-primary">
            <NavSkeleton />
            <main className="min-h-dvh pb-[calc(var(--ybz-size-tab-bar)+env(safe-area-inset-bottom))] md:pb-0 md:pl-sidebar">
                <RouteSkeleton pathname={pathname} />
            </main>
        </div>
    );
}
