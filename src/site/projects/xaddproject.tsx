import { useState, type ChangeEvent, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { addprojecthandler } from "../../connection/projectDB";
import { fetchingUserUIDByEmail } from "../../connection/userDB";
import { customToast } from "../../utility/toast";
import PageHeader from "../ui/pageHeader";
import FormFooter from "../ui/formFooter";
import { invalidateResources } from "../ui/resource";
import WorkflowPicker from "../ui/workflowPicker";
import type { NewProject, Project } from "../../types";

type ProjectForm = Pick<Project, "projectName" | "description" | "workflow">;

export default function Xaddproject() {
    const [projectData, setProjectData] = useState<ProjectForm>({
        projectName: "",
        description: "",
        workflow: [],
    });
    const [loading, setLoading] = useState(false);
    const [workflowError, setWorkflowError] = useState(false);

    const navigate = useNavigate();

    const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setProjectData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleWorkflowChange = (item: string, isChecked: boolean) => {
        setWorkflowError(false);
        setProjectData((prev) => ({
            ...prev,
            workflow: isChecked
                ? [...prev.workflow, item]
                : prev.workflow.filter((x) => x !== item),
        }));
    };

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (loading) return; // Prevent duplicate submissions
        setLoading(true);

        const userUID = await fetchingUserUIDByEmail();

        if (!userUID) {
            customToast("Please log in first", "error");
            setLoading(false);
            return;
        }

        if (projectData.workflow.length < 2) {
            setWorkflowError(true);
            customToast("Choose at least two workflow states", "error");
            setLoading(false);
            return;
        }

        const newProject: NewProject = {
            ...projectData,
            creator: `/Users/${userUID}`,
            createdAt: new Date(),
        };

        try {
            await addprojecthandler(newProject);
            setProjectData({ projectName: "", description: "", workflow: [] });
            customToast("Project created", "success");
            invalidateResources("projects", "counts");
            navigate("/xprojects");
        } catch (error) {
            console.error("Error adding project: ", error);
            customToast("Couldn't create the project", "error");
        } finally {
            setLoading(false); // Reset loading state
        }
    };

    const handleCancel = () => {
        customToast("Adding cancelled", "info");
        navigate(-1);
    };

    return (
        <div className="page">
            <div className="md:max-w-panel-wide">
                <PageHeader
                    back={{ onClick: handleCancel, label: "Back" }}
                    title="New project"
                    meta="A project is a board with its own workflow and members."
                />
                <form onSubmit={handleSubmit} className="card flex flex-col gap-6">
                    <div>
                        <label className="label" htmlFor="projectName">
                            Name
                        </label>
                        <input
                            type="text"
                            name="projectName"
                            id="projectName"
                            value={projectData.projectName}
                            onChange={handleInputChange}
                            placeholder="e.g. Website relaunch"
                            required
                            className="field"
                            disabled={loading}
                        />
                    </div>
                    <div>
                        <label className="label" htmlFor="description">
                            Description
                        </label>
                        <textarea
                            name="description"
                            id="description"
                            value={projectData.description}
                            onChange={handleInputChange}
                            placeholder="What is this project for?"
                            rows={4}
                            required
                            className="field"
                            disabled={loading}
                        />
                    </div>
                    <div className={workflowError ? "rounded-control outline outline-1 outline-offset-8 outline-error-border" : ""}>
                        <WorkflowPicker value={projectData.workflow} onToggle={handleWorkflowChange} disabled={loading} />
                        {workflowError && <p className="error-text">Choose at least two states.</p>}
                    </div>
                    <FormFooter onCancel={handleCancel} submitLabel="Create project" loading={loading} loadingLabel="Creating" />
                </form>
            </div>
        </div>
    );
}
