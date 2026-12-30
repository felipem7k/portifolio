import "../../src/index.css";
import * as THREE from "three";
import { createMachineScene, DISPLAY_CODE, type MachineLook } from "../../src/machine/createMachineScene";
import { FRAME_COUNT, OPENING_SCREENS, REEL_ENDS, STEPS, TRACK, type FrameBox } from "../../src/machine/film/track";
import { LAYER_COUNT } from "../../src/machine/machineState";
import { clamp01, lerp, smooth } from "../../src/machine/math";
import { POSES } from "../../src/machine/poses";

const SLOT = 760;
const CANVAS = Math.round(SLOT * 1.36);
const WEBP_QUALITY = 0.6;
/* How much of the window height each stop takes on a regular desktop. It sets how strong the perspective looks. */
const SHARE = {
    hero: 0.92,
    breakdown: 0.74,
    bench: 0.79
};

const lookAt = (index: number): MachineLook => {
    const intro = clamp01(index / STEPS.intro);
    const opening = clamp01((index - TRACK.closed) / STEPS.open) * OPENING_SCREENS;
    const layer = Math.min(LAYER_COUNT, Math.max(0, (index - TRACK.open) / STEPS.layer));
    const bench = clamp01((index - TRACK.lastLayer) / STEPS.bench);
    const paint = clamp01((index - TRACK.bare) / STEPS.paint);
    const unlock = clamp01((index - TRACK.painted) / STEPS.unlock);

    const breakdown = smooth(Math.min(1, opening));
    const scrolledOpen = clamp01(((opening - 1) / 4.6 + 0.12) / 0.22);
    const introOpen = 0.75 * (1 - smooth(clamp01((intro - 0.12) / 0.5)));
    const introPaint = smooth(clamp01((intro - 0.42) / 0.58));
    const color = index > TRACK.lastLayer ? 1 - smooth(clamp01((bench - 0.3) / 0.55)) + smooth(paint) : introPaint;
    const size = lerp(lerp(SHARE.hero, SHARE.breakdown, breakdown), SHARE.bench, bench);

    return {
        size: SLOT,
        viewport: SLOT / size,
        tilt: lerp(lerp(POSES.hero.tilt, POSES.breakdown.tilt, breakdown), POSES.bench.tilt, bench),
        lean: 0,
        turn: lerp(lerp(POSES.hero.turn, POSES.breakdown.turn, breakdown), POSES.bench.turn, bench),
        explode: Math.max(introOpen, scrolledOpen * (1 - bench), 0.62 * smooth(unlock)),
        slides: Array.from(
            {
                length: LAYER_COUNT
            },
            (_, slide) => smooth(clamp01(1 - Math.abs(layer - slide - 1))) * (1 - smooth(clamp01(bench * 1.8))),
        ),
        reach: 0.9,
        paint: color,
        glow: color,
        power: smooth(clamp01(intro / 0.55)),
        spin: 0,
        daylight: breakdown * (1 - bench),
        code: bench > 0.5 ? "" : DISPLAY_CODE
    };
};

const findEdges = (context: CanvasRenderingContext2D): { left: number; top: number; right: number; bottom: number } => {
    const { data } = context.getImageData(0, 0, CANVAS, CANVAS);
    const edges = {
        left: CANVAS,
        top: CANVAS,
        right: 0,
        bottom: 0
    };
    for (let pixel = 0; pixel < CANVAS * CANVAS; pixel += 1) {
        if (data[pixel * 4 + 3] === 0) {
            continue;
        }
        const x = pixel % CANVAS;
        const y = Math.floor(pixel / CANVAS);
        edges.left = Math.min(edges.left, x);
        edges.right = Math.max(edges.right, x + 1);
        edges.top = Math.min(edges.top, y);
        edges.bottom = Math.max(edges.bottom, y + 1);
    }
    return edges;
};

const packReel = (boxes: FrameBox[], blobs: Blob[]): Blob => {
    const header = new TextEncoder().encode(JSON.stringify(boxes));
    const length = new DataView(new ArrayBuffer(4));
    length.setUint32(0, header.length);
    return new Blob([length, header, ...blobs]);
};

const record = async () => {
    const renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
        preserveDrawingBuffer: true
    });
    renderer.setPixelRatio(1);
    const machine = await createMachineScene(renderer);
    machine.setShadowSize(2048);
    await document.fonts.load("500 62px 'Martian Mono Variable'");

    const copy = new OffscreenCanvas(CANVAS, CANVAS);
    const context = copy.getContext("2d", {
        willReadFrequently: true
    }) as unknown as CanvasRenderingContext2D;
    const status = document.querySelector("#status");
    let boxes: FrameBox[] = [];
    let blobs: Blob[] = [];

    for (let index = 0; index < FRAME_COUNT; index += 1) {
        const look = lookAt(index);
        machine.resize(CANVAS, CANVAS, look.viewport);
        machine.render(look);
        context.clearRect(0, 0, CANVAS, CANVAS);
        context.drawImage(renderer.domElement, 0, 0);

        const { left, top, right, bottom } = findEdges(context);
        const width = Math.max(1, right - left);
        const height = Math.max(1, bottom - top);
        const crop = new OffscreenCanvas(width, height);
        crop.getContext("2d")?.drawImage(copy, -left, -top);
        const blob = await crop.convertToBlob({
            type: "image/webp",
            quality: WEBP_QUALITY
        });
        boxes.push({
            x: (left - CANVAS / 2) / SLOT,
            y: (top - CANVAS / 2) / SLOT,
            width: width / SLOT,
            height: height / SLOT,
            bytes: blob.size
        });
        blobs.push(blob);

        if (REEL_ENDS.includes(index)) {
            const reel = REEL_ENDS.indexOf(index);
            const link = document.createElement("a");
            link.href = URL.createObjectURL(packReel(boxes, blobs));
            link.download = `reel-${reel}.bin`;
            link.textContent = link.download;
            document.querySelector("#downloads")?.append(link, " ");
            boxes = [];
            blobs = [];
        }
        if (status) {
            status.textContent = `${index + 1} / ${FRAME_COUNT}`;
        }
    }
    if (status) {
        status.textContent = "Done";
    }
};

void record();
