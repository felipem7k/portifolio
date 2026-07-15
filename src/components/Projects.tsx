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
            pt: "DK Development — a plataforma",
            en: "DK Development — the platform",
        },
        description: {
            pt: "Loja, painel de clientes, entrega automática, pagamentos e integração com Discord — a infraestrutura completa de um negócio digital servindo servidores de GTA RP no Brasil e na América Latina.",
            en: "Storefront, customer panel, automated delivery, payments and Discord integration — the full infrastructure of a digital business serving GTA RP servers across Brazil and Latin America.",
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
                pt: "VPS, banco de dados e deploy operados em produção desde 2021",
                en: "VPS, database and deploys operated in production since 2021"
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
            pt: "O núcleo que protege todos os produtos da loja: emissão, validação e revogação de licenças em tempo real, com autenticação servidor-a-servidor.",
            en: "The core protecting every product in the store: issuing, validating and revoking licenses in real time, with server-to-server authentication.",
        },
        tags: ["Node.js", "TypeScript", "MySQL", "REST API"],
        highlights: [
            {
                pt: "1.700+ licenças gerenciadas em produção",
                en: "1,700+ licenses managed in production"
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
                            Um negócio real, operado <em className="accent">em produção</em> desde 2021.
                        </>
                    }
                    en={
                        <>
                            A real business, running <em className="accent">in production</em> since 2021.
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
