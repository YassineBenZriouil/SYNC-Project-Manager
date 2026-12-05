import type { ReactNode } from "react";
import Icon, { type IconName } from "../components/icon";
import { BtnLink } from "../utility/btn";

/** Shared building blocks for the logged-out pages. */

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
    return <div className={`mx-auto w-full max-w-[1120px] px-5 md:px-10 ${className}`}>{children}</div>;
}

type SectionHeadingProps = {
    eyebrow: string;
    title: ReactNode;
    lead?: ReactNode;
    as?: "h1" | "h2";
};

/** Eyebrow micro-label, a tight headline and an optional lead paragraph. */
export function SectionHeading({ eyebrow, title, lead, as = "h2" }: SectionHeadingProps) {
    const Heading = as;
    return (
        <div className="max-w-[40rem]">
            <p className="eyebrow">{eyebrow}</p>
            <Heading
                className={`mt-4 font-bold tracking-[-0.04em] text-text-primary ${
                    as === "h1"
                        ? "text-[2.25rem] leading-[1.05] md:text-[3.25rem]"
                        : "text-[1.75rem] leading-[1.1] md:text-[2.25rem]"
                }`}
            >
                {title}
            </Heading>
            {lead && (
                <p className="mt-4 text-[1rem] leading-[1.6] text-text-muted md:text-[1.0625rem]">{lead}</p>
            )}
        </div>
    );
}

type Feature = { icon: IconName; title: string; text: string };

const features: Feature[] = [
    {
        icon: "board",
        title: "One board per project",
        text: "Every task sits in a column of your workflow. Open the project and the state of the work is the first thing you see.",
    },
    {
        icon: "move",
        title: "Drag to move work",
        text: "Pick a task up and drop it in the next state. SYNC saves it and notes who moved it last.",
    },
    {
        icon: "key",
        title: "Join with a code",
        text: "Copy the project code and send it. Teammates paste it once and they are on the board. No invitations to manage.",
    },
    {
        icon: "workflow",
        title: "Your workflow, in order",
        text: "Choose the states your team actually uses, from To do to Archived, in the order work flows through them.",
    },
    {
        icon: "list",
        title: "Tasks with steps",
        text: "Give a task a due date, the details behind it and a checklist of steps, so whoever picks it up knows what done means.",
    },
    {
        icon: "star",
        title: "Favourites at hand",
        text: "Star the projects you live in. They stay pinned in the sidebar, one click from their board.",
    },
];

/** The feature grid; `limit` shows the first n. */
export function FeatureGrid({ limit }: { limit?: number }) {
    return (
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {features.slice(0, limit).map((feature) => (
                <li key={feature.title} className="card flex flex-col">
                    <span className="flex size-9 items-center justify-center rounded-control border border-border-input text-text-primary">
                        <Icon name={feature.icon} size={16} />
                    </span>
                    <h3 className="mt-5 text-title text-text-primary">{feature.title}</h3>
                    <p className="mt-2 text-[0.875rem] leading-[1.6] text-text-muted">{feature.text}</p>
                </li>
            ))}
        </ul>
    );
}

/** Closing call to action. */
export function CtaBand() {
    return (
        <section className="py-16 md:py-24">
            <Container>
                <div className="card flex flex-col items-start gap-6 md:flex-row md:items-center md:justify-between md:!p-10">
                    <div>
                        <h2 className="text-[1.5rem] font-bold leading-[1.15] tracking-[-0.04em] text-text-primary md:text-[2rem]">
                            Bring your team into sync.
                        </h2>
                        <p className="mt-2 text-[0.95rem] text-text-muted">
                            Create your first project in under a minute.
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <BtnLink to="/login" variant="ghost" pair>
                            Log in
                        </BtnLink>
                        <BtnLink to="/register" icon="arrowRight" className="flex-row-reverse">
                            Get started
                        </BtnLink>
                    </div>
                </div>
            </Container>
        </section>
    );
}
