import type { SlotId } from "./machineState";
import { clamp01, lerp, smooth } from "./math";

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

export interface MachineElements {
    holder: HTMLElement;
    rail: HTMLElement;
}

export interface RailSize {
    width: number;
    height: number;
    viewport: number;
}

export interface RailView {
    x: number;
    size: number;
    /* Screens scrolled since the breakdown started to show up at the bottom. */
    breakdownScroll: number;
    /* 0 to 1, how much of the way to each stop is done. */
    breakdown: number;
    bench: number;
}

interface RailEvents {
    onResize: (size: RailSize) => void;
    onMeasure: () => void;
    /* The machine changed places while nobody could see it, so it can skip the animation. */
    onPark: () => void;
    onVisibility: (isVisible: boolean) => void;
}

export interface Rail {
    isNarrow: () => boolean;
    read: () => RailView;
    start: () => void;
    dispose: () => void;
}

const SLOT_ORDER: SlotId[] = ["hero", "breakdown", "bench"];
const NARROW_QUERY = "(max-width: 820px)";
const BENCH_ARRIVAL = 0.6;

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

export const createRail = ({ holder, rail }: MachineElements, events: RailEvents): Rail => {
    const narrow = window.matchMedia(NARROW_QUERY);
    const slots = findSlots();
    const run = rail.parentElement;
    const size: RailSize = {
        width: 0,
        height: 0,
        viewport: 0
    };
    let boxes: SlotBox[] = [];
    let railEnd = 0;
    let isParkedInBench = false;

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
        const holderWidth = Math.round(narrow.matches ? width : Math.min(width, viewport * 1.2));
        if (holderWidth !== size.width || height !== size.height || viewport !== size.viewport) {
            size.width = holderWidth;
            size.height = height;
            size.viewport = viewport;
            holder.style.width = `${holderWidth}px`;
            holder.style.height = `${height}px`;
            events.onResize(size);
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
        events.onMeasure();
    };

    /* On phones the text sits between the last two stops, so the machine waits offscreen and continues from the next one. */
    const parkOnPhones = () => {
        const shouldPark = narrow.matches && window.scrollY > railEnd;
        if (shouldPark === isParkedInBench) {
            return;
        }
        isParkedInBench = shouldPark;
        placeRail();
        events.onPark();
    };

    const scrollInto = (box: SlotBox): number => (size.viewport - box.sectionTop + window.scrollY) / size.viewport;

    const weightOf = (box: SlotBox): number => {
        if (box.id === "hero") {
            return 1;
        }
        if (box.id === "breakdown") {
            return smooth(clamp01(scrollInto(box)));
        }
        if (narrow.matches) {
            return isParkedInBench ? 1 : 0;
        }
        /* Reaches the bench column before the text of that section scrolls up to the same height. */
        return smooth(clamp01(scrollInto(box) / BENCH_ARRIVAL));
    };

    const read = (): RailView => {
        const view: RailView = {
            x: 0,
            size: 0,
            breakdownScroll: 0,
            breakdown: 0,
            bench: 0
        };
        boxes.forEach((box) => {
            const weight = weightOf(box);
            view.x = lerp(view.x, box.centerX, weight);
            view.size = lerp(view.size, box.size, weight);
            if (box.id === "breakdown") {
                view.breakdown = weight;
                view.breakdownScroll = scrollInto(box);
            }
            if (box.id === "bench") {
                view.bench = weight;
            }
        });
        view.x -= size.width / 2;
        return view;
    };

    const visibility = new IntersectionObserver((entries) => events.onVisibility(entries[entries.length - 1].isIntersecting), {
        rootMargin: "80px"
    });
    const layoutChanges = new ResizeObserver(measure);
    measure();
    parkOnPhones();

    const start = () => {
        visibility.observe(holder);
        if (run) {
            layoutChanges.observe(run);
        }
        window.addEventListener("resize", measure);
        window.addEventListener("scroll", parkOnPhones, {
            passive: true
        });
    };

    const dispose = () => {
        visibility.disconnect();
        layoutChanges.disconnect();
        window.removeEventListener("resize", measure);
        window.removeEventListener("scroll", parkOnPhones);
    };

    return {
        isNarrow: () => narrow.matches,
        read,
        start,
        dispose
    };
};
