import * as THREE from "three";
import { createLayerUniforms, MaterialKit, type LayerUniforms, type SharedUniforms } from "./materials";
import { createBoardTextures, createLatheTexture, createLensTexture } from "./textures";

const SIDE = 3;
const CORNER = 0.52;
const BOLT_OFFSET = SIDE / 2 - 0.34;
const BOLTS: [number, number][] = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
const COVER_THICKNESS = 0.2;

const ALUMINIUM = "#d3d4d3";
const STEEL = "#b9bbbc";
const BRASS = "#f2c06a";
const GOLD = "#ffcb70";
const BLACK_ANODIZED = "#26282a";
const GREEN_ANODIZED = "#0f5a43";

type Finish = THREE.Material | THREE.Material[];
type Position = [number, number, number];

interface Layer {
    group: THREE.Group;
    uniforms: LayerUniforms;
    thickness: number;
}

export interface Machine {
    group: THREE.Group;
    layers: Layer[];
    tumbler: THREE.Group;
    lens: THREE.MeshStandardMaterial;
    lensLight: THREE.PointLight;
    drawCode: (code: string) => void;
}

const roundedRect = <P extends THREE.Path>(path: P, width: number, height: number, radius: number): P => {
    const x = width / 2 - radius;
    const y = height / 2 - radius;
    path.absarc(x, y, radius, 0, Math.PI / 2, false);
    path.absarc(-x, y, radius, Math.PI / 2, Math.PI, false);
    path.absarc(-x, -y, radius, Math.PI, Math.PI * 1.5, false);
    path.absarc(x, -y, radius, Math.PI * 1.5, Math.PI * 2, false);
    path.closePath();
    return path;
};

const circle = <P extends THREE.Path>(path: P, radius: number, x = 0, y = 0): P => {
    path.absarc(x, y, radius, 0, Math.PI * 2, false);
    return path;
};

const hexagon = (radius: number): THREE.Path => {
    return new THREE.Path().setFromPoints(
        Array.from(
            {
                length: 7
            },
            (_, index) => new THREE.Vector2(Math.cos((index * Math.PI) / 3) * radius, Math.sin((index * Math.PI) / 3) * radius),
        ),
    );
};

const keyhole = <P extends THREE.Path>(path: P, grow: number): P => {
    path.absarc(0, 0.26, 0.4 + grow, -Math.PI * 0.34, Math.PI * 1.34, false);
    path.lineTo(-0.34 - grow, -0.72 - grow);
    path.lineTo(0.34 + grow, -0.72 - grow);
    path.closePath();
    return path;
};

const extrude = (shape: THREE.Shape, depth: number, bevel = 0.022): THREE.ExtrudeGeometry => {
    const geometry = new THREE.ExtrudeGeometry(shape, {
        depth: depth - bevel * 2,
        bevelEnabled: true,
        bevelSize: bevel,
        bevelOffset: -bevel,
        bevelThickness: bevel,
        bevelSegments: 5,
        curveSegments: 48
    });
    return geometry.translate(0, 0, bevel);
};

const addMesh = (parent: THREE.Object3D, geometry: THREE.BufferGeometry, material: Finish, position: Position = [0, 0, 0]): THREE.Mesh => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(...position);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
};

const plate = (boltRadius: number, opening?: THREE.Path): THREE.Shape => {
    const shape = roundedRect(new THREE.Shape(), SIDE, SIDE, CORNER);
    for (const [x, y] of BOLTS) {
        shape.holes.push(circle(new THREE.Path(), boltRadius, x * BOLT_OFFSET, y * BOLT_OFFSET));
    }
    if (opening) {
        shape.holes.push(opening);
    }
    return shape;
};

const addBushings = (parent: THREE.Object3D, thickness: number, material: Finish) => {
    const shape = circle(new THREE.Shape(), 0.12);
    shape.holes.push(circle(new THREE.Path(), 0.065));
    const geometry = extrude(shape, thickness + 0.02, 0.01);
    for (const [x, y] of BOLTS) {
        addMesh(parent, geometry, material, [x * BOLT_OFFSET, y * BOLT_OFFSET, -0.004]);
    }
};

const createEtching = (kit: MaterialKit, uniforms: LayerUniforms): { mesh: THREE.Mesh; drawCode: (code: string) => void } => {
    const size = 2048;
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const texture = new THREE.CanvasTexture(canvas);
    texture.anisotropy = 16;
    const material = new THREE.MeshStandardMaterial({
        color: "#d9dcd8",
        metalness: 0.75,
        roughness: 0.62,
        alphaMap: texture,
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -2
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(SIDE, SIDE), kit.finish(material, uniforms));
    mesh.receiveShadow = true;

    const drawCode = (code: string) => {
        const context = canvas.getContext("2d");
        if (!context) {
            return;
        }
        context.fillStyle = "#000000";
        context.fillRect(0, 0, size, size);
        context.fillStyle = "#ffffff";
        context.textAlign = "center";
        context.textBaseline = "middle";
        context.font = "500 76px 'Martian Mono Variable', monospace";
        context.fillText(code, size / 2, size * 0.872, size * 0.66);
        context.fillStyle = "#b4b4b4";
        context.font = "500 27px 'Martian Mono Variable', monospace";
        context.fillText("DK DEVELOPMENT   2021–2026", size / 2, size * 0.105);
        texture.needsUpdate = true;
    };

    return {
        mesh,
        drawCode
    };
};

const createLayer = (thickness: number): Layer => ({
    group: new THREE.Group(),
    uniforms: createLayerUniforms(),
    thickness
});

const buildCover = (kit: MaterialKit): { layer: Layer; drawCode: (code: string) => void } => {
    const layer = createLayer(COVER_THICKNESS);
    const { group, uniforms } = layer;
    const body = [kit.blastedMetal(uniforms, ALUMINIUM, 0.46, GREEN_ANODIZED), kit.machinedMetal(uniforms, ALUMINIUM, 0.24, GREEN_ANODIZED)];
    const brass = [kit.blastedMetal(uniforms, STEEL, 0.34, BRASS), kit.machinedMetal(uniforms, STEEL, 0.16, BRASS)];
    const steel = kit.machinedMetal(uniforms, STEEL, 0.28);
    const dark = kit.machinedMetal(uniforms, "#141515", 0.6);

    addMesh(group, extrude(plate(0.17, keyhole(new THREE.Path(), 0.07)), COVER_THICKNESS, 0.03), body);
    const escutcheon = keyhole(new THREE.Shape(), 0.068);
    escutcheon.holes.push(keyhole(new THREE.Path(), 0));
    addMesh(group, extrude(escutcheon, COVER_THICKNESS + 0.022, 0.014), brass);

    const head = circle(new THREE.Shape(), 0.152);
    head.holes.push(hexagon(0.074));
    const headGeometry = extrude(head, 0.13, 0.016);
    for (const [x, y] of BOLTS) {
        const bolt = addMesh(group, headGeometry, steel, [x * BOLT_OFFSET, y * BOLT_OFFSET, 0.045]);
        bolt.rotation.z = x * 0.7 + y * 0.4;
        addMesh(group, new THREE.CircleGeometry(0.17, 40), dark, [x * BOLT_OFFSET, y * BOLT_OFFSET, 0.05]);
    }

    const etching = createEtching(kit, uniforms);
    etching.mesh.position.z = COVER_THICKNESS + 0.001;
    group.add(etching.mesh);

    return {
        layer,
        drawCode: etching.drawCode
    };
};

const buildPayment = (kit: MaterialKit): Layer => {
    const layer = createLayer(0.16);
    const { group, uniforms } = layer;
    const carrier = [kit.blastedMetal(uniforms, BLACK_ANODIZED, 0.55), kit.machinedMetal(uniforms, BLACK_ANODIZED, 0.36)];
    const gold = [kit.blastedMetal(uniforms, STEEL, 0.3, GOLD), kit.machinedMetal(uniforms, STEEL, 0.18, GOLD)];
    addMesh(group, extrude(plate(0.12, circle(new THREE.Path(), 0.6)), 0.12), carrier);
    addBushings(group, 0.12, kit.machinedMetal(uniforms, STEEL, 0.3));

    const padHeight = 0.62;
    const pad = extrude(roundedRect(new THREE.Shape(), 0.52, padHeight, 0.05), 0.04, 0.009);
    for (const column of [-1, 1]) {
        for (const row of [-1, 0, 1]) {
            addMesh(group, pad, gold, [column * 0.91, row * (padHeight + 0.035), 0.118]);
        }
    }
    const center = roundedRect(new THREE.Shape(), 1.23, padHeight * 3 + 0.07, 0.05);
    center.holes.push(circle(new THREE.Path(), 0.6));
    addMesh(group, extrude(center, 0.04, 0.009), gold, [0, 0, 0.118]);
    return layer;
};

const buildLicense = (kit: MaterialKit): { layer: Layer; tumbler: THREE.Group; lens: THREE.MeshStandardMaterial; lensLight: THREE.PointLight } => {
    const layer = createLayer(0.26);
    const { group, uniforms } = layer;
    const steel = kit.machinedMetal(uniforms, STEEL, 0.2);
    const well = kit.blastedMetal(uniforms, "#3b3d3e", 0.6);
    addMesh(group, extrude(plate(0.12, circle(new THREE.Path(), 1.13)), 0.26, 0.026), [kit.blastedMetal(uniforms, ALUMINIUM, 0.44), kit.machinedMetal(uniforms, ALUMINIUM, 0.26)]);
    addMesh(group, extrude(circle(new THREE.Shape(), 1.15), 0.05, 0.005), well, [0, 0, 0.01]);
    addBushings(group, 0.26, kit.machinedMetal(uniforms, BRASS, 0.3));

    const tumbler = new THREE.Group();
    const ring = new THREE.Shape();
    const steps = 96 * 4;
    ring.setFromPoints(
        Array.from(
            {
                length: steps
            },
            (_, index) => {
                const angle = (index / steps) * Math.PI * 2;
                const radius = index % 4 < 2 ? 1.09 : 1.06;
                return new THREE.Vector2(Math.cos(angle) * radius, Math.sin(angle) * radius);
            },
        ),
    );
    ring.holes.push(circle(new THREE.Path(), 0.74));
    const turned = kit.machinedMetal(uniforms, STEEL, 0.3, BRASS);
    turned.bumpMap = createLatheTexture(SIDE);
    turned.bumpScale = 0.5;
    addMesh(tumbler, extrude(ring, 0.17, 0.012), [turned, kit.machinedMetal(uniforms, STEEL, 0.24, BRASS)], [0, 0, 0.055]);
    const pin = new THREE.CylinderGeometry(0.045, 0.045, 0.05, 28).rotateX(Math.PI / 2);
    for (let index = 0; index < 12; index += 1) {
        const angle = (index / 12) * Math.PI * 2;
        addMesh(tumbler, pin, steel, [Math.cos(angle) * 0.9, Math.sin(angle) * 0.9, 0.22]);
    }
    group.add(tumbler);

    const bezel = circle(new THREE.Shape(), 0.72);
    bezel.holes.push(circle(new THREE.Path(), 0.6));
    addMesh(group, extrude(bezel, 0.15, 0.014), kit.machinedMetal(uniforms, "#2b2d2e", 0.3), [0, 0, 0.055]);
    const lens = new THREE.MeshPhysicalMaterial({
        color: "#04120d",
        roughness: 0.12,
        clearcoat: 1,
        clearcoatRoughness: 0.03,
        emissive: "#ffffff",
        emissiveMap: createLensTexture(),
        emissiveIntensity: 0
    });
    const dome = new THREE.SphereGeometry(1.4, 64, 24, 0, Math.PI * 2, 0, Math.asin(0.6 / 1.4)).rotateX(Math.PI / 2);
    const uv = dome.getAttribute("uv");
    const vertex = dome.getAttribute("position");
    for (let index = 0; index < uv.count; index += 1) {
        uv.setXY(index, vertex.getX(index) / 1.2 + 0.5, vertex.getY(index) / 1.2 + 0.5);
    }
    addMesh(group, dome, lens, [0, 0, 0.16 - Math.sqrt(1.4 ** 2 - 0.6 ** 2)]);
    const lensLight = new THREE.PointLight("#7dffc9", 0, 3, 2);
    lensLight.position.set(0, 0, 0.6);
    group.add(lensLight);

    return {
        layer,
        tumbler,
        lens,
        lensLight
    };
};

const buildDelivery = (kit: MaterialKit): Layer => {
    const layer = createLayer(0.2);
    const { group, uniforms } = layer;
    const textures = createBoardTextures(SIDE);
    const surface = kit.finish(
        new THREE.MeshPhysicalMaterial({
            map: textures.color,
            bumpMap: textures.height,
            bumpScale: 1.4,
            roughness: 0.42,
            clearcoat: 0.55,
            clearcoatRoughness: 0.28
        }),
        uniforms,
    );
    const edge = kit.finish(
        new THREE.MeshStandardMaterial({
            color: "#5b5b3e",
            roughness: 0.8
        }),
        uniforms,
    );
    const resin = kit.finish(
        new THREE.MeshStandardMaterial({
            color: "#141516",
            roughness: 0.62
        }),
        uniforms,
    );
    const ceramic = kit.finish(
        new THREE.MeshStandardMaterial({
            color: "#8c7458",
            roughness: 0.55
        }),
        uniforms,
    );
    const tin = kit.machinedMetal(uniforms, "#cfd0cf", 0.34);
    const lid = [kit.blastedMetal(uniforms, "#b4b6b6", 0.4), kit.machinedMetal(uniforms, "#b4b6b6", 0.3)];

    addMesh(group, extrude(plate(0.12), 0.08, 0.006), [surface, edge]);
    addBushings(group, 0.08, kit.machinedMetal(uniforms, GOLD, 0.3));
    addMesh(group, extrude(roundedRect(new THREE.Shape(), 1.12, 1.12, 0.03), 0.045, 0.006), resin, [0, 0, 0.08]);
    addMesh(group, extrude(roundedRect(new THREE.Shape(), 0.84, 0.84, 0.05), 0.07, 0.014), lid, [0, 0, 0.12]);

    const addChip = (x: number, y: number, width: number, height: number) => {
        addMesh(group, extrude(roundedRect(new THREE.Shape(), width, height, 0.015), 0.07, 0.008), resin, [x, y, 0.09]);
        const legs = Math.floor(height / 0.055);
        const leg = new THREE.BoxGeometry(width + 0.09, 0.022, 0.018);
        for (let index = 0; index < legs; index += 1) {
            addMesh(group, leg, tin, [x, y + (index - (legs - 1) / 2) * 0.052, 0.092]);
        }
    };
    addChip(-1.08, 0.36, 0.3, 0.44);
    addChip(-1.08, -0.36, 0.3, 0.44);
    addChip(1.08, 0.1, 0.32, 0.72);

    const capacitor = new THREE.BoxGeometry(0.075, 0.05, 0.045);
    const terminal = new THREE.BoxGeometry(0.022, 0.053, 0.048);
    const addCapacitor = (x: number, y: number) => {
        addMesh(group, capacitor, ceramic, [x, y, 0.102]);
        addMesh(group, terminal, tin, [x - 0.043, y, 0.102]);
        addMesh(group, terminal, tin, [x + 0.043, y, 0.102]);
    };
    for (let index = 0; index < 9; index += 1) {
        addCapacitor(-0.64 + index * 0.16, 0.78);
        addCapacitor(-0.64 + index * 0.16, -0.78);
        if (index % 2 === 0) {
            addCapacitor(-0.64 + index * 0.16, 1.02);
        }
    }
    const canBody = new THREE.CylinderGeometry(0.115, 0.115, 0.2, 40).rotateX(Math.PI / 2);
    for (const x of [-0.42, 0, 0.42]) {
        addMesh(group, canBody, tin, [x, -1.12, 0.18]);
    }
    return layer;
};

const buildServer = (kit: MaterialKit): Layer => {
    const layer = createLayer(0.52);
    const { group, uniforms } = layer;
    addMesh(group, extrude(plate(0.12), 0.2, 0.026), [kit.blastedMetal(uniforms, ALUMINIUM, 0.44), kit.machinedMetal(uniforms, ALUMINIUM, 0.26)]);
    addBushings(group, 0.2, kit.machinedMetal(uniforms, BRASS, 0.3));
    const black = [kit.blastedMetal(uniforms, BLACK_ANODIZED, 0.5), kit.machinedMetal(uniforms, "#3a3d3f", 0.34)];
    addMesh(group, extrude(roundedRect(new THREE.Shape(), 1.9, 2.5, 0.06), 0.07, 0.01), black, [0, 0, 0.19]);
    const fin = extrude(roundedRect(new THREE.Shape(), 0.034, 2.42, 0.012), 0.28, 0.006);
    for (let index = 0; index < 21; index += 1) {
        addMesh(group, fin, black, [-0.88 + index * 0.088, 0, 0.24]);
    }
    return layer;
};

export const buildMachine = (shared: SharedUniforms): Machine => {
    const kit = new MaterialKit(shared);
    const cover = buildCover(kit);
    const license = buildLicense(kit);
    const layers = [cover.layer, buildPayment(kit), license.layer, buildDelivery(kit), buildServer(kit)];
    const group = new THREE.Group();
    group.add(...layers.map((layer) => layer.group));

    return {
        group,
        layers,
        tumbler: license.tumbler,
        lens: license.lens,
        lensLight: license.lensLight,
        drawCode: cover.drawCode
    };
};
