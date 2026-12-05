import { useEffect, useState } from "react";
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
import { fetchProjectWorkFlow, fetchprojectById } from "../connection/projectDB";
import { useParams } from "react-router-dom";
import { BtnLink } from "../utility/btn";
import XTaskCard from "./tasks/xtaskcard";
import Loading from "../utility/loading";
import Icon from "../components/icon";
import PageHeader from "./ui/pageHeader";
import { LAST_BOARD_KEY } from "./tasksIndex";
import type { TaskWithId } from "../types";

export default function MyTasks() {
    const { projectId } = useParams();
    const [tasks, setTasks] = useState<TaskWithId[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [workflow, setWorkflow] = useState<string[]>([]);
    const [initialized, setInitialized] = useState(false);
    const [projectName, setProjectName] = useState("");

    // Remember this board for the Tasks entry in the navigation.
    useEffect(() => {
        if (projectId) localStorage.setItem(LAST_BOARD_KEY, projectId);
    }, [projectId]);

    // The board's title (display only).
    useEffect(() => {
        if (!projectId) return;
        let cancelled = false;
        fetchprojectById(projectId)
            .then((project) => {
                if (!cancelled && project) setProjectName(project.projectName);
            })
            .catch((error) => console.error("Error fetching project name:", error));
        return () => {
            cancelled = true;
        };
    }, [projectId]);

    // Initial load: workflow and tasks
    useEffect(() => {
        const initialize = async () => {
            try {
                setLoading(true);
                if (!projectId) return;
                const wf = await fetchProjectWorkFlow(projectId);
                setWorkflow(wf);

                const userTasks = await fetchProjectTasks(projectId);
                setTasks(userTasks);
                setInitialized(true);
            } catch (error) {
                console.error("Error initializing data:", error);
            } finally {
                setLoading(false);
            }
        };
        initialize();
    }, [projectId]);

    // Search functionality with debounce
    useEffect(() => {
        const performSearch = async () => {
            if (!initialized) return;
            try {
                setLoading(true);
                if (searchQuery === "") {
                    const userTasks = await fetchProjectTasks(projectId);
                    setTasks(userTasks);
                } else {
                    const searchedTasks = await searchtaskByQuery(searchQuery, projectId);
                    setTasks(searchedTasks);
                }
            } catch (error) {
                console.error("Error searching tasks:", error);
            } finally {
                setLoading(false);
            }
        };
        const timeoutId = setTimeout(performSearch, 300);
        return () => clearTimeout(timeoutId);
    }, [searchQuery, initialized, projectId]);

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

        const newTasks = tasks.map((task) =>
            task.id === draggableId
                ? { ...task, state: destination.droppableId }
                : task
        );
        setTasks(newTasks);

        try {
            await changetaskstate(draggableId, destination.droppableId);
        } catch (error) {
            console.error("Error updating task state:", error);
            setTasks(tasks);
            alert("Failed to update task. Please try again.");
        }
    };

    const getTasksByState = (state: string) =>
        tasks.filter((task) => task.state === state);

    return (
        <div className="page">
            <PageHeader
                back={{ to: "/xprojects", label: "Projects" }}
                title={projectName || "Board"}
                meta={
                    loading
                        ? "Loading board"
                        : `${tasks.length} ${tasks.length === 1 ? "task" : "tasks"} · Drag a card to move it`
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
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search by name or description"
                    type="search"
                    className="field field-search"
                />
            </div>

            {loading ? (
                <Loading label="Loading board" />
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
