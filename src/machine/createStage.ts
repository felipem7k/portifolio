import * as THREE from "three";
import { buildMachine } from "./buildMachine";
import { LAYER_COUNT, machineState, type SlotId } from "./machineState";
import { loadStudioEnvironment, type SharedUniforms } from "./materials";
import { createShadowTexture } from "./textures";

interface Pose {
    tilt: number;
    turn: number;
}

interface Slot {
    id: SlotId;
    element: HTMLElement;
    section: HTMLElement;
}

const SLOT_ORDER: SlotId[] = ["hero", "breakdown", "bench"];
const CLOSED_HEIGHTS = [1.18, 1.0, 0.73, 0.525, 0];
const LAYER_GAP = 0.92;
const WIDE_SLIDE = 0.9;
const NARROW_SLIDE = 0.4;
const VIEW_SIZE = 5.2;
const CAMERA_DISTANCE = 15;
const OFFSCREEN = "offscreen";
const DISPLAY_CODE = "FELIPE MACHADO";

const POSES: Record<SlotId, Pose> = {
    hero: {
        tilt: -1.04,
        turn: 0.46
    },
    breakdown: {
        tilt: -1.08,
        turn: 0.72
    },
    bench: {
        tilt: -0.62,
        turn: -0.42
    }
};

const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));
const smooth = (value: number): number => value * value * (3 - 2 * value);
const lerp = (from: number, to: number, amount: number): number => from + (to - from) * amount;

const findSlots = (): Slot[] => {
    return SLOT_ORDER.flatMap((id) => {
        const element = document.querySelector<HTMLElement>(`[data-machine-slot="${id}"]`);
        const section = element?.closest<HTMLElement>("section");
        if (!element || !section) {
            return [];
        }
        return [
            {
                id,
                element,
                section
            }
        ];
    });
};

const ENVIRONMENT_INTENSITY = 1.5;
const OPEN_ENVIRONMENT_INTENSITY = 2.2;
const KEY_INTENSITY = 2.4;

const addKeyLight = (scene: THREE.Scene): THREE.DirectionalLight => {
    const light = new THREE.DirectionalLight("#fdfcf8", KEY_INTENSITY);
    light.position.set(-3.5, 7, 6);
    light.castShadow = true;
    const resolution = window.innerWidth > 820 ? 2048 : 1024;
    light.shadow.mapSize.set(resolution, resolution);
    light.shadow.radius = 7;
    light.shadow.bias = -0.0006;
    light.shadow.normalBias = 0.02;
    const reach = 4.6;
    light.shadow.camera.left = -reach;
    light.shadow.camera.right = reach;
    light.shadow.camera.top = reach;
    light.shadow.camera.bottom = -reach;
    light.shadow.camera.far = 24;
    scene.add(light);
    return light;
};

const createFloorShadow = (): THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial> => {
    const material = new THREE.MeshBasicMaterial({
        map: createShadowTexture(),
        transparent: true,
        depthWrite: false,
        toneMapped: false
    });
    return new THREE.Mesh(new THREE.PlaneGeometry(5.4, 5.4), material);
};

export const createStage = async (canvas: HTMLCanvasElement): Promise<() => void> => {
    const renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true
    });
    renderer.toneMapping = THREE.AgXToneMapping;
    renderer.toneMappingExposure = 1.35;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.VSMShadowMap;

    const scene = new THREE.Scene();
    scene.environment = await loadStudioEnvironment(renderer);
    scene.environmentRotation.set(0, 0.6, 0);
    const keyLight = addKeyLight(scene);
    const camera = new THREE.PerspectiveCamera(20, 1, 0.1, 60);
    camera.position.z = CAMERA_DISTANCE;
    const viewHeight = 2 * CAMERA_DISTANCE * Math.tan(THREE.MathUtils.degToRad(10));

    const paint: SharedUniforms = {
        uPaint: {
            value: 0
        }
    };
    const machine = buildMachine(paint);
    const floorShadow = createFloorShadow();
    machine.group.add(floorShadow);
    scene.add(machine.group);

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const slots = findSlots();
    const pointer = {
        x: 0,
        y: 0
    };
    const start = performance.now();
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
    const layerSlide = new Array<number>(LAYER_COUNT).fill(0);
    let seenJolt = machineState.jolt;
    let drawnCode = "";
    let previousTime = start;
    let previousSignature = "";
    let frame = 0;

    const approach = (key: string, target: number, rate: number, delta: number): number => {
        const next = reducedMotion ? target : lerp(current[key], target, 1 - Math.exp(-rate * delta));
        current[key] = Math.abs(target - next) < 0.0004 ? target : next;
        return current[key];
    };

    const resize = () => {
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setSize(window.innerWidth, window.innerHeight, false);
        camera.aspect = window.innerWidth / window.innerHeight;
        previousSignature = "";
    };

    const onPointerMove = (event: PointerEvent) => {
        if (event.pointerType === "touch") {
            return;
        }
        pointer.x = event.clientX / window.innerWidth - 0.5;
        pointer.y = event.clientY / window.innerHeight - 0.5;
    };

    const update = (now: number) => {
        frame = requestAnimationFrame(update);
        const delta = Math.min(0.05, (now - previousTime) / 1000);
        previousTime = now;
        const viewport = window.innerHeight;

        const layout = {
            x: 0,
            y: 0,
            size: 0,
            tilt: 0,
            turn: 0
        };
        let breakdownWeight = 0;
        let benchWeight = 0;
        slots.forEach((slot, index) => {
            const rect = slot.element.getBoundingClientRect();
            const weight = index === 0 ? 1 : smooth(clamp01((viewport - slot.section.getBoundingClientRect().top) / viewport));
            const pose = POSES[slot.id];
            layout.x = lerp(layout.x, rect.left + rect.width / 2, weight);
            layout.y = lerp(layout.y, rect.top + rect.height / 2, weight);
            layout.size = lerp(layout.size, Math.min(rect.width, rect.height), weight);
            layout.tilt = lerp(layout.tilt, pose.tilt, weight);
            layout.turn = lerp(layout.turn, pose.turn, weight);
            if (slot.id === "breakdown") {
                breakdownWeight = weight;
            }
            if (slot.id === "bench") {
                benchWeight = weight;
            }
        });

        const isOffscreen = layout.y + layout.size < 0 || layout.y - layout.size > viewport;
        if (isOffscreen) {
            if (previousSignature !== OFFSCREEN) {
                previousSignature = OFFSCREEN;
                renderer.clear();
            }
            return;
        }

        const isAssembled = reducedMotion || now - start > 350;
        const isPainted = benchWeight > 0.5 ? machineState.isLicensed : reducedMotion || now - start > 1300;
        const openness = lerp(isAssembled ? machineState.explode : 0.75, machineState.benchOpen, benchWeight);

        paint.uPaint.value = approach("paint", isPainted ? 1 : 0, 2.6, delta);
        const explode = approach("explode", openness, 5, delta);
        const glow = approach("glow", isPainted ? 1 : 0, 3, delta);
        machine.tumbler.rotation.z = approach("spin", machineState.spin, 4, delta);

        if (machineState.jolt !== seenJolt) {
            seenJolt = machineState.jolt;
            current.jolt = reducedMotion ? 0 : 1;
        }
        const jolt = approach("jolt", 0, 6, delta) * Math.sin(now / 24) * 0.05;

        const power = approach("power", 1, 1.6, delta);
        scene.environmentIntensity = power * power * lerp(ENVIRONMENT_INTENSITY, OPEN_ENVIRONMENT_INTENSITY, breakdownWeight * (1 - benchWeight));
        keyLight.intensity = KEY_INTENSITY * power;
        machine.lens.emissiveIntensity = glow * 1.35;
        machine.lensLight.intensity = glow * 1.1;

        const middle = (CLOSED_HEIGHTS[0] + 0.2) / 2 + (explode * LAYER_GAP * (LAYER_COUNT - 1)) / 2;
        const slide = window.innerWidth > 820 ? WIDE_SLIDE : NARROW_SLIDE;
        machine.layers.forEach((layer, index) => {
            const isFocused = machineState.focus === index && benchWeight < 0.5;
            const target = isFocused ? 1 : 0;
            layerSlide[index] = reducedMotion ? target : lerp(layerSlide[index], target, 1 - Math.exp(-6 * delta));
            layer.group.position.z = CLOSED_HEIGHTS[index] + explode * LAYER_GAP * (LAYER_COUNT - 1 - index) - middle;
            layer.group.position.x = -layerSlide[index] * Math.cos(POSES.breakdown.turn) * slide;
            layer.group.position.y = layerSlide[index] * Math.sin(POSES.breakdown.turn) * slide;
        });

        floorShadow.position.z = machine.layers[LAYER_COUNT - 1].group.position.z - 0.12;
        floorShadow.material.opacity = 0.48 * breakdownWeight * (1 - benchWeight);

        const code = benchWeight > 0.5 ? machineState.code : DISPLAY_CODE;
        if (code !== drawnCode) {
            drawnCode = code;
            machine.drawCode(code);
            previousSignature = "";
        }

        const turn = approach("turn", machineState.timeTurn * benchWeight, 5, delta);
        const pointerX = approach("pointerX", pointer.x, 4, delta);
        const pointerY = approach("pointerY", pointer.y, 4, delta);
        const pixelsPerUnit = viewport / viewHeight;
        const zoomOut = 1 / (1 + explode * 0.42);
        machine.group.scale.setScalar((layout.size / pixelsPerUnit / VIEW_SIZE) * 1.32 * zoomOut);
        machine.group.rotation.set(layout.tilt + pointerY * 0.22, pointerX * 0.16, layout.turn + turn + pointerX * 0.35 + jolt);
        camera.setViewOffset(window.innerWidth, viewport, window.innerWidth / 2 - layout.x, viewport / 2 - layout.y, window.innerWidth, viewport);

        const values = [layout.x, layout.y, layout.size, layout.tilt, layout.turn, jolt, ...layerSlide, ...Object.values(current)];
        const signature = values.map((value) => value.toFixed(3)).join();
        if (signature === previousSignature) {
            return;
        }
        previousSignature = signature;
        machine.group.updateMatrixWorld();
        machine.layers.forEach((layer, index) => {
            const above = machine.layers[index - 1];
            layer.uniforms.uLayerInverse.value.copy(layer.group.matrixWorld).invert();
            layer.uniforms.uGap.value = above ? Math.max(0, above.group.position.z - layer.group.position.z - layer.thickness) : 100;
        });
        renderer.render(scene, camera);
    };

    const redrawCode = () => {
        drawnCode = "";
    };

    resize();
    document.fonts.load("500 62px 'Martian Mono Variable'").then(redrawCode);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointerMove, {
        passive: true
    });
    frame = requestAnimationFrame(update);

    return () => {
        cancelAnimationFrame(frame);
        window.removeEventListener("resize", resize);
        window.removeEventListener("pointermove", onPointerMove);
        renderer.dispose();
    };
};
