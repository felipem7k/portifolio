import { useEffect, useRef, useState } from "react";
import { T } from "../i18n/T";
import type { Bilingual } from "../i18n/types";
import { playSound } from "../sound/sound";
import plate from "../styles/plate.module.css";
import styles from "./Journey.module.css";

interface Milestone {
    when: Bilingual;
    text: Bilingual;
    /* In years, on the ruler below. */
    from: number;
    to: number;
}

const FIRST_YEAR = 2021;
const LAST_YEAR = 2028;
const YEARS = Array.from(
    {
        length: LAST_YEAR - FIRST_YEAR
    },
    (_, index) => FIRST_YEAR + index,
);

const MILESTONES: Milestone[] = [
    {
        when: {
            pt: "2021",
            en: "2021"
        },
        text: {
            pt: "Entro na DK Development e escrevo os primeiros scripts para servidores de GTA RP.",
            en: "I join DK Development and write the first scripts for GTA RP servers.",
        },
        from: 2021,
        to: 2022
    },
    {
        when: {
            pt: "2021 a 2026",
            en: "2021 to 2026"
        },
        text: {
            pt: "Desenvolvedor backend na DK. Aprendo cada parte da máquina porque cada parte dependia de mim, do banco de dados ao suporte.",
            en: "Backend developer at DK. I learn every part of the machine because every part depended on me, from the database to support.",
        },
        from: 2021,
        to: 2027
    },
    {
        when: {
            pt: "Hoje",
            en: "Today"
        },
        text: {
            pt: "Curso Sistemas para Internet no IFSC, com formatura prevista para 2027.",
            en: "I'm studying Internet Systems at IFSC, expecting to graduate in 2027.",
        },
        from: 2026,
        to: 2028
    },
];

const share = (year: number): number => (year - FIRST_YEAR) / (LAST_YEAR - FIRST_YEAR);

export const Journey = () => {
    const listRef = useRef<HTMLOListElement>(null);
    const [active, setActive] = useState(0);
    const seen = useRef(0);
    const { from, to } = MILESTONES[active];

    useEffect(() => {
        const onScroll = () => {
            const list = listRef.current;
            if (!list) {
                return;
            }
            const { top, height } = list.getBoundingClientRect();
            const progress = (window.innerHeight * 0.92 - top) / (window.innerHeight * 0.55 + height * 0.3);
            const index = Math.min(MILESTONES.length - 1, Math.max(0, Math.floor(progress * MILESTONES.length)));
            if (index === seen.current) {
                return;
            }
            seen.current = index;
            setActive(index);
            playSound("tick");
        };
        window.addEventListener("scroll", onScroll, {
            passive: true
        });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    return (
        <section className={`${plate.plate} ${plate.titanium} ${styles.journey}`} id="trajetoria">
            <h2>
                <T pt="Cinco anos na mesma bancada." en="Five years at the same bench." />
            </h2>
            <div className={styles.ruler} aria-hidden="true">
                <div
                    className={styles.measured}
                    style={{
                        left: `${share(from) * 100}%`,
                        right: `${(1 - share(to)) * 100}%`
                    }}
                />
                {YEARS.map((year) => (
                    <span key={year} className={`${styles.year} ${year >= from && year < to ? styles.isMeasured : ""}`}>
                        {year}
                    </span>
                ))}
            </div>
            <ol ref={listRef} className={styles.list}>
                {MILESTONES.map((milestone, index) => (
                    <li key={index} className={index === active ? styles.isActive : ""} onPointerEnter={() => setActive(index)}>
                        <h3>
                            <T {...milestone.when} />
                        </h3>
                        <p>
                            <T {...milestone.text} />
                        </p>
                    </li>
                ))}
            </ol>
        </section>
    );
};
