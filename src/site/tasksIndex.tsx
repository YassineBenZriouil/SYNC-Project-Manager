import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { fetchCurrentUserprojects } from "../connection/projectDB";
import Loading from "../utility/loading";
import Icon from "../components/icon";
import { BtnLink } from "../utility/btn";
import PageHeader from "./ui/pageHeader";
import EmptyState from "./ui/emptyState";
import type { ProjectWithId } from "../types";

/** localStorage key of the last board opened (a UI preference). */
export const LAST_BOARD_KEY = "sync-last-board";

/**
 * The Tasks entry of the navigation. Tasks live on project boards, so this
 * opens the last board you used, or lets you pick one.
 */
export default function TasksIndex() {
    const [lastBoard] = useState(() => localStorage.getItem(LAST_BOARD_KEY));
    const [projects, setProjects] = useState<ProjectWithId[]>([]);
    const [loading, setLoading] = useState(!lastBoard);

    useEffect(() => {
        if (lastBoard) return;
        fetchCurrentUserprojects()
            .then(setProjects)
            .catch((error) => console.error("Error fetching projects:", error))
            .finally(() => setLoading(false));
    }, [lastBoard]);

    if (lastBoard) return <Navigate to={`/xtasks/${lastBoard}`} replace />;

    return (
        <div className="page max-w-[1160px]">
            <PageHeader title="Tasks" meta="Tasks live on project boards. Pick a board to open." />
            {loading ? (
                <Loading label="Loading boards" />
            ) : projects.length === 0 ? (
                <EmptyState
                    icon="board"
                    title="No boards yet"
                    text="Create a project or join one to get a board."
                    action={
                        <BtnLink to="/xaddproject" icon="plus">
                            New project
                        </BtnLink>
                    }
                />
            ) : (
                <ul className="card flex flex-col !p-2 md:max-w-panel-wide">
                    {projects.map((project) => (
                        <li key={project.id}>
                            <Link to={`/xtasks/${project.id}`} className="nav-row min-h-touch-target !text-[0.875rem]">
                                <Icon name="board" size={14} />
                                <span className="truncate">{project.projectName || "Untitled project"}</span>
                                <span className="ml-auto text-caption text-text-muted">
                                    {project.workflow?.length ?? 0} states
                                </span>
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
