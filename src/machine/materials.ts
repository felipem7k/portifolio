import * as THREE from "three";
import studioUrl from "../assets/studio.webp";
import { createBlastedTexture, createWearTexture } from "./textures";

const STUDIO_PEAK = 24;

export interface SharedUniforms {
    uPaint: THREE.IUniform<number>;
}

export interface LayerUniforms {
    uGap: THREE.IUniform<number>;
    uLayerInverse: THREE.IUniform<THREE.Matrix4>;
}

export const createLayerUniforms = (): LayerUniforms => ({
    uGap: {
        value: 10
    },
    uLayerInverse: {
        value: new THREE.Matrix4()
    }
});

const VERTEX_HEAD = `
#include <common>
uniform mat4 uLayerInverse;
varying vec3 vLayerPosition;
varying vec3 vLayerNormal;
`;

const VERTEX_BODY = `
#include <begin_vertex>
vLayerPosition = (uLayerInverse * modelMatrix * vec4(position, 1.0)).xyz;
vLayerNormal = mat3(uLayerInverse * modelMatrix) * normal;
`;

/* The plate above blocks the studio light. The closer it is and the deeper under it a point sits, the darker the point gets. */
const FRAGMENT_HEAD = `
#include <common>
uniform float uGap;
varying vec3 vLayerPosition;
varying vec3 vLayerNormal;
float layerOcclusion() {
    vec2 corner = abs(vLayerPosition.xy) - vec2(0.98);
    float inside = 0.52 - length(max(corner, 0.0)) - min(max(corner.x, corner.y), 0.0);
    float cover = 1.0 - exp(-max(inside, 0.0) * 1.9 / (uGap + 0.12));
    float facing = smoothstep(-0.2, 0.6, normalize(vLayerNormal).z);
    return 1.0 - 0.93 * cover * facing * exp(-uGap * 1.25);
}
`;

const FRAGMENT_LIGHT = `
#include <aomap_fragment>
float occlusion = layerOcclusion();
reflectedLight.indirectDiffuse *= occlusion;
reflectedLight.indirectSpecular *= occlusion;
reflectedLight.directSpecular *= mix(occlusion, 1.0, 0.35);
`;

const PAINT_HEAD = `
uniform float uPaint;
uniform vec3 uPaintColor;
float paintFront() {
    float along = (vLayerPosition.x + vLayerPosition.y * 0.55 + sin(vLayerPosition.y * 3.1) * 0.04) / 5.2 + 0.5;
    return uPaint * 1.12 - 0.06 - along;
}
`;

export class MaterialKit {
    private readonly blasted = createBlastedTexture();
    private readonly wear = createWearTexture();
    private readonly shared: SharedUniforms;

    constructor(shared: SharedUniforms) {
        this.shared = shared;
    }

    /* paint: the anodized color that sweeps over the bare metal as uPaint goes from 0 to 1. */
    finish<M extends THREE.MeshStandardMaterial>(material: M, layer: LayerUniforms, paint?: string): M {
        const shared = this.shared;
        material.onBeforeCompile = (shader) => {
            shader.uniforms.uGap = layer.uGap;
            shader.uniforms.uLayerInverse = layer.uLayerInverse;
            shader.vertexShader = shader.vertexShader.replace("#include <common>", VERTEX_HEAD).replace("#include <begin_vertex>", VERTEX_BODY);
            shader.fragmentShader = shader.fragmentShader.replace("#include <common>", FRAGMENT_HEAD + (paint ? PAINT_HEAD : "")).replace("#include <aomap_fragment>", FRAGMENT_LIGHT);
            if (!paint) {
                return;
            }
            shader.uniforms.uPaint = shared.uPaint;
            shader.uniforms.uPaintColor = {
                value: new THREE.Color(paint)
            };
            shader.fragmentShader = shader.fragmentShader
                .replace("#include <color_fragment>", "#include <color_fragment>\ndiffuseColor.rgb = mix(diffuseColor.rgb, uPaintColor, smoothstep(0.0, 0.02, paintFront()));")
                .replace(
                    "#include <emissivemap_fragment>",
                    "#include <emissivemap_fragment>\nfloat edge = 1.0 - smoothstep(0.0, 0.014, abs(paintFront()));\ntotalEmissiveRadiance += vec3(1.5, 1.15, 0.6) * edge * step(0.002, uPaint) * step(uPaint, 0.998);",
                );
        };
        material.customProgramCacheKey = () => (paint ? "painted" : "plain");
        return material;
    }

    blastedMetal(layer: LayerUniforms, color: string, roughness: number, paint?: string): THREE.MeshStandardMaterial {
        const material = new THREE.MeshStandardMaterial({
            color,
            metalness: 1,
            roughness,
            roughnessMap: this.wear,
            bumpMap: this.blasted,
            bumpScale: 0.22
        });
        return this.finish(material, layer, paint);
    }

    machinedMetal(layer: LayerUniforms, color: string, roughness: number, paint?: string): THREE.MeshStandardMaterial {
        const material = new THREE.MeshStandardMaterial({
            color,
            metalness: 1,
            roughness,
            roughnessMap: this.wear
        });
        return this.finish(material, layer, paint);
    }
}

/* The studio is a real HDR photo (Poly Haven, CC0) squeezed into 8 bits with a fourth root, so the bright lamps survive in a small file. */
export const loadStudioEnvironment = async (renderer: THREE.WebGLRenderer): Promise<THREE.Texture> => {
    const image = new Image();
    image.src = studioUrl;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = image.width;
    canvas.height = image.height;
    const context = canvas.getContext("2d");
    if (!context) {
        throw new Error("2D canvas is not available");
    }
    context.drawImage(image, 0, 0);
    const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
    const light = new Float32Array(data.length);
    for (let index = 0; index < data.length; index += 1) {
        light[index] = index % 4 === 3 ? 1 : (data[index] / 255) ** 4 * STUDIO_PEAK;
    }

    const texture = new THREE.DataTexture(light, canvas.width, canvas.height, THREE.RGBAFormat, THREE.FloatType);
    texture.mapping = THREE.EquirectangularReflectionMapping;
    texture.flipY = true;
    texture.magFilter = THREE.LinearFilter;
    texture.minFilter = THREE.LinearFilter;
    texture.needsUpdate = true;

    const generator = new THREE.PMREMGenerator(renderer);
    const environment = generator.fromEquirectangular(texture).texture;
    generator.dispose();
    texture.dispose();
    return environment;
};
