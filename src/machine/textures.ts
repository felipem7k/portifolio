import * as THREE from "three";

const createCanvasTexture = (size: number, draw: (context: CanvasRenderingContext2D, size: number) => void): THREE.CanvasTexture => {
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const context = canvas.getContext("2d");
    if (context) {
        draw(context, size);
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.anisotropy = 8;
    return texture;
};

const fillWithNoise = (context: CanvasRenderingContext2D, size: number, low: number, high: number) => {
    const image = context.createImageData(size, size);
    for (let index = 0; index < image.data.length; index += 4) {
        const shade = low + Math.random() * (high - low);
        image.data[index] = shade;
        image.data[index + 1] = shade;
        image.data[index + 2] = shade;
        image.data[index + 3] = 255;
    }
    context.putImageData(image, 0, 0);
};

const repeat = (texture: THREE.CanvasTexture, times: number): THREE.CanvasTexture => {
    texture.wrapS = THREE.RepeatWrapping;
    texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(times, times);
    return texture;
};

export const createBlastedTexture = (): THREE.CanvasTexture => {
    return repeat(createCanvasTexture(512, (context, size) => fillWithNoise(context, size, 60, 200)), 1.6);
};

/* Large, faint patches: a surface that was handled never reflects evenly. */
export const createWearTexture = (): THREE.CanvasTexture => {
    const texture = createCanvasTexture(512, (context, size) => {
        const small = document.createElement("canvas");
        small.width = 12;
        small.height = 12;
        const smallContext = small.getContext("2d");
        if (smallContext) {
            fillWithNoise(smallContext, 12, 232, 255);
        }
        context.imageSmoothingQuality = "high";
        context.drawImage(small, 0, 0, size, size);
        context.globalAlpha = 0.12;
        context.strokeStyle = "#ffffff";
        context.lineWidth = 0.7;
        for (let index = 0; index < 70; index += 1) {
            const x = Math.random() * size;
            const y = Math.random() * size;
            context.beginPath();
            context.moveTo(x, y);
            context.lineTo(x + (Math.random() - 0.5) * 120, y + (Math.random() - 0.5) * 60);
            context.stroke();
        }
    });
    texture.wrapS = THREE.MirroredRepeatWrapping;
    texture.wrapT = THREE.MirroredRepeatWrapping;
    texture.repeat.set(0.33, 0.33);
    return texture;
};

const planar = (texture: THREE.CanvasTexture, side: number): THREE.CanvasTexture => {
    texture.repeat.set(1 / side, 1 / side);
    texture.offset.set(0.5, 0.5);
    return texture;
};

export const createLatheTexture = (side: number): THREE.CanvasTexture => {
    return planar(
        createCanvasTexture(1024, (context, size) => {
            context.fillStyle = "#808080";
            context.fillRect(0, 0, size, size);
            for (let radius = 1; radius < size / 2; radius += 1.4) {
                const shade = Math.round(90 + Math.random() * 90);
                context.strokeStyle = `rgb(${shade}, ${shade}, ${shade})`;
                context.lineWidth = 1.4;
                context.beginPath();
                context.arc(size / 2, size / 2, radius, 0, Math.PI * 2);
                context.stroke();
            }
        }),
        side,
    );
};

export const createLensTexture = (): THREE.CanvasTexture => {
    const texture = createCanvasTexture(512, (context, size) => {
        const middle = size / 2;
        const glow = context.createRadialGradient(middle, middle, 0, middle, middle, middle);
        glow.addColorStop(0, "#0b2a20");
        glow.addColorStop(0.45, "#1a5f49");
        glow.addColorStop(0.74, "#62d6a6");
        glow.addColorStop(0.84, "#e4fff4");
        glow.addColorStop(0.92, "#7fe6ba");
        glow.addColorStop(1, "#0c3024");
        context.fillStyle = glow;
        context.fillRect(0, 0, size, size);
        context.strokeStyle = "rgba(3, 24, 18, 0.5)";
        context.lineWidth = 2;
        for (let radius = 30; radius < 190; radius += 11) {
            context.beginPath();
            context.arc(middle, middle, radius, 0, Math.PI * 2);
            context.stroke();
        }
    });
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
};

export const createShadowTexture = (): THREE.CanvasTexture => {
    return createCanvasTexture(256, (context, size) => {
        context.filter = "blur(22px)";
        context.fillStyle = "#000000";
        context.beginPath();
        context.roundRect(size * 0.2, size * 0.2, size * 0.6, size * 0.6, size * 0.1);
        context.fill();
    });
};

interface BoardTextures {
    color: THREE.CanvasTexture;
    height: THREE.CanvasTexture;
}

const BOARD_RESOLUTION = 2048;

const drawTraces = (context: CanvasRenderingContext2D, strokeStyle: string, width: number) => {
    const middle = BOARD_RESOLUTION / 2;
    const chip = 390;
    const reach = 930;
    context.strokeStyle = strokeStyle;
    context.lineWidth = width;
    context.lineJoin = "round";
    for (let side = 0; side < 4; side += 1) {
        context.save();
        context.translate(middle, middle);
        context.rotate((side * Math.PI) / 2);
        for (let index = -15; index <= 15; index += 1) {
            const start = index * 22;
            const spread = index * (38 + (side % 2) * 8);
            const bend = chip + 60 + Math.abs(index) * 13;
            const end = reach - ((index * index * 7 + side * 61) % 260);
            context.beginPath();
            context.moveTo(start, chip);
            context.lineTo(start, bend);
            context.lineTo(spread, bend + Math.abs(spread - start));
            context.lineTo(spread, Math.max(end, bend + Math.abs(spread - start) + 20));
            context.stroke();
        }
        context.restore();
    }
};

const drawVias = (context: CanvasRenderingContext2D, ring: string, hole: string) => {
    for (let index = 0; index < 240; index += 1) {
        const x = 110 + ((index * 797) % (BOARD_RESOLUTION - 220));
        const y = 110 + ((index * 1321) % (BOARD_RESOLUTION - 220));
        context.fillStyle = ring;
        context.beginPath();
        context.arc(x, y, 8, 0, Math.PI * 2);
        context.fill();
        context.fillStyle = hole;
        context.beginPath();
        context.arc(x, y, 3.6, 0, Math.PI * 2);
        context.fill();
    }
};

export const createBoardTextures = (side: number): BoardTextures => {
    const color = createCanvasTexture(BOARD_RESOLUTION, (context, size) => {
        context.fillStyle = "#06281e";
        context.fillRect(0, 0, size, size);
        drawTraces(context, "#0d4232", 10);
        drawVias(context, "#b98f47", "#0a0d0b");
        context.fillStyle = "rgba(226, 232, 226, 0.85)";
        context.font = "500 34px 'Martian Mono Variable', monospace";
        context.fillText("ENTREGA / PAINEL", 250, 1880);
        context.font = "500 24px 'Martian Mono Variable', monospace";
        for (let index = 0; index < 12; index += 1) {
            context.fillText(`C${index + 10}`, 300 + (index % 6) * 270, index < 6 ? 235 : 1800);
        }
    });
    color.colorSpace = THREE.SRGBColorSpace;

    const height = createCanvasTexture(BOARD_RESOLUTION, (context, size) => {
        context.fillStyle = "#606060";
        context.fillRect(0, 0, size, size);
        drawTraces(context, "#b0b0b0", 10);
        drawVias(context, "#c8c8c8", "#000000");
    });

    return {
        color: planar(color, side),
        height: planar(height, side)
    };
};
