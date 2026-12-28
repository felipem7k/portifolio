import { useEffect, useState } from "react";
import { useLang } from "../i18n/LangContext";
import type { Lang } from "../i18n/types";
import styles from "./LangSwitch.module.css";

const OPTIONS: { lang: Lang; short: string; name: string }[] = [
    {
        lang: "pt",
        short: "PT",
        name: "Português"
    },
    {
        lang: "en",
        short: "EN",
        name: "English"
    },
];

export const LangSwitch = () => {
    const { lang, chooseLang } = useLang();
    const [isHidden, setIsHidden] = useState(false);

    useEffect(() => {
        let previous = window.scrollY;
        const onScroll = () => {
            const isGoingDown = window.scrollY > previous;
            previous = window.scrollY;
            setIsHidden(isGoingDown && window.scrollY > window.innerHeight * 0.5);
        };
        window.addEventListener("scroll", onScroll, {
            passive: true
        });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    return (
        <div className={`${styles.switch} ${isHidden ? styles.isHidden : ""}`} role="group" aria-label="Idioma / Language">
            <svg className={styles.globe} viewBox="0 0 20 20" aria-hidden="true">
                <circle cx="10" cy="10" r="7.5" />
                <path d="M2.5 10h15M10 2.5c2.4 2.1 3.4 4.6 3.4 7.5s-1 5.4-3.4 7.5c-2.4-2.1-3.4-4.6-3.4-7.5s1-5.4 3.4-7.5z" />
            </svg>
            {OPTIONS.map((option) => (
                <button key={option.lang} lang={option.lang} aria-label={option.name} title={option.name} aria-pressed={option.lang === lang} onClick={() => chooseLang(option.lang)}>
                    {option.short}
                </button>
            ))}
        </div>
    );
};
