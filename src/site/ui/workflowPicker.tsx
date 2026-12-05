import Icon from "../../components/icon";

const WORKFLOW_STATES = ["To Do", "In Progress", "Testing", "In Review", "Done", "Archived"];

type WorkflowPickerProps = {
    value: string[];
    onToggle: (state: string, checked: boolean) => void;
    disabled?: boolean;
};

/**
 * Pick workflow states in order. Each option is a toggle that shows its
 * position in the workflow once chosen; the chosen order reads below.
 */
export default function WorkflowPicker({ value, onToggle, disabled = false }: WorkflowPickerProps) {
    return (
        <fieldset disabled={disabled}>
            <legend className="label">Workflow</legend>
            <p className="-mt-1 mb-3 text-caption text-text-muted">
                Choose states in the order work moves. New tasks start in the first one.
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {WORKFLOW_STATES.map((state) => {
                    const position = value.indexOf(state);
                    const checked = position !== -1;
                    return (
                        <button
                            key={state}
                            type="button"
                            className="chip-toggle min-h-[40px]"
                            aria-pressed={checked}
                            onClick={() => onToggle(state, !checked)}
                        >
                            <span
                                className={`flex size-5 flex-none items-center justify-center rounded-chip border text-[0.65rem] font-semibold tabular-nums ${
                                    checked ? "border-text-primary text-text-primary" : "border-border-input text-transparent"
                                }`}
                                aria-hidden="true"
                            >
                                {checked ? position + 1 : ""}
                            </span>
                            <span className="truncate">{state}</span>
                        </button>
                    );
                })}
            </div>
            <p className="mt-3 flex min-h-5 flex-wrap items-center gap-1.5 text-caption text-text-muted" aria-live="polite">
                {value.length === 0
                    ? "No states chosen yet."
                    : value.map((state, i) => (
                          <span key={state} className="inline-flex items-center gap-1.5">
                              {i > 0 && <Icon name="arrowRight" size={12} className="text-text-ghost" />}
                              <span className="text-text-secondary">{state}</span>
                          </span>
                      ))}
            </p>
        </fieldset>
    );
}
