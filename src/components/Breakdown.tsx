import { useEffect, useRef, useState } from "react";
import { T } from "../i18n/T";
import type { Bilingual } from "../i18n/types";
import { LAYER_COUNT, machineState } from "../machine/machineState";
import { playSound } from "../sound/sound";
import styles from "./Breakdown.module.css";

interface Layer {
    name: Bilingual;
    text: Bilingual;
    stack?: string;
}

const LAYERS: Layer[] = [
    {
        name: {
            pt: "Loja",
            en: "Store"
        },
        text: {
            pt: "A parte que o cliente via: catálogo, carrinho e conta. Os scripts eram para servidores de GTA RP, e somaram mais de 2.000 licenças vendidas.",
            en: "The part customers saw: catalog, cart and account. The scripts were for GTA RP servers, and they added up to more than 2,000 licenses sold.",
        },
        stack: "PHP, Laravel, MySQL"
    },
    {
        name: {
            pt: "Pagamento",
            en: "Payments"
        },
        text: {
            pt: "Programei a integração do Pix com a API do Mercado Pago. Quando o pagamento era confirmado, o resto da máquina começava a andar sozinho.",
            en: "I coded the integration between Pix, Brazil's instant payment system, and the Mercado Pago API. Once a payment cleared, the rest of the machine started moving by itself.",
        },
        stack: "PHP, API do Mercado Pago"
    },
    {
        name: {
            pt: "Licenças",
            en: "Licenses"
        },
        text: {
            pt: "O miolo de tudo. Emitia, validava e revogava licenças em tempo real, com vínculo ao Discord do cliente. A autenticação, que decide se o script abre, tinha um serviço só dela para responder rápido.",
            en: "The heart of it. It issued, validated and revoked licenses in real time, linked to the customer's Discord. Authentication, which decides whether a script opens, had a service of its own so it could answer fast.",
        },
        stack: "Node.js, Bun, TypeScript, Laravel, MySQL"
    },
    {
        name: {
            pt: "Entrega",
            en: "Delivery"
        },
        text: {
            pt: "Pagou, recebeu. O produto aparecia no painel do cliente pronto para baixar, sem ninguém precisar enviar nada.",
            en: "Paid, delivered. The product showed up in the customer panel ready to download, with nobody sending anything by hand.",
        },
        stack: "PHP, MySQL"
    },
    {
        name: {
            pt: "Servidor",
            en: "Server"
        },
        text: {
            pt: "A base que ninguém vê. Servidor Linux, banco de dados, publicação e documentação: tudo isso também era comigo.",
            en: "The base nobody sees. Linux server, database, deployments and documentation: that was me too.",
        },
        stack: "Linux, MySQL, deploy"
    },
];

const OPENING_SHARE = 0.1;

export const Breakdown = () => {
    const sectionRef = useRef<HTMLElement>(null);
    const [active, setActive] = useState(0);

    useEffect(() => {
        const onScroll = () => {
            const section = sectionRef.current;
            if (!section) {
                return;
            }
            const { top, height } = section.getBoundingClientRect();
            const progress = -top / (height - window.innerHeight);
            const layerProgress = (progress - OPENING_SHARE) / (1 - OPENING_SHARE);
            const index = Math.min(LAYER_COUNT - 1, Math.max(0, Math.floor(layerProgress * LAYER_COUNT)));

            machineState.explode = Math.min(1, Math.max(0, (progress + 0.12) / (OPENING_SHARE + 0.12)));
            const focus = layerProgress >= 0 ? index : -1;
            if (focus !== machineState.focus) {
                machineState.focus = focus;
                playSound("tick");
            }
            setActive(index);
        };

        window.addEventListener("scroll", onScroll, {
            passive: true
        });
        onScroll();
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    const goTo = (index: number) => {
        const section = sectionRef.current;
        if (!section) {
            return;
        }
        const share = OPENING_SHARE + ((index + 0.5) / LAYER_COUNT) * (1 - OPENING_SHARE);
        window.scrollTo({
            top: section.offsetTop + share * (section.offsetHeight - window.innerHeight)
        });
    };

    return (
        <section className={styles.breakdown} id="por-dentro" ref={sectionRef}>
            <div className={styles.stage}>
                <div className={styles.slot} data-machine-slot="breakdown" />
                <div className={styles.copy}>
                    {LAYERS.map((layer, index) => (
                        <article key={index} className={`${styles.layer} ${index === active ? styles.isActive : ""}`}>
                            <h2>
                                <T {...layer.name} />
                            </h2>
                            <p className={styles.text}>
                                <T {...layer.text} />
                            </p>
                            <p className={styles.stack}>{layer.stack}</p>
                        </article>
                    ))}
                </div>
                <ol className={styles.index}>
                    {LAYERS.map((layer, index) => (
                        <li key={index}>
                            <button aria-current={index === active ? "step" : undefined} onClick={() => goTo(index)}>
                                <T {...layer.name} />
                            </button>
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    );
};
