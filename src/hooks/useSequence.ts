import { useCallback, useEffect, useRef, useState } from "react";

interface Sequence<E extends HTMLElement> {
    ref: React.RefObject<E | null>;
    step: number;
    isFinished: boolean;
    replay: () => void;
}

const START_DELAY = 300;

/* Counts from 0 to stepCount once the element scrolls into view, so a scene never plays where nobody is looking. */
export const useSequence = <E extends HTMLElement>(stepCount: number, stepDuration: number): Sequence<E> => {
    const ref = useRef<E>(null);
    const [step, setStep] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);

    useEffect(() => {
        const element = ref.current;
        if (!element) {
            return;
        }
        const observer = new IntersectionObserver(
            (entries) => {
                if (!entries.some((entry) => entry.isIntersecting)) {
                    return;
                }
                observer.disconnect();
                if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
                    setStep(stepCount);
                    return;
                }
                setIsPlaying(true);
            },
            {
                rootMargin: "0px 0px -35% 0px"
            },
        );
        observer.observe(element);
        return () => observer.disconnect();
    }, [stepCount]);

    useEffect(() => {
        if (!isPlaying || step >= stepCount) {
            return;
        }
        const timer = window.setTimeout(() => setStep(step + 1), step === 0 ? START_DELAY : stepDuration);
        return () => window.clearTimeout(timer);
    }, [isPlaying, step, stepCount, stepDuration]);

    const replay = useCallback(() => {
        setStep(0);
        setIsPlaying(true);
    }, []);

    return {
        ref,
        step,
        isFinished: step >= stepCount,
        replay
    };
};
