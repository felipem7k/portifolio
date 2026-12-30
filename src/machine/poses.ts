import type { SlotId } from "./machineState";

export interface Pose {
    tilt: number;
    turn: number;
}

export const POSES: Record<SlotId, Pose> = {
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
