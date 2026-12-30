import { useSyncExternalStore } from "react";

/* The license the visitor made on the bench, so other parts of the page can recognize it. */
let code: string | null = null;
const listeners = new Set<() => void>();

export const setVisitorLicense = (next: string | null): void => {
    if (next === code) {
        return;
    }
    code = next;
    listeners.forEach((listener) => listener());
};

export const useVisitorLicense = (): string | null => {
    return useSyncExternalStore(
        (listener) => {
            listeners.add(listener);
            return () => listeners.delete(listener);
        },
        () => code,
    );
};
