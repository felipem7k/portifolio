import { T } from "../i18n/T";
import type { Bilingual } from "../i18n/types";
import styles from "./Projects.module.css";

interface CaseStudy {
    number: string;
    title: Bilingual;
    description: Bilingual;
    tags: string[];
    highlights: Bilingual[];
}

const CASES: CaseStudy[] = [
    {
        number: "01",
        title: {
            pt: "DK Development — a plataforma (2021–2026)",
            en: "DK Development — the platform (2021–2026)",
        },
        description: {
            pt: "Loja, painel de clientes, entrega automática, pagamentos e integração com Discord. Atendeu servidores de GTA RP no Brasil e na América Latina até 2026.",
            en: "Storefront, customer panel, automated delivery, payments and Discord integration. It served GTA RP servers across Brazil and Latin America until 2026.",
        },
        tags: ["PHP", "Laravel", "TypeScript", "Node.js", "MySQL", "Lua"],
        highlights: [
            {
                pt: "Painel do cliente com entrega e downloads automáticos",
                en: "Customer panel with automated delivery and downloads"
            },
            {
                pt: "Pagamentos integrados e licenciamento por produto",
                en: "Integrated payments and per-product licensing"
            },
            {
                pt: "VPS, banco de dados e deploy que eu mesmo administrava",
                en: "VPS, database and deploys I administered myself"
            },
        ],
    },
    {
        number: "02",
        title: {
            pt: "Sistema de licenças & autenticação",
            en: "Licensing & authentication system",
        },
        description: {
            pt: "Emitia, validava e revogava as licenças de todos os produtos da loja, com autenticação servidor-a-servidor.",
            en: "Issued, validated and revoked the licenses of every product in the store, with server-to-server authentication.",
        },
        tags: ["Node.js", "TypeScript", "MySQL", "REST API"],
        highlights: [
            {
                pt: "2.000+ licenças gerenciadas em produção",
                en: "2,000+ licenses managed in production"
            },
            {
                pt: "Validação em tempo real contra uso não autorizado",
                en: "Real-time validation against unauthorized use"
            },
            {
                pt: "Integrado ao painel e ao fluxo de compra",
                en: "Integrated with the panel and purchase flow"
            },
        ],
    },
];

export const Projects = () => {
    return (
        <section className={styles.projects} id="projetos">
            <span className="section-eyebrow">
                <T pt="Estudos de caso" en="Case studies" />
            </span>
            <h2 className="section-title">
                <T
                    pt={
                        <>
                            Dois sistemas que operei <em className="accent">em produção</em> de 2021 a 2026.
                        </>
                    }
                    en={
                        <>
                            Two systems I ran <em className="accent">in production</em> from 2021 to 2026.
                        </>
                    }
                />
            </h2>

            <div className={styles.list}>
                {CASES.map((item) => (
                    <article className={styles.card} key={item.number}>
                        <div>
                            <span className={styles.number}>{item.number}</span>
                            <h3 className={styles.title}>
                                <T pt={item.title.pt} en={item.title.en} />
                            </h3>
                            <p className={styles.description}>
                                <T pt={item.description.pt} en={item.description.en} />
                            </p>
                            <div className={`tag-list ${styles.tags}`}>
                                {item.tags.map((tag) => (
                                    <span className="tag" key={tag}>
                                        {tag}
                                    </span>
                                ))}
                            </div>
                        </div>
                        <ul className={styles.highlights}>
                            {item.highlights.map((highlight, index) => (
                                <li key={index}>
                                    <span className={styles.mark}>✳</span>
                                    <span>
                                        <T pt={highlight.pt} en={highlight.en} />
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </article>
                ))}
            </div>
        </section>
    );
};
