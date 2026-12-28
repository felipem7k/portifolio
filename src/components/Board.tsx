import { useId } from "react";
import { useLang } from "../i18n/LangContext";
import styles from "./Board.module.css";

export interface Chip {
    id: string;
    name: { pt: string; en: string };
    detail: string;
    x: number;
    y: number;
    width: number;
    height: number;
    kind?: "metal" | "mint";
}

export interface Trace {
    id: string;
    path: string;
    isFast?: boolean;
}

interface BoardProps {
    label: { pt: string; en: string };
    chips: Chip[];
    traces: Trace[];
    lit: string[];
    firing: string[];
    step: number;
}

const WIDTH = 480;
const HEIGHT = 392;
const PIN_SPACING = 13;
const SCREWS: [number, number][] = [[16, 16], [WIDTH - 16, 16], [16, HEIGHT - 16], [WIDTH - 16, HEIGHT - 16]];

/* Unused copper around the edges, the way real boards look; it carries no meaning, so it stays barely visible. */
const DECORATION = "M40 14H200l10 10H300 M330 14h90l12 12v60 M14 60v90l8 8v70 M466 120v80l-8 8v90 M60 378H180l10-10h80 M300 378h110l10-10v-30";

const Pins = ({ chip }: { chip: Chip }) => {
    const count = Math.floor((chip.height - 14) / PIN_SPACING);
    const top = chip.y + (chip.height - (count - 1) * PIN_SPACING) / 2 - 2.5;
    return Array.from(
        {
            length: count
        },
        (_, index) => (
            <g key={index} className={styles.pin}>
                <rect x={chip.x - 5} y={top + index * PIN_SPACING} width="7" height="5" rx="1" />
                <rect x={chip.x + chip.width - 2} y={top + index * PIN_SPACING} width="7" height="5" rx="1" />
            </g>
        ),
    );
};

export const Board = ({ label, chips, traces, lit, firing, step }: BoardProps) => {
    const { lang } = useLang();
    const id = useId();

    return (
        <svg className={styles.board} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={label[lang]}>
            <defs>
                <linearGradient id={`${id}mask`} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#0d4a38" />
                    <stop offset="0.55" stopColor="#073427" />
                    <stop offset="1" stopColor="#04251b" />
                </linearGradient>
                <linearGradient id={`${id}resin`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#2c3130" />
                    <stop offset="0.12" stopColor="#1b1f1e" />
                    <stop offset="1" stopColor="#101312" />
                </linearGradient>
                <linearGradient id={`${id}metal`} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#f0f2f1" />
                    <stop offset="0.4" stopColor="#b9bfbd" />
                    <stop offset="0.6" stopColor="#d9dddb" />
                    <stop offset="1" stopColor="#949c99" />
                </linearGradient>
                <linearGradient id={`${id}mint`} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0" stopColor="#b9ffe0" />
                    <stop offset="1" stopColor="#58cf9e" />
                </linearGradient>
                <radialGradient id={`${id}brass`} cx="0.35" cy="0.3">
                    <stop offset="0" stopColor="#ffe3a6" />
                    <stop offset="1" stopColor="#8a6427" />
                </radialGradient>
                <filter id={`${id}glow`} x="-50%" y="-50%" width="200%" height="200%" filterUnits="userSpaceOnUse">
                    <feGaussianBlur stdDeviation="4" />
                </filter>
                <filter id={`${id}drop`} x="-20%" y="-20%" width="140%" height="160%">
                    <feDropShadow dx="0" dy="5" stdDeviation="5" floodColor="#00110b" floodOpacity="0.75" />
                </filter>
            </defs>

            <rect width={WIDTH} height={HEIGHT} rx="24" fill={`url(#${id}mask)`} />
            <rect x="0.75" y="0.75" width={WIDTH - 1.5} height={HEIGHT - 1.5} rx="23.25" className={styles.edge} />
            <path d={DECORATION} className={styles.decoration} />
            {SCREWS.map(([x, y]) => (
                <g key={`${x}-${y}`}>
                    <circle cx={x} cy={y} r="6.5" fill={`url(#${id}brass)`} />
                    <circle cx={x} cy={y} r="2.8" fill="#04150f" />
                </g>
            ))}

            {traces.map((trace) => (
                <g key={trace.id}>
                    <path d={trace.path} className={styles.trace} />
                    <path d={trace.path} pathLength="100" className={`${styles.charged} ${lit.includes(trace.id) ? styles.isCharged : ""}`} />
                    {firing.includes(trace.id) && (
                        <g key={step} className={trace.isFast ? styles.fast : ""}>
                            <path d={trace.path} pathLength="100" className={styles.pulse} filter={`url(#${id}glow)`} />
                            <path d={trace.path} pathLength="100" className={styles.pulse} />
                        </g>
                    )}
                </g>
            ))}

            {chips.map((chip) => {
                const isLit = lit.includes(chip.id);
                const middle = chip.x + chip.width / 2;
                const base = chip.y + chip.height / 2;
                return (
                    <g key={chip.id} className={`${styles.chip} ${chip.kind ? styles.isLight : ""} ${isLit ? styles.isLit : ""}`}>
                        <Pins chip={chip} />
                        <rect x={chip.x} y={chip.y} width={chip.width} height={chip.height} rx="9" fill={`url(#${id}${chip.kind ?? "resin"})`} filter={`url(#${id}drop)`} />
                        <rect x={chip.x + 0.75} y={chip.y + 0.75} width={chip.width - 1.5} height={chip.height - 1.5} rx="8.25" className={styles.rim} />
                        <circle cx={chip.x + 10} cy={chip.y + 10} r="2.6" className={styles.led} />
                        <text x={middle} y={chip.detail ? base - 1 : base + 6} className={styles.name}>
                            {chip.name[lang]}
                        </text>
                        <text x={middle} y={base + 18} className={styles.detail}>
                            {chip.detail}
                        </text>
                    </g>
                );
            })}
        </svg>
    );
};
