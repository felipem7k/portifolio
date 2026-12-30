import { useEffect, useRef, useState } from "react";
import { useLang } from "../i18n/LangContext";
import { T } from "../i18n/T";
import { playSound } from "../sound/sound";
import styles from "./Adapter.module.css";

interface Base {
    id: string;
    name: string;
    /* How far each of the five pins sticks out, from 0 to 1. The socket on the other side has the opposite shape. */
    pins: number[];
}

const BASES: Base[] = [
    {
        id: "esx",
        name: "ESX",
        pins: [1, 0.4, 0.7, 0.4, 1]
    },
    {
        id: "qbcore",
        name: "QBCore",
        pins: [0.3, 1, 0.3, 1, 0.3]
    },
    {
        id: "vrp",
        name: "vRP",
        pins: [0.2, 0.5, 1, 0.5, 0.2]
    },
    {
        id: "creative",
        name: "Creative",
        pins: [1, 0.8, 0.5, 0.3, 0.15]
    },
    {
        id: "none",
        name: "",
        pins: [0, 0, 0, 0, 0]
    }
];

const PIN_REACH = 46;
const PIN_TOP = 42;
const PIN_STEP = 25;
const UNPLUG_TIME = 260;

export const Adapter = () => {
    const { lang } = useLang();
    const [chosen, setChosen] = useState(BASES[0]);
    const [isPlugged, setIsPlugged] = useState(true);
    const timer = useRef(0);
    const none = lang === "pt" ? "Nenhuma" : "None";
    const baseName = chosen.name || (lang === "pt" ? "sem base" : "no framework");

    useEffect(() => () => window.clearTimeout(timer.current), []);

    const choose = (base: Base) => {
        window.clearTimeout(timer.current);
        setIsPlugged(false);
        setChosen(base);
        timer.current = window.setTimeout(() => {
            setIsPlugged(true);
            playSound("plug");
        }, UNPLUG_TIME * 2);
    };

    return (
        <div className={styles.adapter}>
            <svg viewBox="0 0 480 200" role="img" aria-label={lang === "pt" ? `O script encaixado no servidor: ${baseName}` : `The script plugged into the server: ${baseName}`}>
                <defs>
                    <linearGradient id="adapter-steel" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0" stopColor="#fbfcfc" />
                        <stop offset="0.5" stopColor="#b4bcbe" />
                        <stop offset="1" stopColor="#dfe3e5" />
                    </linearGradient>
                    <linearGradient id="adapter-dark" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor="#2c3331" />
                        <stop offset="1" stopColor="#0d1211" />
                    </linearGradient>
                </defs>
                <g className={`${styles.server} ${isPlugged ? "" : styles.isAway}`}>
                    <rect x="292" y="14" width="180" height="172" rx="16" fill="url(#adapter-dark)" />
                    {chosen.pins.map((pin, index) => (
                        <rect key={index} className={styles.hole} x="291" y={PIN_TOP + index * PIN_STEP - 1} width={PIN_REACH + 2} height="18" rx="4" style={{ scale: `${Math.max(0.03, pin)} 1` }} />
                    ))}
                    <text x="406" y="96">
                        {chosen.name || none}
                    </text>
                    <text x="406" y="118" className={styles.small}>
                        {lang === "pt" ? "servidor" : "server"}
                    </text>
                </g>
                {chosen.pins.map((pin, index) => (
                    <rect key={index} className={styles.pin} x="288" y={PIN_TOP + index * PIN_STEP} width={PIN_REACH} height="16" rx="3" style={{ scale: `${pin} 1` }} />
                ))}
                <rect x="138" y="26" width="154" height="148" rx="14" fill="url(#adapter-steel)" stroke="#ffffff" strokeOpacity="0.8" />
                <text x="215" y="105" className={styles.onSteel}>
                    dk_snippets
                </text>
                <rect x="8" y="14" width="132" height="172" rx="16" fill="#0b5a44" stroke="#1d7d61" />
                <text x="74" y="96">
                    {lang === "pt" ? "Script" : "Script"}
                </text>
                <text x="74" y="118" className={styles.small}>
                    {lang === "pt" ? "nunca muda" : "never changes"}
                </text>
            </svg>
            <fieldset className={styles.bases}>
                <legend>
                    <T pt="Troque a base do servidor" en="Switch the server's framework" />
                </legend>
                {BASES.map((base) => (
                    <label key={base.id} data-sound="own">
                        <input type="radio" name="framework" checked={base.id === chosen.id} onChange={() => choose(base)} />
                        <span>{base.name || none}</span>
                    </label>
                ))}
            </fieldset>
        </div>
    );
};
