import * as THREE from "three";
import { buildMachine } from "./buildMachine";
import { LAYER_COUNT } from "./machineState";
import { loadStudioEnvironment, type SharedUniforms } from "./materials";
import { lerp } from "./math";
import { POSES } from "./poses";
import { createShadowTexture } from "./textures";

export interface MachineLook {
    /* Side of the square the machine fits in, and the height it is seen from, both in pixels. */
    size: number;
    viewport: number;
    tilt: number;
    lean: number;
    turn: number;
    explode: number;
    slides: number[];
    reach: number;
    paint: number;
    glow: number;
    power: number;
    spin: number;
    /* 0 on the dark sections, 1 on the light one, which needs more light and a shadow on the floor. */
    daylight: number;
    code: string;
}

export interface MachineScene {
    scene: THREE.Scene;
    camera: THREE.PerspectiveCamera;
    resize: (width: number, height: number, viewport: number) => void;
    setShadowSize: (size: number) => void;
    rebuildLight: () => Promise<void>;
    redrawCode: () => void;
    render: (look: MachineLook) => void;
}

export const DISPLAY_CODE = "FELIPE MACHADO";
const CLOSED_HEIGHTS = [1.18, 1.0, 0.73, 0.525, 0];
const LAYER_GAP = 0.92;
const VIEW_SIZE = 5.2;
const CAMERA_DISTANCE = 15;
const VIEW_HEIGHT = 2 * CAMERA_DISTANCE * Math.tan(THREE.MathUtils.degToRad(10));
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

export const createMachineScene = async (renderer: THREE.WebGLRenderer): Promise<MachineScene> => {
    renderer.toneMapping = THREE.AgXToneMapping;
    renderer.toneMappingExposure = 1.35;
    renderer.shadowMap.type = THREE.VSMShadowMap;

    const scene = new THREE.Scene();
    scene.environment = await loadStudioEnvironment(renderer);
    scene.environmentRotation.set(0, 0.6, 0);
    const keyLight = addKeyLight(scene);
    const camera = new THREE.PerspectiveCamera(20, 1, 0.1, 60);
    camera.position.z = CAMERA_DISTANCE;

    const paint: SharedUniforms = {
        uPaint: {
            value: 0
        }
    };
    const machine = buildMachine(paint);
    const floorShadow = createFloorShadow();
    machine.group.add(floorShadow);
    scene.add(machine.group);
    let drawnCode = "";

    const resize = (width: number, height: number, viewport: number) => {
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        camera.fov = THREE.MathUtils.radToDeg(2 * Math.atan((VIEW_HEIGHT * height) / viewport / 2 / CAMERA_DISTANCE));
        camera.updateProjectionMatrix();
    };

    const setShadowSize = (size: number) => {
        renderer.shadowMap.enabled = size > 0;
        keyLight.castShadow = size > 0;
        if (size === 0) {
            return;
        }
        keyLight.shadow.mapSize.set(size, size);
        keyLight.shadow.map?.dispose();
        keyLight.shadow.map = null;
    };

    const rebuildLight = async () => {
        scene.environment = await loadStudioEnvironment(renderer);
    };

    const redrawCode = () => {
        drawnCode = "";
    };

    const render = (look: MachineLook) => {
        const { explode, power, glow, daylight } = look;
        paint.uPaint.value = look.paint;
        machine.tumbler.rotation.z = look.spin;
        scene.environmentIntensity = power * power * lerp(ENVIRONMENT_INTENSITY, OPEN_ENVIRONMENT_INTENSITY, daylight);
        keyLight.intensity = KEY_INTENSITY * power;
        machine.lens.emissiveIntensity = glow * 1.35;
        machine.lensLight.intensity = glow * 1.1;

        const middle = (CLOSED_HEIGHTS[0] + 0.2) / 2 + (explode * LAYER_GAP * (LAYER_COUNT - 1)) / 2;
        machine.layers.forEach((layer, index) => {
            const slide = look.slides[index] * look.reach;
            layer.group.position.z = CLOSED_HEIGHTS[index] + explode * LAYER_GAP * (LAYER_COUNT - 1 - index) - middle;
            layer.group.position.x = -slide * Math.cos(POSES.breakdown.turn);
            layer.group.position.y = slide * Math.sin(POSES.breakdown.turn);
        });
        floorShadow.position.z = machine.layers[LAYER_COUNT - 1].group.position.z - 0.12;
        floorShadow.material.opacity = 0.48 * daylight;

        if (look.code !== drawnCode) {
            drawnCode = look.code;
            machine.drawCode(look.code);
        }

        const pixelsPerUnit = look.viewport / VIEW_HEIGHT;
        const zoomOut = 1 / (1 + explode * 0.42);
        machine.group.scale.setScalar((look.size / pixelsPerUnit / VIEW_SIZE) * 1.32 * zoomOut);
        machine.group.rotation.set(look.tilt, look.lean, look.turn);
        machine.group.updateMatrixWorld();
        machine.layers.forEach((layer, index) => {
            const above = machine.layers[index - 1];
            layer.uniforms.uLayerInverse.value.copy(layer.group.matrixWorld).invert();
            layer.uniforms.uGap.value = above ? Math.max(0, above.group.position.z - layer.group.position.z - layer.thickness) : 100;
        });
        renderer.render(scene, camera);
    };

    return {
        scene,
        camera,
        resize,
        setShadowSize,
        rebuildLight,
        redrawCode,
        render
    };
};
