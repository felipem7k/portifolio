import { useSyncExternalStore } from "react";

export type SoundName = "tap" | "tick" | "stamp" | "plug" | "issue" | "unlock" | "deny" | "revoke" | "open";

interface Strike {
    /* Pitch, loudness and ring time of the struck piece. */
    pitch: number;
    gain: number;
    ring: number;
    delay?: number;
    /* 0 is a dull block, 1 is a bright metal plate. */
    brightness?: number;
    /* Loudness of the contact itself, the short "k" before the ring. */
    contact?: number;
}

const STORAGE_KEY = "sound";
const VOLUME = 0.5;

/* How the overtones of a metal plate are spread. They don't line up like the ones of a string, and that is what makes it sound like metal. */
const PLATE_OVERTONES = [1, 2.76, 5.4, 8.93];

const RECIPES: Record<SoundName, Strike[]> = {
    tap: [
        {
            pitch: 1450,
            gain: 0.05,
            ring: 0.035,
            brightness: 0.2,
            contact: 0.16
        }
    ],
    tick: [
        {
            pitch: 2300,
            gain: 0.05,
            ring: 0.05,
            brightness: 0.35,
            contact: 0.09
        }
    ],
    stamp: [
        {
            pitch: 92,
            gain: 0.5,
            ring: 0.13,
            contact: 0.3
        },
        {
            pitch: 760,
            gain: 0.06,
            ring: 0.2,
            brightness: 0.8,
            delay: 0.008
        }
    ],
    plug: [
        {
            pitch: 520,
            gain: 0.12,
            ring: 0.05,
            contact: 0.3
        },
        {
            pitch: 980,
            gain: 0.09,
            ring: 0.09,
            brightness: 0.5,
            contact: 0.24,
            delay: 0.07
        }
    ],
    issue: [
        {
            pitch: 660,
            gain: 0.1,
            ring: 0.7,
            brightness: 0.6,
            contact: 0.16
        },
        {
            pitch: 990,
            gain: 0.09,
            ring: 1,
            brightness: 0.6,
            delay: 0.11
        }
    ],
    unlock: [
        {
            pitch: 180,
            gain: 0.4,
            ring: 0.09,
            contact: 0.4
        },
        {
            pitch: 240,
            gain: 0.36,
            ring: 0.12,
            contact: 0.4,
            delay: 0.13
        },
        {
            pitch: 660,
            gain: 0.09,
            ring: 1.1,
            brightness: 0.7,
            delay: 0.24
        },
        {
            pitch: 1320,
            gain: 0.05,
            ring: 1.4,
            brightness: 0.7,
            delay: 0.3
        }
    ],
    deny: [
        {
            pitch: 118,
            gain: 0.5,
            ring: 0.1,
            contact: 0.3
        },
        {
            pitch: 104,
            gain: 0.5,
            ring: 0.14,
            contact: 0.3,
            delay: 0.12
        }
    ],
    revoke: [
        {
            pitch: 620,
            gain: 0.1,
            ring: 0.3,
            brightness: 0.4,
            contact: 0.14
        },
        {
            pitch: 310,
            gain: 0.16,
            ring: 0.5,
            brightness: 0.3,
            delay: 0.13
        }
    ],
    open: [
        {
            pitch: 70,
            gain: 0.5,
            ring: 0.5,
            contact: 0.12
        },
        {
            pitch: 440,
            gain: 0.05,
            ring: 1.6,
            brightness: 0.6,
            delay: 0.05
        }
    ]
};

/* Storage is blocked in some private windows and embedded pages. The site works the same, it just doesn't remember. */
const readSetting = (): boolean => {
    try {
        return localStorage.getItem(STORAGE_KEY) !== "off";
    } catch {
        return true;
    }
};

const saveSetting = (value: boolean): void => {
    try {
        localStorage.setItem(STORAGE_KEY, value ? "on" : "off");
    } catch {
        return;
    }
};

const listeners = new Set<() => void>();
let isOn = readSetting();
let audio: AudioContext | undefined;
let output: GainNode | undefined;
let noise: AudioBuffer | undefined;

/* Browsers only allow sound after the visitor touches the page, so this runs on the first click. */
const wakeUp = (): void => {
    if (!isOn) {
        return;
    }
    if (audio) {
        void audio.resume();
        return;
    }
    audio = new AudioContext();
    output = audio.createGain();
    output.gain.value = VOLUME;
    output.connect(audio.destination);
    noise = audio.createBuffer(1, audio.sampleRate * 0.02, audio.sampleRate);
    const samples = noise.getChannelData(0);
    for (let index = 0; index < samples.length; index += 1) {
        samples[index] = (Math.random() * 2 - 1) * (1 - index / samples.length) ** 3;
    }
};

const ring = (context: AudioContext, target: AudioNode, strike: Strike) => {
    const start = context.currentTime + (strike.delay ?? 0);
    const brightness = strike.brightness ?? 0;
    PLATE_OVERTONES.forEach((ratio, index) => {
        const level = strike.gain * (index === 0 ? 1 : brightness * 0.5 ** index);
        const frequency = strike.pitch * ratio;
        if (level < 0.002 || frequency > 15000) {
            return;
        }
        const length = strike.ring / (1 + index * 0.7);
        const tone = context.createOscillator();
        const fade = context.createGain();
        tone.frequency.value = frequency;
        fade.gain.setValueAtTime(level, start);
        fade.gain.exponentialRampToValueAtTime(0.0001, start + length);
        tone.connect(fade).connect(target);
        tone.start(start);
        tone.stop(start + length);
    });
    if (!strike.contact || !noise) {
        return;
    }
    const hit = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const level = context.createGain();
    hit.buffer = noise;
    filter.type = "bandpass";
    filter.frequency.value = Math.min(6000, Math.max(900, strike.pitch * 2.4));
    level.gain.value = strike.contact;
    hit.connect(filter).connect(level).connect(target);
    hit.start(start);
};

export const playSound = (name: SoundName): void => {
    if (!isOn || !audio || !output || audio.state !== "running") {
        return;
    }
    for (const strike of RECIPES[name]) {
        ring(audio, output, strike);
    }
};

export const toggleSound = (): void => {
    isOn = !isOn;
    saveSetting(isOn);
    if (isOn) {
        wakeUp();
    }
    listeners.forEach((listener) => listener());
};

export const useSoundSetting = (): boolean => {
    return useSyncExternalStore(
        (listener) => {
            listeners.add(listener);
            return () => listeners.delete(listener);
        },
        () => isOn,
    );
};

/* Everything that can be pressed clicks. Pieces with a voice of their own are marked with data-sound="own". */
export const listenForTaps = (): (() => void) => {
    const onPress = (event: Event) => {
        wakeUp();
        const target = event.target instanceof Element ? event.target.closest("a, button, label, summary") : null;
        if (target && !target.matches(":disabled, [data-sound='own']")) {
            playSound("tap");
        }
    };
    document.addEventListener("pointerdown", onPress);
    document.addEventListener("keydown", wakeUp);
    return () => {
        document.removeEventListener("pointerdown", onPress);
        document.removeEventListener("keydown", wakeUp);
    };
};
