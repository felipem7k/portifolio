import { useEffect, useRef, type ReactNode } from "react";
import closedMachine from "../assets/machine-closed.webp";
import openMachine from "../assets/machine-open.webp";
import type { MachineElements } from "../machine/createRail";
import { hasGraphicsCard } from "../machine/hasGraphicsCard";
import styles from "./MachineRun.module.css";

/* Last resort, when neither the live machine nor the recorded one could start. */
const showPictures = (): void => {
    document.querySelectorAll<HTMLElement>("[data-machine-slot]").forEach((slot) => {
        const isOpen = slot.dataset.machineSlot === "breakdown";
        slot.style.background = `url("${isOpen ? openMachine : closedMachine}") center / ${isOpen ? "contain" : "82%"} no-repeat`;
    });
};

/* Keeps one version of the machine on the page: live 3D when the device can handle it, the recording otherwise. */
const runMachine = (elements: MachineElements): (() => void) => {
    let isStopped = false;
    let dispose: (() => void) | undefined;

    const keep = (next: () => void) => {
        dispose = next;
        if (isStopped) {
            next();
        }
    };

    const playFilm = async (shouldPlayIntro: boolean) => {
        dispose?.();
        dispose = undefined;
        if (isStopped) {
            return;
        }
        try {
            const { createFilm } = await import("../machine/film/createFilm");
            keep(await createFilm(elements, shouldPlayIntro));
        } catch (error: unknown) {
            console.warn("The machine could not start; showing pictures instead.", error);
            showPictures();
        }
    };

    const playLive = async () => {
        try {
            const { createStage } = await import("../machine/createStage");
            if (!isStopped) {
                keep(await createStage(elements, () => void playFilm(false)));
            }
        } catch (error: unknown) {
            console.warn("The live 3D could not start; using the recording.", error);
            await playFilm(true);
        }
    };

    void (hasGraphicsCard() ? playLive() : playFilm(true));

    return () => {
        isStopped = true;
        dispose?.();
    };
};

/* Wraps the sections the machine travels through, so the canvas can scroll together with them. */
export const MachineRun = ({ children }: { children: ReactNode }) => {
    const railRef = useRef<HTMLDivElement>(null);
    const holderRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const holder = holderRef.current;
        const rail = railRef.current;
        if (!holder || !rail) {
            return;
        }
        return runMachine({
            holder,
            rail
        });
    }, []);

    return (
        <div className={styles.run}>
            <div ref={railRef} className={styles.rail} aria-hidden="true">
                <div ref={holderRef} className={styles.holder} />
            </div>
            {children}
        </div>
    );
};
