import { useEffect, useRef, type ReactNode } from "react";
import closedMachine from "../assets/machine-closed.webp";
import openMachine from "../assets/machine-open.webp";
import styles from "./MachineRun.module.css";

/* Some browsers have no 3D at all, for example Chrome with hardware acceleration off. They get still pictures in the same places. */
const showPictures = (): void => {
    document.querySelectorAll<HTMLElement>("[data-machine-slot]").forEach((slot) => {
        const isOpen = slot.dataset.machineSlot === "breakdown";
        slot.style.background = `url("${isOpen ? openMachine : closedMachine}") center / ${isOpen ? "contain" : "82%"} no-repeat`;
    });
};

/* Wraps the sections the machine travels through, so the canvas can scroll together with them. */
export const MachineRun = ({ children }: { children: ReactNode }) => {
    const railRef = useRef<HTMLDivElement>(null);
    const holderRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const holder = holderRef.current;
        const rail = railRef.current;
        if (!canvas || !holder || !rail) {
            return;
        }

        let isCancelled = false;
        let dispose: (() => void) | undefined;

        import("../machine/createStage")
            .then(({ createStage }) => {
                if (isCancelled) {
                    return undefined;
                }
                return createStage({
                    canvas,
                    holder,
                    rail
                });
            })
            .then((disposeStage) => {
                dispose = disposeStage;
                if (isCancelled) {
                    dispose?.();
                }
            })
            .catch((error: unknown) => {
                console.warn("The 3D machine could not start; showing pictures instead.", error);
                showPictures();
            });

        return () => {
            isCancelled = true;
            dispose?.();
        };
    }, []);

    return (
        <div className={styles.run}>
            <div ref={railRef} className={styles.rail} aria-hidden="true">
                <div ref={holderRef} className={styles.holder}>
                    <canvas ref={canvasRef} className={styles.canvas} />
                </div>
            </div>
            {children}
        </div>
    );
};
