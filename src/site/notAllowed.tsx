import { useNavigate } from "react-router-dom";
import Btn from "../utility/btn";
import Icon from "../components/icon";

export default function NotAllowed() {
    const navigate = useNavigate();

    const handleCancel = () => {
        navigate(-2);
    };

    return (
        <div className="page">
            <section className="card mx-auto mt-6 max-w-[420px] md:mt-16" role="alert">
                <span className="flex size-9 items-center justify-center rounded-control border border-border-input text-text-primary">
                    <Icon name="shield" size={16} />
                </span>
                <h1 className="mt-5 text-heading text-text-primary">Only the owner can do that</h1>
                <p className="mt-3 text-value text-text-secondary">
                    Editing or deleting is reserved for the person who created it.
                </p>
                <p className="mt-1.5 text-body text-text-muted">Ask them to make the change, or go back.</p>
                <div className="mt-6 flex justify-end">
                    <Btn variant="ghost" pair icon="arrowLeft" onClick={handleCancel}>
                        Go back
                    </Btn>
                </div>
            </section>
        </div>
    );
}
