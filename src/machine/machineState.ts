export const LAYER_COUNT = 5;

export type SlotId = "hero" | "breakdown" | "bench";

interface MachineState {
    explode: number;
    focus: number;
    isLicensed: boolean;
    benchOpen: number;
    code: string;
    spin: number;
    jolt: number;
    timeTurn: number;
}

/* Mutated outside React on purpose: scroll and pointer drive the 3D scene every frame, and re-rendering the page for that would stutter. */
export const machineState: MachineState = {
    explode: 0,
    focus: -1,
    isLicensed: false,
    benchOpen: 0,
    code: "",
    spin: 0,
    jolt: 0,
    timeTurn: 0
};
