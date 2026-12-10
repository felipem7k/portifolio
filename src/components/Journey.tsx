import type { ReactNode } from "react";
import { T } from "../i18n/T";
import type { Bilingual } from "../i18n/types";
import styles from "./Journey.module.css";

interface Milestone {
    label: ReactNode;
    title: Bilingual;
    titleAccent?: boolean;
    text: Bilingual;
    isNext?: boolean;
}

const MILESTONES: Milestone[] = [
    {
        label: "2021",
        title: {
            pt: "O primeiro script",
            en: "The first script"
        },
        text: {
            pt: "Nasce a DK Development, vendendo scripts para servidores de GTA RP.",
            en: "DK Development is born, selling scripts to GTA RP servers.",
        },
    },
    {
        label: (
            <>
                2021 → 2026
            </>
        ),
        title: {
            pt: "Escala e operação",
            en: "Scale and operations"
        },
        text: {
            pt: "2.000+ licenças, loja própria, painel, pagamentos e infraestrutura que mantive em produção até 2026.",
            en: "2,000+ licenses, own storefront, panel, payments and infrastructure I kept in production until 2026.",
        },
    },
    {
        label: <T pt="Agora" en="Now" />,
        title: {
            pt: "Base formal",
            en: "Formal grounding"
        },
        text: {
            pt: "Cursando Sistemas para Internet no IFSC.",
            en: "Studying Internet Systems at IFSC.",
        },
    },
    {
        label: <T pt="Em breve" en="Up next" />,
        title: {
            pt: "Time de produto",
            en: "Product team"
        },
        titleAccent: true,
        text: {
            pt: "Levar o que aprendi construindo sozinho para dentro de um time.",
            en: "Taking what I learned building alone into a team.",
        },
        isNext: true,
    },
];

export const Journey = () => {
    return (
        <section className={styles.journey} id="jornada">
            <div className={styles.inner}>
                <span className="section-eyebrow">
                    <T pt="Jornada" en="Journey" />
                </span>
                <h2 className="section-title">
                    <T
                        pt={
                            <>
                                De um script a uma operação, e o <em className="accent accent-brand">próximo passo</em>.
                            </>
                        }
                        en={
                            <>
                                From one script to an operation, and the <em className="accent accent-brand">next step</em>.
                            </>
                        }
                    />
                </h2>
                <div className={styles.grid}>
                    {MILESTONES.map((milestone, index) => (
                        <div key={index} className={`${styles.milestone} ${milestone.isNext ? styles.isNext : ""}`}>
                            <span className={styles.label}>{milestone.label}</span>
                            <h3 className={styles.title}>
                                {milestone.titleAccent ? (
                                    <em className="accent">
                                        <T pt={milestone.title.pt} en={milestone.title.en} />
                                    </em>
                                ) : (
                                    <T pt={milestone.title.pt} en={milestone.title.en} />
                                )}
                            </h3>
                            <p>
                                <T pt={milestone.text.pt} en={milestone.text.en} />
                            </p>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};
