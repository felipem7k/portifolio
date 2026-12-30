import { createRail, type MachineElements, type RailView } from "../createRail";
import { machineState } from "../machineState";
import { clamp01 } from "../math";
import firstReel from "./reels/reel-0.bin?url";
import secondReel from "./reels/reel-1.bin?url";
import thirdReel from "./reels/reel-2.bin?url";
import fourthReel from "./reels/reel-3.bin?url";
import { FRAME_COUNT, OPENING_SCREENS, STEPS, TRACK, type FrameBox } from "./track";

interface StoredFrame {
    box: FrameBox;
    blob: Blob;
}

const REELS = [firstReel, secondReel, thirdReel, fourthReel];
const INTRO_SPEED = 26;
const CATCH_UP_RATE = 9;
/* Even the smallest move finishes instead of crawling through the last frame. */
const MIN_SPEED = 14;
/* A jump through the menu shows the end of the movement, not two seconds of everything in between. */
const LONGEST_RUN = 60;
const DECODE_AHEAD = 14;
const KEEP_DECODED = 40;
const MAX_DECODING = 4;

const loadReel = async (url: string): Promise<StoredFrame[]> => {
    const response = await fetch(url);
    if (!response.ok) {
        throw new Error(`Could not load ${url}`);
    }
    const buffer = await response.arrayBuffer();
    const headerLength = new DataView(buffer).getUint32(0);
    const boxes: FrameBox[] = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 4, headerLength)));
    let offset = 4 + headerLength;
    return boxes.map((box) => {
        const blob = new Blob([new Uint8Array(buffer, offset, box.bytes)], {
            type: "image/webp"
        });
        offset += box.bytes;
        return {
            box,
            blob
        };
    });
};

const targetFrame = (view: RailView): number => {
    if (view.bench === 1) {
        if (!machineState.isLicensed) {
            return TRACK.bare;
        }
        return machineState.benchOpen > 0 ? TRACK.unlocked : TRACK.painted;
    }
    if (view.bench > 0) {
        return TRACK.lastLayer + view.bench * STEPS.bench;
    }
    if (machineState.focus >= 0) {
        return TRACK.open + (machineState.focus + 1) * STEPS.layer;
    }
    return TRACK.closed + clamp01(view.breakdownScroll / OPENING_SCREENS) * STEPS.open;
};

/* The same machine, recorded beforehand. Drawing a picture is cheap even without a graphics card, while drawing the 3D is not. */
export const createFilm = async (elements: MachineElements, shouldPlayIntro: boolean): Promise<() => void> => {
    const { holder } = elements;
    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");
    if (!context) {
        throw new Error("2D canvas is not available");
    }

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const frames: StoredFrame[] = await loadReel(REELS[0]);
    const decoded = new Map<number, ImageBitmap>();
    const decoding = new Set<number>();
    let isDisposed = false;
    let isRunning = false;
    let isSnapping = !shouldPlayIntro || reducedMotion || window.scrollY > window.innerHeight * 0.5;
    let position = 0;
    let drawnFrame = -1;
    let drawnSize = 0;
    let previousShift = "";
    let previousTime = 0;
    let seenJolt = machineState.jolt;
    let animation = 0;

    const decode = async (index: number) => {
        decoding.add(index);
        try {
            const bitmap = await createImageBitmap(frames[index].blob);
            if (isDisposed) {
                bitmap.close();
                return;
            }
            decoded.set(index, bitmap);
        } finally {
            decoding.delete(index);
        }
    };

    const prepare = (center: number, direction: number) => {
        for (const [index, bitmap] of decoded) {
            if (Math.abs(index - center) > KEEP_DECODED) {
                bitmap.close();
                decoded.delete(index);
            }
        }
        for (let step = 0; step <= DECODE_AHEAD * 2; step += 1) {
            if (decoding.size >= MAX_DECODING) {
                return;
            }
            /* Two frames ahead for each one behind. */
            const distance = step % 3 === 2 ? -Math.ceil(step / 3) : step - Math.floor(step / 3);
            const index = center + distance * direction;
            if (index >= 0 && index < frames.length && !decoded.has(index) && !decoding.has(index)) {
                void decode(index);
            }
        }
    };

    const nearestDecoded = (wanted: number): number => {
        let best = -1;
        for (const index of decoded.keys()) {
            if (best < 0 || Math.abs(index - wanted) < Math.abs(best - wanted)) {
                best = index;
            }
        }
        return best;
    };

    const advance = (target: number, delta: number) => {
        if (isSnapping) {
            position = target;
            isSnapping = reducedMotion;
            return;
        }
        if (position < TRACK.closed) {
            position = Math.min(TRACK.closed, position + INTRO_SPEED * delta);
            return;
        }
        const gap = target - position;
        const distance = Math.min(Math.abs(gap), LONGEST_RUN);
        const move = Math.max(distance * (1 - Math.exp(-CATCH_UP_RATE * delta)), MIN_SPEED * delta);
        position = distance <= move ? target : target - Math.sign(gap) * (distance - move);
    };

    const draw = (index: number, size: number) => {
        const bitmap = decoded.get(index);
        if (!bitmap || (index === drawnFrame && size === drawnSize)) {
            return;
        }
        drawnFrame = index;
        drawnSize = size;
        const { box } = frames[index];
        context.clearRect(0, 0, canvas.width, canvas.height);
        context.drawImage(bitmap, canvas.width / 2 + box.x * size, canvas.height / 2 + box.y * size, box.width * size, box.height * size);
    };

    const shake = () => {
        if (machineState.jolt === seenJolt) {
            return;
        }
        seenJolt = machineState.jolt;
        if (reducedMotion) {
            return;
        }
        canvas.animate(
            {
                rotate: ["0deg", "1.6deg", "-1.4deg", "1deg", "-0.7deg", "0.3deg", "0deg"]
            },
            420,
        );
    };

    const update = (now: number) => {
        animation = requestAnimationFrame(update);
        const delta = Math.min(0.05, (now - previousTime) / 1000);
        previousTime = now;

        const view = rail.read();
        const shift = `translate3d(${view.x.toFixed(1)}px, 0, 0)`;
        if (shift !== previousShift) {
            previousShift = shift;
            canvas.style.transform = shift;
        }

        const target = Math.min(targetFrame(view), frames.length - 1);
        const direction = target < position ? -1 : 1;
        advance(target, delta);
        shake();
        const wanted = Math.round(position);
        prepare(wanted, direction);
        draw(nearestDecoded(wanted), Math.round(view.size));
    };

    const setRunning = (shouldRun: boolean) => {
        if (shouldRun === isRunning) {
            return;
        }
        isRunning = shouldRun;
        cancelAnimationFrame(animation);
        if (shouldRun) {
            previousTime = performance.now();
            animation = requestAnimationFrame(update);
        }
    };

    const loadRest = async () => {
        for (const url of REELS.slice(1)) {
            frames.push(...(await loadReel(url)));
        }
        if (frames.length !== FRAME_COUNT) {
            console.warn("The recorded machine does not match its track; run tools/film again.");
        }
    };

    const rail = createRail(elements, {
        onResize: (size) => {
            canvas.width = size.width;
            canvas.height = size.height;
            drawnFrame = -1;
        },
        onMeasure: () => undefined,
        onPark: () => {
            isSnapping = true;
        },
        onVisibility: setRunning
    });

    /* Starts the opening only when its first pictures are ready. */
    await Promise.all([0, 1, 2, 3, 4, 5].map(decode));
    holder.append(canvas);
    rail.start();
    loadRest().catch((error: unknown) => console.warn("Part of the recorded machine did not load.", error));

    return () => {
        isDisposed = true;
        setRunning(false);
        rail.dispose();
        decoded.forEach((bitmap) => bitmap.close());
        canvas.remove();
    };
};
