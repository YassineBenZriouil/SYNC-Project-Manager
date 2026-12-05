import { useRef, useState } from "react";
import {
    fetchCurrentUserprojects,
    fetchFavoriteProjects,
    searchprojectByQuery,
} from "../connection/projectDB";
import { BtnLink } from "../utility/btn";
import Xprojectcard from "./projects/xprojectcard";
import { SkeletonText } from "../utility/loading";
import Icon from "../components/icon";
import PageHeader from "./ui/pageHeader";
import EmptyState from "./ui/emptyState";
import { peekUserProjects } from "../connection/userDB";
import useAuth from "../hooks/useAuth";
import { useResource } from "./ui/resource";
import { ProjectGridSkeleton } from "./ui/skeletons";
import type { ProjectWithId } from "../types";

export default function Myprojects() {
    // The list is remembered between visits (back navigation shows it at
    // once and refreshes quietly); the skeleton only shows the first time.
    const { user } = useAuth();
    const { data: allProjects, error } = useResource("projects", fetchCurrentUserprojects, () =>
        user ? peekUserProjects(user.uid) : undefined
    );
    // One favourites read for the whole grid (shared with the sidebar).
    const { data: favourites } = useResource("favourites", fetchFavoriteProjects);
    const favouriteIds = new Set(favourites?.map((project) => project.id));

    const [searchQuery, setSearchQuery] = useState("");
    // Results of the latest finished search. While a new search runs, the
    // previous results stay on screen instead of flipping to a loader.
    const [search, setSearch] = useState<{ query: string; results: ProjectWithId[] } | null>(null);
    const searchSeqRef = useRef(0);

    const handleSearch = async (query: string) => {
        const seq = ++searchSeqRef.current;
        if (query === "") {
            setSearch(null);
            return;
        }
        try {
            const results = await searchprojectByQuery(query);
            if (seq === searchSeqRef.current) setSearch({ query, results });
        } catch (error) {
            console.error("Error searching projects:", error);
        }
    };

    const projects = searchQuery && search ? search.results : allProjects;
    const shownQuery = searchQuery && search ? search.query : "";
    const firstLoad = projects === undefined && error === undefined;

    return (
        <div className="page max-w-[1160px]">
            <PageHeader
                title="Projects"
                meta={
                    projects === undefined ? (
                        firstLoad ? <SkeletonText className="w-24" /> : "Couldn't load your projects. Reload to try again."
                    ) : (
                        `${projects.length} ${projects.length === 1 ? "project" : "projects"}${shownQuery ? ` matching “${shownQuery}”` : ""}`
                    )
                }
                actions={
                    <>
                        <BtnLink to="/xjoinproject" variant="ghost" pair icon="key">
                            Join
                        </BtnLink>
                        <BtnLink to="/xaddproject" icon="plus">
                            New project
                        </BtnLink>
                    </>
                }
            />

            <div className="relative mb-stack-xl md:max-w-panel-wide">
                <label htmlFor="project-search" className="sr-only">
                    Search projects
                </label>
                <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-text-ghost">
                    <Icon name="search" size={16} />
                </span>
                <input
                    id="project-search"
                    value={searchQuery}
                    onChange={(e) => {
                        setSearchQuery(e.target.value);
                        handleSearch(e.target.value);
                    }}
                    placeholder="Search by name or description"
                    type="search"
                    className="field field-search"
                />
            </div>

            {projects === undefined ? (
                firstLoad && <ProjectGridSkeleton />
            ) : projects.length > 0 ? (
                <ul className="grid grid-cols-1 gap-stack-lg lg:grid-cols-2">
                    {projects.map((project) => (
                        <li key={project.id}>
                            <Xprojectcard project={project} favorite={favouriteIds.has(project.id)} />
                        </li>
                    ))}
                </ul>
            ) : shownQuery ? (
                <EmptyState
                    icon="search"
                    title="No matching projects"
                    text="Try another word from the project's name or description."
                />
            ) : (
                <EmptyState
                    icon="folder"
                    title="No projects yet"
                    text="Create a project to get a board, or join one with the code a teammate sent you."
                    action={
                        <div className="flex flex-wrap gap-2">
                            <BtnLink to="/xjoinproject" variant="ghost" pair>
                                Join with a code
                            </BtnLink>
                            <BtnLink to="/xaddproject" icon="plus">
                                New project
                            </BtnLink>
                        </div>
                    }
                />
            )}
        </div>
    );
}
