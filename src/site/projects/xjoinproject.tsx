import { useState, type ChangeEvent, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { joinproject } from "../../connection/projectDB";
import { fetchingUserUIDByEmail } from "../../connection/userDB";
import { customToast } from "../../utility/toast";
import PageHeader from "../ui/pageHeader";
import FormFooter from "../ui/formFooter";
import { invalidateResources } from "../ui/resource";

export default function Xjoinproject() {
    const navigate = useNavigate();
    const [code, setCode] = useState("");
    const [loading, setLoading] = useState(false);

    const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
        setCode(e.target.value);
    };

    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setLoading(true);

        try {
            const userUID = await fetchingUserUIDByEmail(); // Get user UID
            await joinproject(code, userUID);
            setCode("");
            customToast("You joined the project", "success");
            invalidateResources("projects", "counts");
            navigate("/xprojects");
        } catch (error) {
            console.error("Error joining project: ", error);
            customToast("Couldn't join. Check the code and try again.", "error");
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = () => {
        customToast("Joining cancelled", "info");
        navigate(-1);
    };

    return (
        <div className="page">
            <div className="md:max-w-panel">
                <PageHeader
                    back={{ onClick: handleCancel, label: "Back" }}
                    title="Join a project"
                    meta="Paste the code a teammate copied from their project."
                />
                <form onSubmit={handleSubmit} className="card flex flex-col gap-6">
                    <div>
                        <label className="label" htmlFor="code">
                            Project code
                        </label>
                        <input
                            name="code"
                            id="code"
                            value={code}
                            onChange={handleInputChange}
                            placeholder="e.g. 7fK2pQx9LmA1bC3dE5gH"
                            autoComplete="off"
                            spellCheck={false}
                            required
                            className="field font-mono"
                        />
                        <p className="help">Find it on any project card, behind the copy button.</p>
                    </div>
                    <FormFooter onCancel={handleCancel} submitLabel="Join project" loading={loading} loadingLabel="Joining" />
                </form>
            </div>
        </div>
    );
}
