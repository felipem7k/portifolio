import { T } from "../i18n/T";
import type { Bilingual } from "../i18n/types";
import styles from "./Journey.module.css";

const MILESTONES: { when: Bilingual; text: Bilingual }[] = [
    {
        when: {
            pt: "2021",
            en: "2021"
        },
        text: {
            pt: "Entro na DK Development e escrevo os primeiros scripts para servidores de GTA RP.",
            en: "I join DK Development and write the first scripts for GTA RP servers.",
        }
    },
    {
        when: {
            pt: "2021 a 2026",
            en: "2021 to 2026"
        },
        text: {
            pt: "Desenvolvedor backend na DK. Aprendo cada parte da máquina porque cada parte dependia de mim, do banco de dados ao suporte.",
            en: "Backend developer at DK. I learn every part of the machine because every part depended on me, from the database to support.",
        }
    },
    {
        when: {
            pt: "Hoje",
            en: "Today"
        },
        text: {
            pt: "Curso Sistemas para Internet no IFSC, com formatura prevista para 2027.",
            en: "I'm studying Internet Systems at IFSC, expecting to graduate in 2027.",
        }
    },
];

export const Journey = () => {
    return (
        <section className={styles.journey} id="trajetoria">
            <h2>
                <T pt="Cinco anos na mesma bancada." en="Five years at the same bench." />
            </h2>
            <dl className={styles.list}>
                {MILESTONES.map((milestone, index) => (
                    <div key={index}>
                        <dt>
                            <T {...milestone.when} />
                        </dt>
                        <dd>
                            <T {...milestone.text} />
                        </dd>
                    </div>
                ))}
            </dl>
        </section>
    );
};
