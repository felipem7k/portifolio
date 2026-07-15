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
                2021 → <T pt="hoje" en="today" />
            </>
        ),
        title: {
            pt: "Escala e operação",
            en: "Scale and operations"
        },
        text: {
            pt: "1.700+ licenças, loja própria, painel, pagamentos e infraestrutura em produção.",
            en: "1,700+ licenses, own storefront, panel, payments and infrastructure in production.",
        },
    },
    {
        label: <T pt="Agora" en="Now" />,
        title: {
            pt: "Base formal",
            en: "Formal grounding"
        },
        text: {
            pt: "Sistemas para Internet no IFSC, aprofundando arquitetura e boas práticas.",
            en: "Internet Systems at IFSC, going deeper on architecture and best practices.",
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
            pt: "Próximo passo: escalar o que aprendi construindo sozinho dentro de um time de verdade, com outras pessoas e outros desafios.",
            en: "Next step: scaling what I learned building alone inside a real team, with other people and other challenges.",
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
                                De um script a uma operação — e o <em className="accent accent-brand">próximo capítulo</em>.
                            </>
                        }
                        en={
                            <>
                                From one script to an operation — and the <em className="accent accent-brand">next chapter</em>.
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
