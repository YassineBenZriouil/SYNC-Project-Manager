import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { deletetaskHandler } from "../../connection/tasksDB";
import { customToast } from "../../utility/toast";
import ConfirmCard from "../ui/confirmCard";
import { invalidateResources } from "../ui/resource";

export default function Xdeletetask() {
    const { taskId } = useParams();
    const navigate = useNavigate();
    const [isDeleting, setIsDeleting] = useState(false);

    const handleConfirmDelete = async () => {
        // Check if taskId exists
        if (!taskId) {
            console.error("Task ID is undefined or null");
            return;
        }

        try {
            setIsDeleting(true);

            const result = await deletetaskHandler(taskId);
            if (result === "NA") {
                navigate("/notallowed");
            } else {
                invalidateResources(`task:${taskId}`, "tasks:", "counts");
                navigate(-1);
            }
        } catch (error) {
            console.error("Error deleting task:", error);
            setIsDeleting(false);
        }
    };

    const handleCancel = () => {
        customToast("Deletion cancelled", "info");
        navigate(-1);
    };

    return (
        <ConfirmCard
            title="Delete task"
            body="Delete this task from the board?"
            detail="This can't be undone. Its details and steps go with it."
            actionLabel="Delete task"
            busy={isDeleting}
            onCancel={handleCancel}
            onConfirm={handleConfirmDelete}
        />
    );
}
