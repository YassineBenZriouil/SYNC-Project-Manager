import { useState, useEffect, type ChangeEvent, type FormEvent } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
    fetchprojectById,
    editprojectHandler,
} from "../../connection/projectDB";
import { fetchProjectTasks } from "../../connection/tasksDB";
import { peekProject } from "../../connection/userDB";
import { customToast } from "../../utility/toast";
import PageHeader from "../ui/pageHeader";
import FormFooter from "../ui/formFooter";
import WorkflowPicker from "../ui/workflowPicker";
import { invalidateResources } from "../ui/resource";
import { FormFieldsSkeleton } from "../ui/skeletons";
import { PROJECT_FIELDS } from "../ui/formShapes";
import type { Project, ProjectUpdate } from "../../types";

type EditProjectForm = ProjectUpdate &
    Pick<Project, "projectName" | "description" | "workflow">;

export default function Xeditproject() {
    const { projectId = "" } = useParams();
    // A project already in the connection cache (opened from the grid) fills
    // the form at once; otherwise the fields show a skeleton until it loads.
    const [cached] = useState(() => peekProject(projectId) ?? null);
    const [projectData, setprojectData] = useState<EditProjectForm>(
        () => cached ?? { projectName: "", description: "", workflow: [], createdAt: new Date() }
    );
    const [loaded, setLoaded] = useState(cached !== null);
    const [loading, setLoading] = useState(false);
    const [workflowError, setWorkflowError] = useState(false);
    // Tasks per workflow state, so states that still hold tasks can't be
    // removed (their tasks would vanish from the board).
    const [taskCounts, setTaskCounts] = useState<Record<string, number>>({});
    const [savedWorkflow, setSavedWorkflow] = useState<string[]>(cached?.workflow ?? []);
    const [blockedMessage, setBlockedMessage] = useState("");

    const navigate = useNavigate();

    useEffect(() => {
        const fetchprojectData = async () => {
            if (cached) return;
            try {
                const data = await fetchprojectById(projectId);
                if (data) {
                    setprojectData(data);
                    setSavedWorkflow(data.workflow ?? []);
                    setLoaded(true);
                } else {
                    customToast("Project not found", "error");
                    navigate("/xprojects");
                }
            } catch (error) {
                console.error("Error fetching project:", error);
                customToast("Couldn't load the project", "error");
            }
        };

        const fetchTaskCounts = async () => {
            const tasks = await fetchProjectTasks(projectId);
            const counts: Record<string, number> = {};
            for (const task of tasks) {
                counts[task.state] = (counts[task.state] ?? 0) + 1;
            }
            setTaskCounts(counts);
        };

        fetchprojectData();
        fetchTaskCounts();
    }, [projectId, navigate, cached]);

    const tasksInStateMessage = (state: string, count: number) =>
        `"${state}" still has ${count} ${count === 1 ? "task" : "tasks"}. Move ${
            count === 1 ? "it" : "them"
        } to another state on the board before removing it.`;

    const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setprojectData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleWorkflowChange = (item: string, isChecked: boolean) => {
        setWorkflowError(false);
        if (!isChecked && (taskCounts[item] ?? 0) > 0) {
            const message = tasksInStateMessage(item, taskCounts[item]);
            setBlockedMessage(message);
            customToast(message, "error");
            return;
        }
        setBlockedMessage("");
        if (isChecked) {
            setprojectData((prev) => ({
                ...prev,
                workflow: [...prev.workflow, item],
            }));
        } else {
            setprojectData((prev) => ({
                ...prev,
                workflow: prev.workflow.filter((x) => x !== item),
            }));
        }
    };

    const handleFormSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!loaded) return;
        setLoading(true);

        if (!projectData.workflow || projectData.workflow.length === 0) {
            setWorkflowError(true);
            customToast("Choose at least one workflow state", "error");
            setLoading(false);
            return;
        }

        // Safety net (e.g. counts loaded after a state was already removed).
        const blocked = savedWorkflow.find(
            (state) => !projectData.workflow.includes(state) && (taskCounts[state] ?? 0) > 0
        );
        if (blocked) {
            const message = tasksInStateMessage(blocked, taskCounts[blocked]);
            setWorkflowError(true);
            setBlockedMessage(message);
            customToast(message, "error");
            setLoading(false);
            return;
        }

        try {
            const result = await editprojectHandler(projectId, projectData);

            if (result === "NA") {
                navigate("/notallowed");
                return;
            }

            if (result.success) {
                invalidateResources("projects", `project:${projectId}`, "favourites");
                customToast(result.message, "success");
                navigate("/xprojects");
            } else {
                customToast(result.message, "error");
            }
        } catch (error) {
            console.error("Unexpected error updating project:", error);
            customToast("Couldn't update the project", "error");
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = () => {
        customToast("Editing cancelled", "info");
        navigate(-1);
    };

    return (
        <div className="page">
            <div className="md:max-w-panel-wide">
                <PageHeader
                    back={{ onClick: handleCancel, label: "Back" }}
                    title="Edit project"
                    meta="Only the person who created a project can change it."
                />
                <form onSubmit={handleFormSubmit} className="card flex flex-col gap-6">
                    {loaded ? (
                        <>
                            <div>
                                <label className="label" htmlFor="projectName">
                                    Name
                                </label>
                                <input
                                    type="text"
                                    name="projectName"
                                    id="projectName"
                                    value={projectData.projectName || ""}
                                    onChange={handleInputChange}
                                    required
                                    className="field"
                                />
                            </div>
                            <div>
                                <label className="label" htmlFor="description">
                                    Description
                                </label>
                                <textarea
                                    name="description"
                                    id="description"
                                    value={projectData.description || ""}
                                    onChange={handleInputChange}
                                    rows={4}
                                    className="field"
                                />
                            </div>
                            <div className={workflowError ? "rounded-control outline outline-1 outline-offset-8 outline-error-border" : ""}>
                                <WorkflowPicker value={projectData.workflow ?? []} onToggle={handleWorkflowChange} />
                                {blockedMessage ? (
                                    <p className="error-text" role="alert">
                                        {blockedMessage}
                                    </p>
                                ) : (
                                    workflowError && <p className="error-text">Choose at least one state.</p>
                                )}
                            </div>
                        </>
                    ) : (
                        <FormFieldsSkeleton fields={PROJECT_FIELDS} label="Loading project" />
                    )}
                    <FormFooter onCancel={handleCancel} submitLabel="Save changes" loading={loading} loadingLabel="Saving" />
                </form>
            </div>
        </div>
    );
}
