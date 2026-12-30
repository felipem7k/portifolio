import { LAYER_COUNT } from "../machineState";

/* Every movement of the machine laid out on one line of frames. Playing it forward or backward goes through all of them in order. */
export const OPENING_SCREENS = 1.46;

export const STEPS = {
    intro: 40,
    open: 40,
    layer: 9,
    bench: 28,
    paint: 18,
    unlock: 16
};

export const TRACK = (() => {
    const closed = STEPS.intro;
    const open = closed + STEPS.open;
    const lastLayer = open + STEPS.layer * LAYER_COUNT;
    const bare = lastLayer + STEPS.bench;
    const painted = bare + STEPS.paint;
    const unlocked = painted + STEPS.unlock;
    return {
        closed,
        open,
        lastLayer,
        bare,
        painted,
        unlocked
    };
})();

export const FRAME_COUNT = TRACK.unlocked + 1;

/* Last frame of each downloaded file. The first ones are what the visitor sees first. */
export const REEL_ENDS = [TRACK.closed, TRACK.open, TRACK.lastLayer, TRACK.unlocked];

/* Where a picture sits around the center of the machine, in slot sizes. */
export interface FrameBox {
    x: number;
    y: number;
    width: number;
    height: number;
    bytes: number;
}
