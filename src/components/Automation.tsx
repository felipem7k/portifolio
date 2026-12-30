import { useEffect, type ReactNode } from "react";
import { useSequence } from "../hooks/useSequence";
import { T } from "../i18n/T";
import type { Bilingual } from "../i18n/types";
import { playSound } from "../sound/sound";
import plate from "../styles/plate.module.css";
import styles from "./Automation.module.css";

interface Station {
    action: Bilingual;
    result: Bilingual;
    tool: ReactNode;
}

/* The end of each tool: a comb that straightens, an engraving tip, a film gate, a seal and an open gripper. */
const STATIONS: Station[] = [
    {
        action: {
            pt: "Padroniza o código",
            en: "Standardizes the code"
        },
        result: {
            pt: "Pastas, nomes e configuração no padrão da DK",
            en: "Folders, names and settings follow the DK standard"
        },
        tool: <path d="M10 0h60v14H10zM12 14h8v18h-8zM24 14h8v18h-8zM36 14h8v18h-8zM48 14h8v18h-8zM60 14h8v18h-8z" />
    },
    {
        action: {
            pt: "Escreve a descrição",
            en: "Writes the description"
        },
        result: {
            pt: "“Corridas de rua com ranking e apostas.”",
            en: "“Street races with rankings and bets.”"
        },
        tool: <path d="M24 0h32v12l-10 8-6 14-6-14-10-8z" />
    },
    {
        action: {
            pt: "Cria o roteiro do vídeo",
            en: "Drafts the video script"
        },
        result: {
            pt: "“Cena 1: dois carros parados no sinal.”",
            en: "“Scene 1: two cars waiting at the light.”"
        },
        tool: <path fillRule="evenodd" d="M12 0h56v32H12zM17 5v6h7V5zm0 16v6h7v-6zM56 5v6h7V5zm0 16v6h7v-6zM29 7v18h22V7z" />
    },
    {
        action: {
            pt: "Faz o commit",
            en: "Commits"
        },
        result: {
            pt: "feat: add race ranking",
            en: "feat: add race ranking"
        },
        tool: <path d="M30 0h20v18h12v14H18V18h12z" />
    },
    {
        action: {
            pt: "Publica a atualização",
            en: "Ships the update"
        },
        result: {
            pt: "Versão nova disponível para os clientes",
            en: "New version available to customers"
        },
        tool: <path d="M26 0h28v8h14v24h-8V16H20v16h-8V8h14z" />
    },
];

const STATION_DURATION = 1250;
/* The moment the tool touches the script, matching the press animation. */
const PRESS_DELAY = 790;

const Cartridge = ({ stamps }: { stamps: number }) => {
    const layer = (needed: number) => `${styles.mark} ${stamps >= needed ? styles.isStamped : ""}`;

    return (
        <svg className={styles.cartridge} viewBox="0 0 150 104" aria-hidden="true">
            <defs>
                <linearGradient id="cartridge-steel" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#f4f6f6" />
                    <stop offset="0.5" stopColor="#aeb6b8" />
                    <stop offset="1" stopColor="#d8dddf" />
                </linearGradient>
                <linearGradient id="cartridge-green" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#1d7d61" />
                    <stop offset="0.55" stopColor="#0b5a44" />
                    <stop offset="1" stopColor="#07382b" />
                </linearGradient>
            </defs>
            <g className={`${styles.pins} ${stamps >= 1 ? styles.isAligned : ""}`}>
                {[0, 1, 2, 3, 4, 5, 6].map((pin) => (
                    <rect key={pin} x={28 + pin * 14} y="86" width="8" height="16" rx="1.5" />
                ))}
            </g>
            <rect x="1" y="1" width="148" height="90" rx="13" fill="url(#cartridge-steel)" />
            <rect className={layer(5)} x="1" y="1" width="148" height="90" rx="13" fill="url(#cartridge-green)" />
            <rect x="2" y="2" width="146" height="88" rx="12" fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="1.5" />
            <g className={`${layer(2)} ${stamps >= 5 ? styles.isOnGreen : ""}`}>
                <text x="16" y="34">
                    dk_races
                </text>
                <path d="M16 46h62M16 55h44" />
            </g>
            <g className={layer(3)}>
                <rect x="16" y="66" width="70" height="14" rx="3" fill="#14191a" />
                <path d="M23 70v6M33 70v6M43 70v6M53 70v6M63 70v6M73 70v6" className={styles.film} />
            </g>
            <g className={layer(4)}>
                <circle cx="118" cy="54" r="18" fill="#dcae5c" stroke="#8a6427" strokeWidth="1.5" />
                <path d="M110 54.5l6 6 11-12" className={styles.check} />
            </g>
        </svg>
    );
};

export const Automation = () => {
    const { ref, step, isFinished, replay } = useSequence<HTMLDivElement>(STATIONS.length + 1, STATION_DURATION);
    const position = Math.min(step, STATIONS.length);
    const stamps = Math.max(0, step - 1);

    useEffect(() => {
        if (step === 0 || step > STATIONS.length) {
            return;
        }
        const timer = window.setTimeout(() => playSound("stamp"), PRESS_DELAY);
        return () => window.clearTimeout(timer);
    }, [step]);

    return (
        <section className={`${plate.plate} ${plate.titanium} ${styles.automation}`} id="ia">
            <div className={styles.intro}>
                <h2>
                    <T pt="Depois, ensinei a IA a cuidar da oficina." en="Then I taught AI to run the workshop." />
                </h2>
                <p>
                    <T
                        pt="Cada script novo trazia uma fila de tarefas repetidas. Criei o dk‑development, um plugin para o Claude Code que assumia a fila inteira. Eu terminava o script, ele cuidava do resto e eu conferia."
                        en="Every new script came with a queue of repetitive chores. I built dk‑development, a Claude Code plugin that took over the whole queue. I finished the script, it handled the rest, and I reviewed."
                    />
                </p>
            </div>
            <div
                ref={ref}
                className={styles.line}
                style={
                    {
                        "--position": position
                    } as React.CSSProperties
                }
            >
                <div className={styles.belt} aria-hidden="true" />
                <div className={styles.carrier}>
                    <Cartridge stamps={stamps} />
                </div>
                <ol className={styles.stations}>
                    {STATIONS.map((station, index) => (
                        <li key={index} className={stamps > index ? styles.isDone : ""}>
                            <svg className={`${styles.tool} ${position === index + 1 ? styles.isPressing : ""}`} viewBox="0 0 80 92" aria-hidden="true">
                                <path d="M34 0h12v58H34z" className={styles.piston} />
                                <g transform="translate(0 56)">{station.tool}</g>
                            </svg>
                            <h3>
                                <T {...station.action} />
                            </h3>
                            <p>
                                <T {...station.result} />
                            </p>
                        </li>
                    ))}
                </ol>
            </div>
            <div className={styles.after}>
                <button className={styles.run} disabled={!isFinished} onClick={replay}>
                    <T pt="Passar outro script" en="Send another script" />
                </button>
                <p className={styles.note}>
                    <T pt="Demonstração com um script de exemplo." en="Demonstration with a sample script." />
                </p>
                <p className={styles.others}>
                    <T
                        pt="Também uso IA para criar vídeos para redes sociais e para levar os movimentos de um vídeo até o Blender."
                        en="I also use AI to create social media videos and to carry movement from a video into Blender."
                    />
                </p>
            </div>
        </section>
    );
};
