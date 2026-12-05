import { useEffect, useState } from "react";
import {
    fetchCurrentUserprojects,
    searchprojectByQuery,
} from "../connection/projectDB";
import { BtnLink } from "../utility/btn";
import Xprojectcard from "./projects/xprojectcard";
import Loading from "../utility/loading";
import Icon from "../components/icon";
import PageHeader from "./ui/pageHeader";
import EmptyState from "./ui/emptyState";
import type { ProjectWithId } from "../types";

export default function Myprojects() {
    const [projects, setProjects] = useState<ProjectWithId[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");

    useEffect(() => {
        const fetchProjects = async () => {
            try {
                setLoading(true);
                const userProjects = await fetchCurrentUserprojects();
                setProjects(userProjects);
            } catch (error) {
                console.error("Error fetching projects:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchProjects();
    }, []);

    const handleSearch = async (query: string) => {
        try {
            setLoading(true);
            if (query === "") {
                const userProjects = await fetchCurrentUserprojects();
                setProjects(userProjects);
            } else {
                const searchedProjects = await searchprojectByQuery(query);
                setProjects(searchedProjects);
            }
        } catch (error) {
            console.error("Error searching projects:", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="page max-w-[1160px]">
            <PageHeader
                title="Projects"
                meta={
                    loading
                        ? "Loading projects"
                        : `${projects.length} ${projects.length === 1 ? "project" : "projects"}${searchQuery ? ` matching “${searchQuery}”` : ""}`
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

            {loading ? (
                <Loading label="Loading projects" />
            ) : projects.length > 0 ? (
                <ul className="grid grid-cols-1 gap-stack-lg lg:grid-cols-2">
                    {projects.map((project) => (
                        <li key={project.id}>
                            <Xprojectcard project={project} />
                        </li>
                    ))}
                </ul>
            ) : searchQuery ? (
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
