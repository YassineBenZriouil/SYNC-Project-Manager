import Icon, { type IconName } from "../components/icon";
import { Container, CtaBand, FeatureGrid, SectionHeading } from "./sections";

const details: { icon: IconName; title: string; text: string }[] = [
    {
        icon: "clock",
        title: "Always the latest",
        text: "The board loads straight from the project, so what you see is where the work is now.",
    },
    {
        icon: "shield",
        title: "Owners stay in control",
        text: "Only a project's creator can edit or delete it. Teammates work on tasks; the project stays intact.",
    },
    {
        icon: "search",
        title: "Find anything",
        text: "Search projects and tasks by name or description from the top of every list.",
    },
    {
        icon: "zap",
        title: "No learning curve",
        text: "Three pages: Home, Projects and the board. If you have used a to-do list, you already know SYNC.",
    },
];

export default function Features() {
    return (
        <>
            <section className="py-16 md:py-24">
                <Container>
                    <SectionHeading
                        as="h1"
                        eyebrow="Features"
                        title="Simple on purpose."
                        lead="SYNC does a few things and does them well: a board for every project, a workflow in your order, and a code that brings people in."
                    />
                    <div className="mt-12 md:mt-16">
                        <FeatureGrid />
                    </div>
                </Container>
            </section>

            <section className="border-t border-border-default py-16 md:py-24">
                <Container>
                    <SectionHeading eyebrow="Also included" title="The details that keep it calm." />
                    <ul className="mt-10 grid grid-cols-1 gap-x-6 gap-y-8 md:mt-12 md:grid-cols-2">
                        {details.map((item) => (
                            <li key={item.title} className="flex gap-4">
                                <span className="mt-0.5 text-text-primary">
                                    <Icon name={item.icon} size={18} />
                                </span>
                                <div>
                                    <h3 className="text-title text-text-primary">{item.title}</h3>
                                    <p className="mt-1.5 max-w-[30rem] text-[0.875rem] leading-[1.6] text-text-muted">
                                        {item.text}
                                    </p>
                                </div>
                            </li>
                        ))}
                    </ul>
                </Container>
            </section>

            <div className="border-t border-border-default">
                <CtaBand />
            </div>
        </>
    );
}
