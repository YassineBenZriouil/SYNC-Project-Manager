import { Container, CtaBand, SectionHeading } from "./sections";

const principles = [
    {
        title: "Fewer features, on purpose",
        text: "Most project tools grow until the tool is the project. SYNC keeps to what a small team uses every day and leaves the rest out.",
    },
    {
        title: "The work is the interface",
        text: "No colours fighting for attention, no badges, no confetti. Black, white and your tasks, so the state of the work is what stands out.",
    },
    {
        title: "Shared by default",
        text: "One board per project that everyone sees the same way. Moving a task is the update; nobody has to write a status report.",
    },
];

export default function About() {
    return (
        <>
            <section className="py-16 md:py-24">
                <Container>
                    <SectionHeading
                        as="h1"
                        eyebrow="About"
                        title="Built to stay out of your way."
                        lead="SYNC is a small, calm project manager. It exists so a team can agree on what is being worked on, by whom, and what comes next, without a meeting."
                    />
                </Container>
            </section>

            <section className="border-t border-border-default py-16 md:py-24">
                <Container>
                    <SectionHeading eyebrow="Principles" title="What we believe." />
                    <ul className="mt-10 grid grid-cols-1 gap-4 md:mt-12 md:grid-cols-3">
                        {principles.map((item) => (
                            <li key={item.title} className="card">
                                <h3 className="text-title text-text-primary">{item.title}</h3>
                                <p className="mt-2 text-[0.875rem] leading-[1.6] text-text-muted">{item.text}</p>
                            </li>
                        ))}
                    </ul>
                </Container>
            </section>

            <section className="border-t border-border-default py-16 md:py-24">
                <Container className="grid grid-cols-1 gap-10 md:grid-cols-2">
                    <div>
                        <p className="eyebrow">Who it is for</p>
                        <p className="mt-4 text-[1.25rem] font-semibold leading-[1.4] tracking-[-0.02em] text-text-primary md:text-[1.5rem]">
                            Small teams, side projects, study groups and anyone who has outgrown a shared
                            to-do list but not into a ticket system.
                        </p>
                    </div>
                    <div>
                        <p className="eyebrow">Who made it</p>
                        <p className="mt-4 text-[0.95rem] leading-[1.7] text-text-muted">
                            SYNC is designed and built by{" "}
                            <a href="https://ybz.vercel.app/" target="_blank" rel="noopener noreferrer" className="link">
                                Yassine Ben Zriouil
                            </a>
                            , in the same black-and-white design system as his other tools: system type, no
                            decoration, every detail there for a reason.
                        </p>
                    </div>
                </Container>
            </section>

            <div className="border-t border-border-default">
                <CtaBand />
            </div>
        </>
    );
}
