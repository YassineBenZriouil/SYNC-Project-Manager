import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { deleteprojectHandler } from "../../connection/projectDB";
import { customToast } from "../../utility/toast";
import ConfirmCard from "../ui/confirmCard";
import { invalidateResources } from "../ui/resource";

export default function Xdeleteproject() {
    const { projectId = "" } = useParams();
    const navigate = useNavigate();
    const [isDeleting, setIsDeleting] = useState(false);

    const handleConfirmDelete = async () => {
        try {
            setIsDeleting(true);
            const result = await deleteprojectHandler(projectId);

            if (result === "NA") {
                navigate("/notallowed");
                return; // Exit early to avoid unnecessary checks
            }

            if (result.success) {
                customToast("Project deleted", "success");
                invalidateResources("projects", `project:${projectId}`, `tasks:${projectId}`, "task:", "favourites", "counts");
                navigate("/xprojects");
            } else {
                customToast(result.message || "Couldn't delete the project", "error");
            }
        } catch (error) {
            console.error("Error deleting project:", error);
        } finally {
            setIsDeleting(false); // Ensure it's always reset
        }
    };

    const handleCancel = () => {
        customToast("Deletion cancelled", "info");
        navigate(-1);
    };

    return (
        <ConfirmCard
            title="Delete project"
            body="Delete this project and every task on its board?"
            detail="This can't be undone. Members lose access straight away."
            actionLabel="Delete project"
            busy={isDeleting}
            onCancel={handleCancel}
            onConfirm={handleConfirmDelete}
        />
    );
}
