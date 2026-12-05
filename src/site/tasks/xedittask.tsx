import { useState, useEffect, type ChangeEvent, type FormEvent } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { fetchtaskById, edittaskHandler } from "../../connection/tasksDB";
import { customToast } from "../../utility/toast";
import PageHeader from "../ui/pageHeader";
import FormFooter from "../ui/formFooter";
import type { Task, TaskUpdate } from "../../types";

type EditTaskForm = TaskUpdate &
    Pick<Task, "taskName" | "description" | "details" | "dueDate" | "steps">;

export default function Xedittask() {
    const { taskId } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);

    const [taskData, settaskData] = useState<EditTaskForm>({
        taskName: "",
        description: "",
        details: "",
        dueDate: "",
        steps: [], // Array of steps
    });

    useEffect(() => {
        if (!taskId) {
            customToast("Invalid task ID", "error");
            navigate(-1);
            return;
        }

        const fetchtaskData = async () => {
            try {
                const data = await fetchtaskById(taskId);
                if (data) {
                    settaskData(data);
                } else {
                    customToast("Task not found", "error");
                    navigate(-1);
                }
            } catch (error) {
                console.error("Error fetching task:", error);
                customToast("Couldn't load the task", "error");
            }
        };

        fetchtaskData();
    }, [taskId, navigate]);

    const handleInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        settaskData((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleStepsChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
        const stepsArray = e.target.value.split("\n"); // Convert textarea input into an array
        settaskData((prev) => ({
            ...prev,
            steps: stepsArray,
        }));
    };

    const handleFormSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);

        try {
            const result = await edittaskHandler(taskId, taskData);
            if (!result.success) {
                customToast(result.message, "error");
                return;
            }

            customToast("Task updated", "success");
            navigate(-1);
            window.location.reload();
        } catch (error) {
            console.error("Error updating task:", error);
            customToast("Couldn't update the task", "error");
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
                <PageHeader back={{ onClick: handleCancel, label: "Back" }} title="Edit task" />
                <form onSubmit={handleFormSubmit} className="card flex flex-col gap-6">
                    <div>
                        <label className="label" htmlFor="taskName">
                            Name
                        </label>
                        <input
                            type="text"
                            name="taskName"
                            id="taskName"
                            value={taskData.taskName || ""}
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
                            value={taskData.description || ""}
                            onChange={handleInputChange}
                            rows={3}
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
                            value={taskData.dueDate || ""}
                            onChange={handleInputChange}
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
                            value={taskData.details || ""}
                            onChange={handleInputChange}
                            rows={4}
                            className="field"
                        />
                    </div>

                    <div>
                        <label className="label" htmlFor="steps">
                            Steps
                        </label>
                        <textarea
                            name="steps"
                            id="steps"
                            value={taskData.steps.join("\n") || ""}
                            onChange={handleStepsChange}
                            rows={4}
                            className="field"
                            aria-describedby="steps-help"
                        />
                        <p id="steps-help" className="help">
                            One step per line.
                        </p>
                    </div>

                    <FormFooter onCancel={handleCancel} submitLabel="Save changes" loading={loading} loadingLabel="Saving" />
                </form>
            </div>
        </div>
    );
}
