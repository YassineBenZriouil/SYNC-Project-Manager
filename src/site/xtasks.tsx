import { useEffect, useRef, useState } from "react";
import {
    DragDropContext,
    Droppable,
    Draggable,
    type DropResult,
} from "@hello-pangea/dnd";
import {
    fetchProjectTasks,
    searchtaskByQuery,
    changetaskstate,
} from "../connection/tasksDB";
import { fetchprojectById } from "../connection/projectDB";
import { peekProject, peekProjectTasks } from "../connection/userDB";
import { prefetchTask } from "../connection/prefetch";
import { useParams } from "react-router-dom";
import { BtnLink } from "../utility/btn";
import XTaskCard from "./tasks/xtaskcard";
import { SkeletonText } from "../utility/loading";
import Icon from "../components/icon";
import PageHeader from "./ui/pageHeader";
import { LAST_BOARD_KEY } from "./tasksIndex";
import { invalidateResources, useResource } from "./ui/resource";
import { BoardSkeleton } from "./ui/skeletons";
import type { TaskWithId } from "../types";

export default function MyTasks() {
    const { projectId } = useParams();
    const [searchQuery, setSearchQuery] = useState("");

    // Project (title + workflow) and tasks load in parallel. Both are
    // remembered between visits and seeded from the connection cache (a
    // board prefetched on hover renders straight away); the skeleton only
    // shows when neither has anything yet.
    const project = useResource(
        projectId ? `project:${projectId}` : null,
        () => fetchprojectById(projectId ?? ""),
        () => (projectId ? peekProject(projectId) : undefined)
    );
    const allTasks = useResource(
        projectId ? `tasks:${projectId}` : null,
        () => fetchProjectTasks(projectId),
        () => (projectId ? peekProjectTasks(projectId) : undefined)
    );

    // Search results for the latest finished query. While a new query runs
    // the board keeps showing the previous cards (no loader flip).
    const [search, setSearch] = useState<{ query: string; results: TaskWithId[] } | null>(null);
    const searchSeqRef = useRef(0);

    // Remember this board for the Tasks entry in the navigation.
    useEffect(() => {
        if (projectId) localStorage.setItem(LAST_BOARD_KEY, projectId);
    }, [projectId]);

    // Debounced search; runs only when there is a query (an empty query
    // shows the board's own task list, no refetch).
    const handleQueryChange = (query: string) => {
        setSearchQuery(query);
        if (query === "") {
            searchSeqRef.current++; // ignore a search still in flight
            setSearch(null);
        }
    };

    useEffect(() => {
        if (searchQuery === "") return;
        const seq = ++searchSeqRef.current;
        const timeoutId = setTimeout(async () => {
            try {
                const results = await searchtaskByQuery(searchQuery, projectId);
                if (seq === searchSeqRef.current) setSearch({ query: searchQuery, results });
            } catch (error) {
                console.error("Error searching tasks:", error);
            }
        }, 300);
        return () => clearTimeout(timeoutId);
    }, [searchQuery, projectId]);

    const tasks = (searchQuery && search ? search.results : allTasks.data) ?? [];
    const workflow = project.data?.workflow ?? [];
    const projectName = project.data?.projectName ?? "";
    const loaded = allTasks.data !== undefined && project.data !== undefined;
    const failed = !loaded && (allTasks.error !== undefined || project.error !== undefined);

    const moveTask = (list: TaskWithId[], id: string, state: string) =>
        list.map((task) => (task.id === id ? { ...task, state } : task));

    const onDragEnd = async (result: DropResult) => {
        const { destination, source, draggableId } = result;
        if (
            !destination ||
            (destination.droppableId === source.droppableId &&
                destination.index === source.index)
        )
            return;

        const taskToMove = tasks.find((task) => task.id === draggableId);
        if (!taskToMove) return;
        const from = taskToMove.state;
        const to = destination.droppableId;

        // Optimistic move, in the board list and in any search results.
        const apply = (state: string) => {
            allTasks.mutate((previous) => moveTask(previous ?? [], draggableId, state));
            setSearch((previous) => previous && { ...previous, results: moveTask(previous.results, draggableId, state) });
        };
        apply(to);

        try {
            await changetaskstate(draggableId, to);
            invalidateResources(`task:${draggableId}`, "counts");
        } catch (error) {
            console.error("Error updating task state:", error);
            apply(from);
            alert("Failed to update task. Please try again.");
        }
    };

    const getTasksByState = (state: string) =>
        tasks.filter((task) => task.state === state);

    return (
        <div className="page">
            <PageHeader
                back={{ to: "/xprojects", label: "Projects" }}
                title={project.data === undefined && !failed ? <SkeletonText className="w-56" /> : projectName || "Board"}
                meta={
                    !loaded ? (
                        failed ? "Couldn't load this board. Reload to try again." : <SkeletonText className="w-40" />
                    ) : (
                        `${tasks.length} ${tasks.length === 1 ? "task" : "tasks"} · Drag a card to move it`
                    )
                }
                actions={
                    <BtnLink to={`/xaddtask/${projectId}`} icon="plus">
                        New task
                    </BtnLink>
                }
            />

            <div className="relative mb-stack-xl md:max-w-panel-wide">
                <label htmlFor="task-search" className="sr-only">
                    Search tasks
                </label>
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-text-ghost">
                    <Icon name="search" size={16} />
                </span>
                <input
                    id="task-search"
                    value={searchQuery}
                    onChange={(e) => handleQueryChange(e.target.value)}
                    placeholder="Search by name or description"
                    type="search"
                    className="field field-search"
                />
            </div>

            {!loaded ? (
                !failed && <BoardSkeleton columns={workflow.length || 4} />
            ) : workflow.length === 0 ? (
                <p className="text-body text-text-muted">This project has no workflow states yet.</p>
            ) : (
                <DragDropContext onDragEnd={onDragEnd}>
                    <div className="-mx-panel-x-mobile overflow-x-auto px-panel-x-mobile pb-4 md:-mx-panel-x md:px-panel-x">
                        <div className="grid grid-cols-1 gap-3 md:auto-cols-[minmax(260px,1fr)] md:grid-flow-col md:grid-cols-none">
                            {workflow.map((state) => {
                                const columnTasks = getTasksByState(state);
                                return (
                                    <Droppable key={state} droppableId={state}>
                                        {(provided, snapshot) => (
                                            <section
                                                aria-label={state}
                                                className={`flex min-h-[200px] flex-col rounded-card-mobile border p-2.5 transition-colors duration-200 motion-reduce:transition-none md:min-h-[420px] md:rounded-card ${
                                                    snapshot.isDraggingOver
                                                        ? "border-border-input bg-state-hover"
                                                        : "border-border-subtle bg-bg-page"
                                                }`}
                                            >
                                                <header className="flex items-center justify-between px-1.5 pb-2.5 pt-1">
                                                    <h2 className="text-micro uppercase text-text-muted">{state}</h2>
                                                    <span className="text-caption tabular-nums text-text-muted">
                                                        {columnTasks.length}
                                                    </span>
                                                </header>
                                                <div
                                                    ref={provided.innerRef}
                                                    {...provided.droppableProps}
                                                    className="flex flex-1 flex-col"
                                                >
                                                    {columnTasks.map((task, index) => (
                                                        <Draggable key={task.id} draggableId={task.id} index={index}>
                                                            {(dragProvided, dragSnapshot) => (
                                                                <div
                                                                    ref={dragProvided.innerRef}
                                                                    {...dragProvided.draggableProps}
                                                                    {...dragProvided.dragHandleProps}
                                                                    onMouseEnter={() => void prefetchTask(task.id)}
                                                                    className="pb-2 outline-none [&:focus-visible>article]:outline-2 [&:focus-visible>article]:outline-offset-2 [&:focus-visible>article]:outline-focus-ring"
                                                                >
                                                                    <XTaskCard task={task} dragging={dragSnapshot.isDragging} />
                                                                </div>
                                                            )}
                                                        </Draggable>
                                                    ))}
                                                    {provided.placeholder}
                                                    {columnTasks.length === 0 && !snapshot.isDraggingOver && (
                                                        <p className="flex flex-1 items-start justify-center rounded-control border border-dashed border-border-input px-3 py-6 text-center text-caption text-text-muted">
                                                            Drop a task here
                                                        </p>
                                                    )}
                                                </div>
                                            </section>
                                        )}
                                    </Droppable>
                                );
                            })}
                        </div>
                    </div>
                </DragDropContext>
            )}
        </div>
    );
}
