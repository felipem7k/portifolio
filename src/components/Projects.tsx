import { T } from "../i18n/T";
import type { Bilingual } from "../i18n/types";
import styles from "./Projects.module.css";

interface Project {
    name: string;
    text: Bilingual;
    details: Bilingual;
    href?: string;
}

const PROJECTS: Project[] = [
    {
        name: "dk_snippets",
        text: {
            pt: "Cada servidor de GTA RP é montado sobre uma base diferente, e o mesmo script precisava rodar em todas. Esta biblioteca descobre sozinha qual é a base e fala a língua dela.",
            en: "Every GTA RP server is built on a different framework, and the same script had to run on all of them. This library figures out which one it is and speaks its language.",
        },
        details: {
            pt: "Código aberto, em Lua. Funciona com ESX, QBCore, vRP, Creative ou sem nenhuma base.",
            en: "Open source, written in Lua. Works with ESX, QBCore, vRP, Creative or no framework at all.",
        },
        href: "https://github.com/dk-scripts/dk_snippets"
    },
    {
        name: "dk_animations",
        text: {
            pt: "O script mais vendido da DK, com mais de 250 licenças. Dois jogadores fazem a mesma animação juntos, no mesmo instante, cada um no seu computador.",
            en: "DK's best-selling script, with more than 250 licenses. Two players perform the same animation together, at the same moment, each on their own computer.",
        },
        details: {
            pt: "Produto comercial, em Lua com interface própria.",
            en: "Commercial product, written in Lua with its own interface.",
        }
    },
];

export const Projects = () => {
    return (
        <section className={styles.projects} id="projetos">
            <h2>
                <T pt="O que saía da máquina." en="What came out of the machine." />
            </h2>
            <p className={styles.lead}>
                <T
                    pt="Mais de 14 produtos, a maior parte escrita por mim. Estes dois contam bem como eu penso."
                    en="More than 14 products, most of them written by me. These two show how I think."
                />
            </p>
            <div className={styles.list}>
                {PROJECTS.map((project) => (
                    <article key={project.name}>
                        <h3>{project.name}</h3>
                        <p>
                            <T {...project.text} />
                        </p>
                        <p className={styles.details}>
                            <T {...project.details} />
                        </p>
                        {project.href && (
                            <a href={project.href} target="_blank" rel="noopener">
                                <T pt="Ver o código no GitHub" en="See the code on GitHub" />
                            </a>
                        )}
                    </article>
                ))}
            </div>
        </section>
    );
};
