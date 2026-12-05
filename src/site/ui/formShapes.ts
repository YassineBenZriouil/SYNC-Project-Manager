/** Field shapes for form skeletons (site/ui/skeletons.tsx): label, and rows for a textarea. */
export type FieldShape = { label: string; rows?: number; narrow?: boolean };

export const PROJECT_FIELDS: FieldShape[] = [
    { label: "Name" },
    { label: "Description", rows: 4 },
    { label: "Workflow", rows: 5 },
];

export const TASK_FIELDS: FieldShape[] = [
    { label: "Name" },
    { label: "Description", rows: 3 },
    { label: "Due date", narrow: true },
    { label: "Details", rows: 4 },
    { label: "Steps", rows: 4 },
];
