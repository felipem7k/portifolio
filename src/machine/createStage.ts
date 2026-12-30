import * as THREE from "three";
import { createMachineScene, DISPLAY_CODE } from "./createMachineScene";
import { createRail, type MachineElements } from "./createRail";
import { LAYER_COUNT, machineState } from "./machineState";
import { lerp } from "./math";
import { POSES } from "./poses";

interface Quality {
    pixelRatio: number;
    shadowSize: number;
}

/* From best to lightest. A device that falls behind on all of them gets the recorded film instead. */
const QUALITIES: Quality[] = [
    {
        pixelRatio: 2,
        shadowSize: 2048
    },
    {
        pixelRatio: 1.25,
        shadowSize: 1024
    },
    {
        pixelRatio: 1,
        shadowSize: 0
    }
];
/* iPhones in low power mode are capped at 30 frames per second, and that is not a reason to look worse. */
const SLOW_FRAME = 0.04;
const FRAMES_TO_JUDGE = 20;
const WIDE_REACH = 0.9;
const NARROW_REACH = 0.4;

export const createStage = async (elements: MachineElements, onTooSlow: () => void): Promise<() => void> => {
    const canvas = document.createElement("canvas");
    const renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true
    });
    const machine = await createMachineScene(renderer);
    elements.holder.append(canvas);

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = {
        x: 0,
        y: 0
    };
    const current: Record<string, number> = {
        power: reducedMotion ? 1 : 0,
        paint: reducedMotion ? 1 : 0,
        explode: reducedMotion ? 0 : 0.75,
        glow: 0,
        spin: 0,
        jolt: 0,
        turn: 0,
        pointerX: 0,
        pointerY: 0
    };
    const slides = new Array<number>(LAYER_COUNT).fill(0);
    let viewport = 0;
    let quality = 0;
    let slowFrames = 0;
    let isSnapping = false;
    let isRunning = false;
    let seenJolt = machineState.jolt;
    let start = 0;
    let previousTime = 0;
    let previousSignature = "";
    let previousShift = "";
    let didRender = false;
    let frame = 0;

    const settle = (from: number, target: number, rate: number, delta: number): number => {
        if (reducedMotion || isSnapping) {
            return target;
        }
        const next = lerp(from, target, 1 - Math.exp(-rate * delta));
        return Math.abs(target - next) < 0.0004 ? target : next;
    };

    const approach = (key: string, target: number, rate: number, delta: number): number => {
        current[key] = settle(current[key], target, rate, delta);
        return current[key];
    };

    const applyQuality = () => {
        const { pixelRatio, shadowSize } = QUALITIES[quality];
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, pixelRatio));
        machine.setShadowSize(shadowSize);
        previousSignature = "";
    };

    /* Returns false when there is nothing lighter left to try. */
    const keepUp = (delta: number): boolean => {
        slowFrames = didRender && delta > SLOW_FRAME ? slowFrames + 1 : 0;
        if (slowFrames < FRAMES_TO_JUDGE) {
            return true;
        }
        slowFrames = 0;
        quality += 1;
        if (quality === QUALITIES.length) {
            return false;
        }
        applyQuality();
        return true;
    };

    const onPointerMove = (event: PointerEvent) => {
        if (event.pointerType === "touch") {
            return;
        }
        pointer.x = event.clientX / window.innerWidth - 0.5;
        pointer.y = event.clientY / window.innerHeight - 0.5;
    };

    const update = (now: number) => {
        const elapsed = (now - previousTime) / 1000;
        const delta = Math.min(0.05, elapsed);
        previousTime = now;
        if (!keepUp(elapsed)) {
            onTooSlow();
            return;
        }
        frame = requestAnimationFrame(update);
        didRender = false;

        const view = rail.read();
        const shift = `translate3d(${view.x.toFixed(1)}px, 0, 0)`;
        if (shift !== previousShift) {
            previousShift = shift;
            canvas.style.transform = shift;
        }

        const isInBench = view.bench > 0.5;
        const isAssembled = reducedMotion || now - start > 350;
        const isPainted = isInBench ? machineState.isLicensed : reducedMotion || now - start > 1300;
        const openness = lerp(isAssembled ? machineState.explode : 0.75, machineState.benchOpen, view.bench);
        const tilt = lerp(lerp(POSES.hero.tilt, POSES.breakdown.tilt, view.breakdown), POSES.bench.tilt, view.bench);
        const turn = lerp(lerp(POSES.hero.turn, POSES.breakdown.turn, view.breakdown), POSES.bench.turn, view.bench);

        if (machineState.jolt !== seenJolt) {
            seenJolt = machineState.jolt;
            current.jolt = reducedMotion ? 0 : 1;
        }
        const jolt = approach("jolt", 0, 6, delta) * Math.sin(now / 24) * 0.05;
        const pointerX = approach("pointerX", pointer.x, 4, delta);
        const pointerY = approach("pointerY", pointer.y, 4, delta);
        const extraTurn = approach("turn", machineState.timeTurn * view.bench, 5, delta);
        slides.forEach((slide, index) => {
            const isFocused = machineState.focus === index && !isInBench;
            slides[index] = settle(slide, isFocused ? 1 : 0, 6, delta);
        });

        const look = {
            size: view.size,
            viewport,
            tilt: tilt + pointerY * 0.22,
            lean: pointerX * 0.16,
            turn: turn + extraTurn + pointerX * 0.35 + jolt,
            explode: approach("explode", openness, 5, delta),
            slides,
            reach: rail.isNarrow() ? NARROW_REACH : WIDE_REACH,
            paint: approach("paint", isPainted ? 1 : 0, 2.6, delta),
            glow: approach("glow", isPainted ? 1 : 0, 3, delta),
            power: approach("power", 1, 1.6, delta),
            spin: approach("spin", machineState.spin, 4, delta),
            daylight: view.breakdown * (1 - view.bench),
            code: isInBench ? machineState.code : DISPLAY_CODE
        };
        isSnapping = false;

        const signature = Object.values(look)
            .flat()
            .map((value) => (typeof value === "number" ? value.toFixed(3) : value))
            .join();
        if (signature === previousSignature) {
            return;
        }
        previousSignature = signature;
        machine.render(look);
        didRender = true;
    };

    const setRunning = (shouldRun: boolean) => {
        if (shouldRun === isRunning) {
            return;
        }
        isRunning = shouldRun;
        cancelAnimationFrame(frame);
        if (shouldRun) {
            previousTime = performance.now();
            didRender = false;
            frame = requestAnimationFrame(update);
        }
    };

    const redraw = () => {
        previousSignature = "";
    };

    /* Phones drop the 3D memory of a page left in the background, and the studio light has to be built again. */
    const onContextRestored = () => {
        void machine.rebuildLight().then(redraw);
    };

    applyQuality();
    const rail = createRail(elements, {
        onResize: (size) => {
            viewport = size.viewport;
            machine.resize(size.width, size.height, size.viewport);
        },
        onMeasure: redraw,
        onPark: () => {
            isSnapping = true;
        },
        onVisibility: setRunning
    });
    await renderer.compileAsync(machine.scene, machine.camera);
    start = performance.now();
    document.fonts.load("500 62px 'Martian Mono Variable'").then(() => {
        machine.redrawCode();
        redraw();
    });

    rail.start();
    canvas.addEventListener("webglcontextrestored", onContextRestored);
    window.addEventListener("pointermove", onPointerMove, {
        passive: true
    });

    return () => {
        setRunning(false);
        rail.dispose();
        canvas.removeEventListener("webglcontextrestored", onContextRestored);
        window.removeEventListener("pointermove", onPointerMove);
        canvas.remove();
        renderer.dispose();
    };
};
