import { useState, type ChangeEvent, type FormEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { addtaskhandler } from "../../connection/tasksDB";
import { fetchingUserUIDByEmail } from "../../connection/userDB";
import { customToast } from "../../utility/toast";
import Btn from "../../utility/btn";
import PageHeader from "../ui/pageHeader";
import FormFooter from "../ui/formFooter";
import { invalidateResources } from "../ui/resource";
import type { NewTask, Task } from "../../types";

type TaskForm = Pick<Task, "taskName" | "description" | "dueDate" | "details" | "steps">;

export default function Xaddtask() {
    const { projectId = "" } = useParams();
    const [loading, setLoading] = useState(false);

    const [taskData, setTaskData] = useState<TaskForm>({
        taskName: "",
        description: "",
        dueDate: "",
        details: "",
        steps: [""], // Array for multiple steps
    });

    const navigate = useNavigate();

    const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setTaskData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleStepChange = (index: number, value: string) => {
        setTaskData((prev) => {
            const updatedSteps = [...prev.steps];
            updatedSteps[index] = value;
            return { ...prev, steps: updatedSteps };
        });
    };

    const addStep = () => {
        setTaskData((prev) => ({
            ...prev,
            steps: [...prev.steps, ""], // Add a new empty step
        }));
    };

    const removeStep = (index: number) => {
        setTaskData((prev) => ({
            ...prev,
            steps: prev.steps.filter((_, i) => i !== index),
        }));
    };

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);
        const userUID = await fetchingUserUIDByEmail();

        if (!userUID) {
            customToast("Please log in first", "error");
            setLoading(false);
            return;
        }

        const newTask: NewTask = {
            ...taskData,
            creator: `/Users/${userUID}`,
            project: `Projects/${projectId}`,
            createdAt: new Date(),
        };

        try {
            await addtaskhandler(newTask, projectId);
            setTaskData({
                taskName: "",
                description: "",
                dueDate: "",
                details: "",
                steps: [""],
            });
            invalidateResources(`tasks:${projectId}`, "counts");
            customToast("Task added", "success");
            navigate(`/xtasks/${projectId}`);
        } catch (error) {
            console.error("Error adding task: ", error);
            customToast("Couldn't add the task", "error");
        } finally {
            setLoading(false);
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
                    back={{ onClick: handleCancel, label: "Board" }}
                    title="New task"
                    meta="It starts in the first state of the project's workflow."
                />
                <form onSubmit={handleSubmit} className="card flex flex-col gap-6">
                    <div>
                        <label className="label" htmlFor="taskName">
                            Name
                        </label>
                        <input
                            type="text"
                            name="taskName"
                            id="taskName"
                            value={taskData.taskName}
                            onChange={handleInputChange}
                            placeholder="e.g. Write launch notes"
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
                            value={taskData.description}
                            onChange={handleInputChange}
                            placeholder="One or two lines that show on the card"
                            rows={3}
                            required
                            className="field"
                        />
                    </div>

                    <div className="md:max-w-[220px]">
                        <label className="label" htmlFor="dueDate">
                            Due date
                        </label>
                        <input
                            type="date"
                            name="dueDate"
                            id="dueDate"
                            value={taskData.dueDate}
                            onChange={handleInputChange}
                            required
                            className="field"
                        />
                    </div>

                    <div>
                        <label className="label" htmlFor="details">
                            Details
                        </label>
                        <textarea
                            name="details"
                            id="details"
                            value={taskData.details}
                            onChange={handleInputChange}
                            placeholder="Context, links, acceptance criteria"
                            rows={4}
                            required
                            className="field"
                        />
                    </div>

                    <fieldset>
                        <legend className="label">Steps</legend>
                        <ol className="flex flex-col gap-2">
                            {taskData.steps.map((step, index) => (
                                <li key={index} className="flex items-center gap-2.5">
                                    <span className="w-5 flex-none text-right text-caption tabular-nums text-text-muted" aria-hidden="true">
                                        {index + 1}
                                    </span>
                                    <label htmlFor={`step-${index}`} className="sr-only">
                                        Step {index + 1}
                                    </label>
                                    <input
                                        id={`step-${index}`}
                                        type="text"
                                        value={step}
                                        onChange={(e) => handleStepChange(index, e.target.value)}
                                        placeholder={index === 0 ? "e.g. Draft the outline" : "Next step"}
                                        required
                                        className="field"
                                    />
                                    {index > 0 ? (
                                        <Btn
                                            variant="plain"
                                            iconOnly
                                            icon="close"
                                            label={`Remove step ${index + 1}`}
                                            onClick={() => removeStep(index)}
                                        />
                                    ) : (
                                        <span className="w-8 flex-none max-md:w-10" aria-hidden="true" />
                                    )}
                                </li>
                            ))}
                        </ol>
                        <Btn variant="ghost" icon="plus" onClick={addStep} className="ml-7.5 mt-3">
                            Add step
                        </Btn>
                    </fieldset>

                    <FormFooter onCancel={handleCancel} submitLabel="Add task" loading={loading} loadingLabel="Adding" />
                </form>
            </div>
        </div>
    );
}
