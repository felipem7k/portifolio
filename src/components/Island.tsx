import { useEffect, useRef, useState } from "react";
import { useLang } from "../i18n/LangContext";
import { T } from "../i18n/T";
import { useTheme } from "../hooks/ThemeContext";
import { useActiveSection, type Section } from "../hooks/useActiveSection";
import { useScrolled } from "../hooks/useScrolled";
import styles from "./Island.module.css";

const JOIN_THRESHOLD = 24;

const SECTIONS: Section[] = [
    {
        id: "topo",
        context: {
            pt: "Início",
            en: "Home"
        }
    },
    {
        id: "trabalho",
        context: {
            pt: "Trabalho",
            en: "Work"
        }
    },
    {
        id: "projetos",
        context: {
            pt: "Projetos",
            en: "Projects"
        }
    },
    {
        id: "jornada",
        context: {
            pt: "Jornada",
            en: "Journey"
        }
    },
    {
        id: "sobre",
        context: {
            pt: "Sobre",
            en: "About"
        }
    },
    {
        id: "contato",
        context: {
            pt: "Contato",
            en: "Contact"
        }
    },
];

const NAV_LINKS = [
    {
        href: "#trabalho",
        label: {
            pt: "Trabalho",
            en: "Work"
        }
    },
    {
        href: "#projetos",
        label: {
            pt: "Projetos",
            en: "Projects"
        }
    },
    {
        href: "#jornada",
        label: {
            pt: "Jornada",
            en: "Journey"
        }
    },
    {
        href: "#sobre",
        label: {
            pt: "Sobre",
            en: "About"
        }
    },
    {
        href: "#contato",
        label: {
            pt: "Contato",
            en: "Contact"
        }
    },
];

export const Island = () => {
    const { lang, toggleLang } = useLang();
    const { theme, toggleTheme } = useTheme();
    const activeSection = useActiveSection(SECTIONS);
    const scrolled = useScrolled(JOIN_THRESHOLD);
    const [open, setOpen] = useState(false);
    const [pulsing, setPulsing] = useState(false);
    const islandRef = useRef<HTMLDivElement>(null);
    const previousSectionId = useRef(activeSection.id);
    const pulseTimeout = useRef<number | undefined>(undefined);

    useEffect(() => {
        if (previousSectionId.current === activeSection.id) {
            return;
        }
        previousSectionId.current = activeSection.id;

        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            return;
        }

        setPulsing(true);
        window.clearTimeout(pulseTimeout.current);
        pulseTimeout.current = window.setTimeout(() => setPulsing(false), 480);

        return () => window.clearTimeout(pulseTimeout.current);
    }, [activeSection.id]);

    useEffect(() => {
        const onClickOutside = (event: MouseEvent) => {
            if (islandRef.current && !islandRef.current.contains(event.target as Node)) {
                setOpen(false);
            }
        };
        const onEscape = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setOpen(false);
            }
        };

        document.addEventListener("click", onClickOutside);
        document.addEventListener("keydown", onEscape);
        return () => {
            document.removeEventListener("click", onClickOutside);
            document.removeEventListener("keydown", onEscape);
        };
    }, []);

    const islandClasses = [styles.island, scrolled ? "" : styles.docked, open ? styles.open : "", pulsing ? styles.pulse : ""]
        .filter(Boolean)
        .join(" ");

    return (
        <div className={islandClasses} ref={islandRef}>
            <button
                className={styles.brand}
                aria-label="Abrir menu"
                aria-expanded={open}
                onClick={(event) => {
                    event.stopPropagation();
                    setOpen((current) => !current);
                }}
            >
                <span className={styles.brandDot}></span>
                <span className={styles.wordmark}>
                    Felipe <em>Machado</em>
                </span>
                <span className={styles.caret} aria-hidden="true"></span>
            </button>

            <div className={styles.context}>
                <span className={styles.contextDot}></span>
                <span>{lang === "pt" ? activeSection.context.pt : activeSection.context.en}</span>
            </div>

            <nav className={styles.nav} aria-label="Navegação principal">
                {NAV_LINKS.map((link) => (
                    <a key={link.href} href={link.href} onClick={() => setOpen(false)}>
                        <T pt={link.label.pt} en={link.label.en} />
                    </a>
                ))}
                <button className={styles.langButton} aria-label="Mudar idioma / Switch language" onClick={toggleLang}>
                    {lang === "pt" ? "EN" : "PT"}
                </button>
                <button className={styles.themeButton} aria-label="Alternar tema" onClick={toggleTheme}>
                    {theme === "dark" ? "☀" : "☾"}
                </button>
            </nav>
        </div>
    );
};
