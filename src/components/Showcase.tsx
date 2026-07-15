import { useRef } from "react";
import { T } from "../i18n/T";
import { useVeilOpacity } from "../hooks/useVeilOpacity";
import type { Bilingual } from "../i18n/types";
import styles from "./Showcase.module.css";

interface ShowcaseItem {
    url: string;
    href: string;
    label: Bilingual;
    image: string;
    alt: string;
    top: number;
}

const ITEMS: ShowcaseItem[] = [
    {
        url: "dkscripts.com.br",
        href: "https://dkscripts.com.br",
        label: {
            pt: "Landing page da DK Development",
            en: "DK Development landing page"
        },
        image: "/assets/showcase-landing.webp",
        alt: "Print da landing DK Development",
        top: 88,
    },
    {
        url: "shop.dkscripts.com.br",
        href: "https://shop.dkscripts.com.br",
        label: {
            pt: "Loja da DK Development",
            en: "DK Development store"
        },
        image: "/assets/showcase-loja.webp",
        alt: "Print da loja da DK Development",
        top: 114,
    },
    {
        url: "panel.dkscripts.com.br",
        href: "https://panel.dkscripts.com.br",
        label: {
            pt: "Painel do cliente",
            en: "Customer panel"
        },
        image: "/assets/showcase-panel.webp",
        alt: "Print da documentação",
        top: 140,
    },
    {
        url: "dk_animations_ext · in-game UI",
        href: "https://shop.dkscripts.com.br/produto/dk_animations_ext",
        label: {
            pt: "Script de animações para GTA RP",
            en: "GTA RP animations script"
        },
        image: "/assets/showcase-script-animations_ext.webp",
        alt: "Print do DK Animations Ext",
        top: 166,
    },
];

export const Showcase = () => {
    const firstCardRef = useRef<HTMLElement>(null);
    const veilOpacity = useVeilOpacity(firstCardRef);

    return (
        <>
            <section className={styles.showcase} id="trabalho">
                {ITEMS.map((item, index) => (
                    <figure
                        key={item.url}
                        ref={index === 0 ? firstCardRef : undefined}
                        className={styles.card}
                        style={{ top: `${item.top}px` }}
                    >
                        <a className={styles.cardLink} href={item.href} target="_blank" rel="noopener">
                            <div className={styles.chrome}>
                                <span className={styles.dot}></span>
                                <span className={styles.dot}></span>
                                <span className={styles.dot}></span>
                                <span className={styles.url}>{item.url}</span>
                                <span className={styles.tag}>
                                    {String(index + 1).padStart(2, "0")} / 04 · <T pt={item.label.pt} en={item.label.en} />
                                </span>
                            </div>
                            <div className={styles.screen}>
                                <img src={item.image} alt={item.alt} loading="lazy" />
                            </div>
                        </a>
                    </figure>
                ))}
            </section>

            <div className={styles.veil} style={{ opacity: veilOpacity, visibility: veilOpacity > 0.01 ? "visible" : "hidden" }} aria-hidden="true">
                <span className={styles.veilCue}>
                    <span>
                        <T pt="( role para baixo )" en="( scroll down )" />
                    </span>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M6 9l6 6 6-6"></path>
                    </svg>
                </span>
            </div>
        </>
    );
};
