import { useState, useEffect } from "react";
import type { Timestamp } from "firebase/firestore";
import { Link } from "react-router-dom";
import { setFavoriteProjects } from "../../connection/projectDB";
import { prefetchBoard } from "../../connection/prefetch";
import { invalidateResources } from "../ui/resource";
import { loadBoardPage } from "../../layouts/loaders";
import Btn, { BtnLink } from "../../utility/btn";
import Icon from "../../components/icon";
import type { ProjectWithId } from "../../types";

type XProjectCardProps = {
    project: ProjectWithId;
    /** From the page's one favourites read (shared with the sidebar). */
    favorite: boolean;
};

export default function XProjectCard({ project, favorite }: XProjectCardProps) {
    // Optimistic star: shows the new state at once, until the refetched
    // favourites agree (then the prop takes over again).
    const [pendingFavorite, setPendingFavorite] = useState<boolean | null>(null);
    if (pendingFavorite !== null && pendingFavorite === favorite) setPendingFavorite(null);
    const isFavorite = pendingFavorite ?? favorite;
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        if (!copied) return;
        const t = setTimeout(() => setCopied(false), 1500);
        return () => clearTimeout(t);
    }, [copied]);

    const formatDate = (timestamp?: Timestamp) => {
        if (!timestamp || !timestamp.seconds) return null;
        return new Date(timestamp.seconds * 1000).toLocaleDateString(undefined, {
            day: "numeric",
            month: "short",
            year: "numeric",
        });
    };

    const copyProjectCode = () => {
        const codeToBeCloned = project.id;

        navigator.clipboard
            .writeText(codeToBeCloned)
            .then(() => {
                setCopied(true);
            })
            .catch((err) => {
                console.error("Failed to copy code: ", err);
            });
    };

    // No page reload: the sidebar and this grid both read the "favourites"
    // resource, so invalidating it refreshes them in place.
    const toggleFavorite = async () => {
        setPendingFavorite(!isFavorite);
        try {
            const updatedFavoriteStatus = await setFavoriteProjects(project.id);
            setPendingFavorite(updatedFavoriteStatus);
        } catch (error) {
            console.error("Error updating favorite status:", error);
            setPendingFavorite(null);
        } finally {
            invalidateResources("favourites");
        }
    };

    const warmBoard = () => {
        void loadBoardPage();
        void prefetchBoard(project.id);
    };

    const created = formatDate(project.createdAt);
    const name = project.projectName || "Untitled project";

    return (
        <article className="card card-interactive flex h-full flex-col">
            <div className="flex items-start gap-3">
                <div className="min-w-0 flex-1">
                    <h2 className="text-title text-text-primary">
                        <Link to={`/xtasks/${project.id}`} onMouseEnter={warmBoard} onFocus={warmBoard} className="rounded-chip hover:underline hover:decoration-border-input hover:underline-offset-4">
                            {name}
                        </Link>
                    </h2>
                    {created && <p className="mt-1 text-caption text-text-muted">Created {created}</p>}
                </div>
                <button
                    type="button"
                    onClick={toggleFavorite}
                    aria-pressed={isFavorite}
                    aria-label={isFavorite ? `Remove ${name} from favourites` : `Add ${name} to favourites`}
                    title={isFavorite ? "Remove from favourites" : "Add to favourites"}
                    className={`btn btn-plain btn-icon -mr-1.5 -mt-1.5 ${isFavorite ? "!text-text-primary" : ""}`}
                >
                    <Icon name="star" size={16} strong={isFavorite} />
                </button>
            </div>

            <p className="mt-3 line-clamp-2 text-[0.85rem] leading-[1.55] text-text-muted">
                {project.description || "No description."}
            </p>

            {project.workflow?.length ? (
                <ol className="mt-4 flex flex-wrap items-center gap-1.5" aria-label="Workflow">
                    {project.workflow.map((state, i) => (
                        <li key={state} className="flex items-center gap-1.5">
                            {i > 0 && <Icon name="arrowRight" size={12} className="text-text-ghost" />}
                            <span className="chip">{state}</span>
                        </li>
                    ))}
                </ol>
            ) : null}

            {project.tasks && project.tasks.length > 0 && (
                <p className="mt-3 text-caption text-text-muted">
                    Tasks: {project.tasks.map((task) => task.taskname).join(", ")}
                </p>
            )}

            <div className="mt-auto flex items-center gap-1 pt-5">
                <BtnLink to={`/xtasks/${project.id}`} variant="ghost" icon="board" className="mr-auto" onMouseEnter={warmBoard} onFocus={warmBoard}>
                    Open board
                </BtnLink>
                <Btn
                    variant="plain"
                    iconOnly
                    icon={copied ? "check" : "copy"}
                    label={copied ? "Code copied" : "Copy project code"}
                    onClick={copyProjectCode}
                    aria-live="polite"
                />
                <BtnLink to={`/xeditproject/${project.id}`} variant="plain" iconOnly icon="pencil" label="Edit project" />
                <BtnLink to={`/xdeleteproject/${project.id}`} variant="plain" iconOnly icon="trash" label="Delete project" />
            </div>
        </article>
    );
}
