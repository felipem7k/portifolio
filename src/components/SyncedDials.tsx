import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { useLang } from "../i18n/LangContext";
import { T } from "../i18n/T";
import { playSound } from "../sound/sound";
import styles from "./SyncedDials.module.css";

const DETENT = 15;
const FULL_TURN = 360;
const NOTCHES = Array.from(
    {
        length: 48
    },
    (_, index) => index * 7.5,
);

const angleFromCenter = (event: PointerEvent<HTMLElement>): number => {
    const rect = event.currentTarget.getBoundingClientRect();
    return (Math.atan2(event.clientY - rect.top - rect.height / 2, event.clientX - rect.left - rect.width / 2) * 180) / Math.PI;
};

/* Turning one dial turns the other at the same instant, the way the script keeps two players together. */
export const SyncedDials = () => {
    const { lang } = useLang();
    const [angle, setAngle] = useState(-40);
    const grip = useRef<number | null>(null);
    const lastDetent = useRef(Math.round(-40 / DETENT));

    const turnTo = (next: number) => {
        setAngle(next);
        const detent = Math.round(next / DETENT);
        if (detent !== lastDetent.current) {
            lastDetent.current = detent;
            playSound("tick");
        }
    };

    const onPointerDown = (event: PointerEvent<HTMLElement>) => {
        event.currentTarget.setPointerCapture(event.pointerId);
        grip.current = angleFromCenter(event);
    };

    const onPointerMove = (event: PointerEvent<HTMLElement>) => {
        if (grip.current === null) {
            return;
        }
        const hand = angleFromCenter(event);
        /* Crossing from 180 to -180 degrees is a small step, not a full turn back. */
        const moved = ((((hand - grip.current + 180) % FULL_TURN) + FULL_TURN) % FULL_TURN) - 180;
        grip.current = hand;
        turnTo(angle + moved);
    };

    const release = () => {
        grip.current = null;
    };

    const onKeyDown = (event: KeyboardEvent) => {
        const direction = {
            ArrowRight: 1,
            ArrowUp: 1,
            ArrowLeft: -1,
            ArrowDown: -1
        }[event.key];
        if (!direction) {
            return;
        }
        event.preventDefault();
        turnTo(angle + direction * DETENT);
    };

    const shown = Math.round(((angle % FULL_TURN) + FULL_TURN) % FULL_TURN);

    return (
        <div>
            <div className={styles.dials}>
                {[1, 2].map((player) => (
                    <div key={player} className={styles.player}>
                        <div
                            className={styles.dial}
                            role="slider"
                            tabIndex={0}
                            aria-label={lang === "pt" ? `Jogador ${player}` : `Player ${player}`}
                            aria-valuemin={0}
                            aria-valuemax={359}
                            aria-valuenow={shown}
                            onPointerDown={onPointerDown}
                            onPointerMove={onPointerMove}
                            onPointerUp={release}
                            onPointerCancel={release}
                            onKeyDown={onKeyDown}
                        >
                            <svg className={styles.scale} viewBox="-100 -100 200 200" aria-hidden="true">
                                {NOTCHES.map((notch) => (
                                    <path key={notch} d={notch % 30 === 0 ? "M0-98v11" : "M0-98v6"} transform={`rotate(${notch})`} />
                                ))}
                            </svg>
                            <div className={styles.knob}>
                                <div
                                    className={styles.pointer}
                                    style={{
                                        rotate: `${angle}deg`
                                    }}
                                />
                            </div>
                        </div>
                        <span>
                            <T pt={`Jogador ${player}`} en={`Player ${player}`} />
                        </span>
                    </div>
                ))}
            </div>
            <p className={styles.hint}>
                <T pt="Gire um dos dois" en="Turn either one" />
            </p>
        </div>
    );
};
