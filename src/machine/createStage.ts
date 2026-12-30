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

interface SlotBox {
    id: SlotId;
    centerX: number;
    size: number;
    sectionTop: number;
}

interface Quality {
    pixelRatio: number;
    shadowSize: number;
}

export interface StageElements {
    canvas: HTMLCanvasElement;
    holder: HTMLElement;
    rail: HTMLElement;
}

const SLOT_ORDER: SlotId[] = ["hero", "breakdown", "bench"];
const CLOSED_HEIGHTS = [1.18, 1.0, 0.73, 0.525, 0];
const LAYER_GAP = 0.92;
const WIDE_SLIDE = 0.9;
const NARROW_SLIDE = 0.4;
const VIEW_SIZE = 5.2;
const CAMERA_DISTANCE = 15;
const NARROW_QUERY = "(max-width: 820px)";

/* From best to lightest. The last one is a slideshow: one picture per step with a fade between them, so scrolling stays smooth. Computers without a graphics card start there; the others step down only if they fall behind. */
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
    },
    {
        pixelRatio: 1,
        shadowSize: 0
    }
];
const STILLS = QUALITIES.length - 1;
/* iPhones in low power mode are capped at 30 frames per second, and that is not a reason to look worse. */
const SLOW_FRAME = 0.04;
const FRAMES_TO_JUDGE = 20;
const BENCH_ARRIVAL = 0.6;
const FADE_DURATION = 320;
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

const hasGraphicsCard = (): boolean => {
    const probe = document.createElement("canvas").getContext("webgl2", {
        failIfMajorPerformanceCaveat: true
    });
    if (!probe) {
        return false;
    }
    const info = probe.getExtension("WEBGL_debug_renderer_info");
    const name = String(probe.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : probe.RENDERER));
    probe.getExtension("WEBGL_lose_context")?.loseContext();
    return !/swiftshader|llvmpipe|software|basic render/i.test(name);
};

export const createStage = async ({ canvas, holder, rail }: StageElements): Promise<() => void> => {
    const isAccelerated = hasGraphicsCard();
    const renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        preserveDrawingBuffer: !isAccelerated
    });
    renderer.toneMapping = THREE.AgXToneMapping;
    renderer.toneMappingExposure = 1.35;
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
    const narrow = window.matchMedia(NARROW_QUERY);
    const slots = findSlots();
    const run = rail.parentElement;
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
    const ghost = document.createElement("canvas");
    ghost.style.cssText = "position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0";
    const layerSlide = new Array<number>(LAYER_COUNT).fill(0);
    const size = {
        width: 0,
        height: 0,
        viewport: 0
    };
    let boxes: SlotBox[] = [];
    let railEnd = 0;
    let quality = isAccelerated ? 0 : STILLS;
    let slowFrames = 0;
    let isParkedInBench = false;
    let isSnapping = false;
    let isRunning = false;
    let seenJolt = machineState.jolt;
    let drawnCode = "";
    let start = 0;
    let previousTime = 0;
    let previousSignature = "";
    let previousShift = "";
    let didRender = false;
    let frame = 0;

    const isStill = (): boolean => quality === STILLS;
    const isInstant = (): boolean => reducedMotion || isSnapping || isStill();

    const approach = (key: string, target: number, rate: number, delta: number): number => {
        const next = isInstant() ? target : lerp(current[key], target, 1 - Math.exp(-rate * delta));
        current[key] = Math.abs(target - next) < 0.0004 ? target : next;
        return current[key];
    };

    const applyQuality = () => {
        const { pixelRatio, shadowSize } = QUALITIES[quality];
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, pixelRatio));
        renderer.shadowMap.enabled = shadowSize > 0;
        keyLight.castShadow = shadowSize > 0;
        if (shadowSize > 0) {
            keyLight.shadow.mapSize.set(shadowSize, shadowSize);
            keyLight.shadow.map?.dispose();
            keyLight.shadow.map = null;
        }
        previousSignature = "";
    };

    const judgeSpeed = (delta: number) => {
        slowFrames = didRender && delta > SLOW_FRAME ? slowFrames + 1 : 0;
        if (slowFrames < FRAMES_TO_JUDGE || quality === STILLS) {
            return;
        }
        slowFrames = 0;
        quality += 1;
        applyQuality();
    };

    const fadeFromPreviousStill = () => {
        ghost.width = canvas.width;
        ghost.height = canvas.height;
        ghost.getContext("2d")?.drawImage(canvas, 0, 0);
        ghost.style.transform = canvas.style.transform;
        holder.append(ghost);
        const timing = {
            duration: FADE_DURATION,
            easing: "ease-out"
        };
        ghost.animate(
            {
                opacity: [1, 0]
            },
            timing,
        );
        canvas.animate(
            {
                opacity: [0, 1]
            },
            timing,
        );
    };

    /* The page itself carries the canvas while scrolling, through position: sticky. Moving it from here would always arrive a frame late and make it shake. */
    const placeRail = () => {
        const [hero, breakdown, bench] = slots;
        if (!run || !hero || !breakdown || !bench) {
            return;
        }
        const runTop = run.getBoundingClientRect().top;
        const middleOf = (slot: Slot): number => {
            const rect = slot.element.getBoundingClientRect();
            return rect.top + rect.height / 2 - runTop;
        };
        const half = size.height / 2;
        if (isParkedInBench) {
            rail.style.top = `${middleOf(bench) - half}px`;
            rail.style.height = `${size.height}px`;
            holder.style.marginTop = "0px";
            return;
        }
        const pinned = breakdown.element.offsetTop + breakdown.element.offsetHeight / 2;
        const breakdownEnd = breakdown.section.offsetTop + breakdown.section.offsetHeight - size.viewport + pinned;
        const benchEnd = bench.section.offsetTop + bench.section.offsetHeight - parseFloat(getComputedStyle(bench.section).paddingBottom) - bench.element.offsetHeight / 2;
        railEnd = (narrow.matches ? breakdownEnd : benchEnd) + half;
        rail.style.top = "0px";
        rail.style.height = `${railEnd}px`;
        holder.style.top = `${pinned - half}px`;
        holder.style.marginTop = `${middleOf(hero) - half}px`;
    };

    const measure = () => {
        const stage = slots[1]?.element.offsetParent;
        const width = document.documentElement.clientWidth;
        const viewport = stage instanceof HTMLElement ? stage.offsetHeight : window.innerHeight;
        const height = Math.round(narrow.matches ? width * 1.2 : viewport);
        const canvasWidth = Math.round(narrow.matches ? width : Math.min(width, viewport * 1.2));
        if (canvasWidth !== size.width || height !== size.height || viewport !== size.viewport) {
            size.width = canvasWidth;
            size.height = height;
            size.viewport = viewport;
            holder.style.width = `${canvasWidth}px`;
            holder.style.height = `${height}px`;
            renderer.setSize(canvasWidth, height, false);
            camera.aspect = canvasWidth / height;
            camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan((viewHeight * height) / viewport / 2 / CAMERA_DISTANCE));
            camera.updateProjectionMatrix();
        }
        boxes = slots.map((slot) => {
            const rect = slot.element.getBoundingClientRect();
            return {
                id: slot.id,
                centerX: rect.left + rect.width / 2,
                size: Math.min(rect.width, rect.height),
                sectionTop: slot.section.getBoundingClientRect().top + window.scrollY
            };
        });
        placeRail();
        previousSignature = "";
    };

    /* On phones the text sits between the last two stops, so the machine waits offscreen and continues from the next one. */
    const parkOnPhones = () => {
        const shouldPark = narrow.matches && window.scrollY > railEnd;
        if (shouldPark === isParkedInBench) {
            return;
        }
        isParkedInBench = shouldPark;
        isSnapping = true;
        placeRail();
    };

    const weightOf = (box: SlotBox, index: number): number => {
        if (index === 0) {
            return 1;
        }
        if (box.id === "bench" && narrow.matches) {
            return isParkedInBench ? 1 : 0;
        }
        /* Reaches the bench column before the text of that section scrolls up to the same height. */
        const share = box.id === "bench" ? BENCH_ARRIVAL : 1;
        const progress = clamp01((size.viewport - box.sectionTop + window.scrollY) / size.viewport / share);
        return isStill() ? Math.round(progress) : smooth(progress);
    };

    const onPointerMove = (event: PointerEvent) => {
        if (event.pointerType === "touch" || isStill()) {
            return;
        }
        pointer.x = event.clientX / window.innerWidth - 0.5;
        pointer.y = event.clientY / window.innerHeight - 0.5;
    };

    const update = (now: number) => {
        frame = requestAnimationFrame(update);
        const elapsed = (now - previousTime) / 1000;
        const delta = Math.min(0.05, elapsed);
        previousTime = now;
        judgeSpeed(elapsed);
        didRender = false;

        const layout = {
            x: 0,
            size: 0,
            tilt: 0,
            turn: 0
        };
        let breakdownWeight = 0;
        let benchWeight = 0;
        boxes.forEach((box, index) => {
            const weight = weightOf(box, index);
            const pose = POSES[box.id];
            layout.x = lerp(layout.x, box.centerX, weight);
            layout.size = lerp(layout.size, box.size, weight);
            layout.tilt = lerp(layout.tilt, pose.tilt, weight);
            layout.turn = lerp(layout.turn, pose.turn, weight);
            if (box.id === "breakdown") {
                breakdownWeight = weight;
            }
            if (box.id === "bench") {
                benchWeight = weight;
            }
        });

        const isAssembled = isInstant() || now - start > 350;
        const isPainted = benchWeight > 0.5 ? machineState.isLicensed : isInstant() || now - start > 1300;
        const scrolledOpen = isStill() ? Math.round(machineState.explode) : machineState.explode;
        const openness = lerp(isAssembled ? scrolledOpen : 0.75, machineState.benchOpen, benchWeight);

        paint.uPaint.value = approach("paint", isPainted ? 1 : 0, 2.6, delta);
        const explode = approach("explode", openness, 5, delta);
        const glow = approach("glow", isPainted ? 1 : 0, 3, delta);
        machine.tumbler.rotation.z = approach("spin", machineState.spin, 4, delta);

        if (machineState.jolt !== seenJolt) {
            seenJolt = machineState.jolt;
            current.jolt = isInstant() ? 0 : 1;
        }
        const jolt = approach("jolt", 0, 6, delta) * Math.sin(now / 24) * 0.05;

        const power = approach("power", 1, 1.6, delta);
        scene.environmentIntensity = power * power * lerp(ENVIRONMENT_INTENSITY, OPEN_ENVIRONMENT_INTENSITY, breakdownWeight * (1 - benchWeight));
        keyLight.intensity = KEY_INTENSITY * power;
        machine.lens.emissiveIntensity = glow * 1.35;
        machine.lensLight.intensity = glow * 1.1;

        const middle = (CLOSED_HEIGHTS[0] + 0.2) / 2 + (explode * LAYER_GAP * (LAYER_COUNT - 1)) / 2;
        const slide = narrow.matches ? NARROW_SLIDE : WIDE_SLIDE;
        machine.layers.forEach((layer, index) => {
            const isFocused = machineState.focus === index && benchWeight < 0.5;
            const target = isFocused ? 1 : 0;
            const next = isInstant() ? target : lerp(layerSlide[index], target, 1 - Math.exp(-6 * delta));
            layerSlide[index] = Math.abs(target - next) < 0.0004 ? target : next;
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
        const pixelsPerUnit = size.viewport / viewHeight;
        const zoomOut = 1 / (1 + explode * 0.42);
        machine.group.scale.setScalar((layout.size / pixelsPerUnit / VIEW_SIZE) * 1.32 * zoomOut);
        machine.group.rotation.set(layout.tilt + pointerY * 0.22, pointerX * 0.16, layout.turn + turn + pointerX * 0.35 + jolt);
        isSnapping = false;

        const values = [layout.size, layout.tilt, layout.turn, jolt, breakdownWeight, benchWeight, ...layerSlide, ...Object.values(current)];
        const signature = values.map((value) => value.toFixed(3)).join();
        const shift = `translate3d(${(layout.x - size.width / 2).toFixed(1)}px, 0, 0)`;
        if (signature === previousSignature && shift === previousShift) {
            return;
        }
        if (isStill() && previousShift) {
            fadeFromPreviousStill();
        }
        if (shift !== previousShift) {
            previousShift = shift;
            canvas.style.transform = shift;
        }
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

    const redrawCode = () => {
        drawnCode = "";
    };

    /* Phones drop the 3D memory of a page left in the background, and the studio light has to be built again. */
    const onContextRestored = async () => {
        scene.environment = await loadStudioEnvironment(renderer);
        previousSignature = "";
    };

    applyQuality();
    measure();
    parkOnPhones();
    await renderer.compileAsync(scene, camera);
    start = performance.now();
    document.fonts.load("500 62px 'Martian Mono Variable'").then(redrawCode);

    const visibility = new IntersectionObserver((entries) => setRunning(entries[entries.length - 1].isIntersecting), {
        rootMargin: "80px"
    });
    visibility.observe(holder);
    const layoutChanges = new ResizeObserver(measure);
    if (run) {
        layoutChanges.observe(run);
    }
    canvas.addEventListener("webglcontextrestored", onContextRestored);
    window.addEventListener("resize", measure);
    window.addEventListener("scroll", parkOnPhones, {
        passive: true
    });
    window.addEventListener("pointermove", onPointerMove, {
        passive: true
    });

    return () => {
        setRunning(false);
        visibility.disconnect();
        layoutChanges.disconnect();
        canvas.removeEventListener("webglcontextrestored", onContextRestored);
        window.removeEventListener("resize", measure);
        window.removeEventListener("scroll", parkOnPhones);
        window.removeEventListener("pointermove", onPointerMove);
        ghost.remove();
        renderer.dispose();
    };
};
