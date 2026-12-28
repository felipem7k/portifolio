import { useLang } from "../i18n/LangContext";
import { T } from "../i18n/T";
import type { Bilingual } from "../i18n/types";
import styles from "./Header.module.css";

const LINKS: { href: string; label: Bilingual }[] = [
    {
        href: "#por-dentro",
        label: {
            pt: "Por dentro",
            en: "Inside"
        }
    },
    {
        href: "#testar",
        label: {
            pt: "Testar",
            en: "Try it"
        }
    },
    {
        href: "#ia",
        label: {
            pt: "IA",
            en: "AI"
        }
    },
    {
        href: "#trajetoria",
        label: {
            pt: "Trajetória",
            en: "Path"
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

export const Header = () => {
    const { lang } = useLang();

    return (
        <header className={styles.header}>
            <a className={styles.name} href="#topo">
                Felipe Machado
            </a>
            <nav className={styles.nav} aria-label={lang === "pt" ? "Navegação principal" : "Main navigation"}>
                {LINKS.map((link) => (
                    <a key={link.href} href={link.href}>
                        <T {...link.label} />
                    </a>
                ))}
            </nav>
        </header>
    );
};
