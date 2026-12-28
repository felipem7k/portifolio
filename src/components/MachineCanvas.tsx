import { useEffect, useRef } from "react";
import styles from "./MachineCanvas.module.css";

export const MachineCanvas = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) {
            return;
        }

        let isCancelled = false;
        let dispose: (() => void) | undefined;

        import("../machine/createStage")
            .then(({ createStage }) => (isCancelled ? undefined : createStage(canvas)))
            .then((disposeStage) => {
                dispose = disposeStage;
                if (isCancelled) {
                    dispose?.();
                }
            })
            .catch((error: unknown) => {
                console.warn("The 3D machine could not start; the page works without it.", error);
            });

        return () => {
            isCancelled = true;
            dispose?.();
        };
    }, []);

    return <canvas ref={canvasRef} className={styles.canvas} aria-hidden="true" />;
};
