import { useEffect, useRef, useState } from "react";
import { T } from "../i18n/T";
import { useVisitorLicense } from "../license/visitorLicense";
import { CONTACT_EMAIL, gmailComposeUrl } from "../lib/email";
import { playSound } from "../sound/sound";
import styles from "./Contact.module.css";

const PROFILES = [
    {
        label: "GitHub",
        href: "https://github.com/felipem7k"
    },
    {
        label: "LinkedIn",
        href: "https://www.linkedin.com/in/felipe-machado-da-silveira-380306182/"
    },
];

const keyholePath = (centerX: number, centerY: number, scale: number): string => {
    const point = (x: number, y: number): string => `${(centerX + x * scale).toFixed(1)} ${(centerY + y * scale).toFixed(1)}`;
    const radius = (0.75 * scale).toFixed(1);
    return `M${point(-0.42, 0.171)}A${radius} ${radius} 0 1 1 ${point(0.42, 0.171)}L${point(0.72, 1.3)}L${point(-0.72, 1.3)}Z`;
};

/* The visitor walks through the keyhole: it grows with the scroll until the door is behind them. */
const useKeyhole = () => {
    const gateRef = useRef<HTMLElement>(null);
    const roomRef = useRef<HTMLDivElement>(null);
    const rimRef = useRef<SVGPathElement>(null);

    useEffect(() => {
        const gate = gateRef.current;
        const room = roomRef.current;
        const rim = rimRef.current;
        if (!gate || !room || !rim) {
            return;
        }
        let wasOpen = false;

        const update = () => {
            const { width, height } = room.getBoundingClientRect();
            const distance = gate.offsetHeight - height;
            const progress = distance < 1 ? 1 : Math.min(1, Math.max(0, -gate.getBoundingClientRect().top / distance));
            const opening = Math.min(1, progress / 0.8);
            const isOpen = opening === 1;
            const closed = Math.min(width, height) * 0.17;
            const scale = closed * ((Math.hypot(width, height) * 1.35) / closed) ** opening;
            const path = keyholePath(width / 2, height / 2, scale);
            room.style.clipPath = isOpen ? "none" : `path("${path}")`;
            room.style.setProperty("--arrival", String(Math.min(1, Math.max(0, (opening - 0.55) / 0.35))));
            rim.setAttribute("d", isOpen ? "" : path);
            rim.style.strokeWidth = `${Math.min(30, Math.max(7, scale * 0.09))}px`;
            if (isOpen && !wasOpen) {
                playSound("open");
            }
            wasOpen = isOpen;
        };

        update();
        const sizes = new ResizeObserver(update);
        sizes.observe(gate);
        sizes.observe(room);
        window.addEventListener("scroll", update, {
            passive: true
        });
        return () => {
            sizes.disconnect();
            window.removeEventListener("scroll", update);
        };
    }, []);

    return {
        gateRef,
        roomRef,
        rimRef
    };
};

export const Contact = () => {
    const { gateRef, roomRef, rimRef } = useKeyhole();
    const visitorLicense = useVisitorLicense();
    const [isCopied, setIsCopied] = useState(false);

    const copyEmail = async () => {
        try {
            await navigator.clipboard.writeText(CONTACT_EMAIL);
            setIsCopied(true);
            window.setTimeout(() => setIsCopied(false), 2000);
        } catch {
            setIsCopied(false);
        }
    };

    return (
        <footer ref={gateRef} className={styles.gate}>
            <span id="contato" className={styles.anchor} />
            <div className={styles.stage}>
                <div className={styles.door} aria-hidden="true">
                    <span>Felipe Machado</span>
                </div>
                <div ref={roomRef} className={styles.room}>
                    <div className={styles.contact}>
                        {visitorLicense && (
                            <p className={styles.pass}>
                                <T pt="Entrada liberada com a licença" en="Entry allowed with license" /> <strong>{visitorLicense}</strong>
                            </p>
                        )}
                        <h2>
                            <T pt="A próxima eu quero construir com um time." en="I want to build the next one with a team." />
                        </h2>
                        <p className={styles.text}>
                            <T
                                pt="Procuro vaga de desenvolvimento backend ou de IA aplicada. Moro em Imbituba, SC, e topo remoto, híbrido, presencial ou mudança."
                                en="I'm looking for a role in backend development or applied AI. I live in Imbituba, Brazil, and I'm open to remote, hybrid, on-site or relocation."
                            />
                        </p>
                        <div className={styles.email}>
                            <a href={gmailComposeUrl(CONTACT_EMAIL)} target="_blank" rel="noopener">
                                {CONTACT_EMAIL}
                            </a>
                            <button onClick={() => void copyEmail()}>{isCopied ? <T pt="Copiado" en="Copied" /> : <T pt="Copiar" en="Copy" />}</button>
                        </div>
                        <div className={styles.profiles}>
                            {PROFILES.map((profile) => (
                                <a key={profile.href} href={profile.href} target="_blank" rel="noopener">
                                    {profile.label}
                                </a>
                            ))}
                            <span className={styles.credit}>
                                <T pt="Site feito com IA. A direção e as escolhas são minhas." en="Site made with AI. The direction and the choices are mine." />
                            </span>
                        </div>
                    </div>
                </div>
                <svg className={styles.rim} aria-hidden="true">
                    <defs>
                        <linearGradient id="keyhole-rim" x1="0" y1="0" x2="1" y2="1">
                            <stop offset="0" stopColor="#ffe3a6" />
                            <stop offset="0.45" stopColor="#a87a33" />
                            <stop offset="0.7" stopColor="#e9c37b" />
                            <stop offset="1" stopColor="#6c4d1a" />
                        </linearGradient>
                    </defs>
                    <path ref={rimRef} fill="none" stroke="url(#keyhole-rim)" />
                </svg>
            </div>
        </footer>
    );
};
