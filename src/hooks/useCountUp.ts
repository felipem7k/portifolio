import { useEffect, useRef, useState } from "react";
import { useLang } from "../i18n/LangContext";

export const useCountUp = (target: number, suffix: string): { ref: React.RefObject<HTMLDivElement | null>; value: string } => {
    const ref = useRef<HTMLDivElement>(null);
    const { lang } = useLang();
    const [display, setDisplay] = useState(() => formatValue(target, suffix, lang === "pt" ? "pt-BR" : "en-US"));
    const doneRef = useRef(false);

    useEffect(() => {
        const el = ref.current;
        if (!el) {
            return;
        }

        const locale = lang === "pt" ? "pt-BR" : "en-US";
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        if (doneRef.current || reducedMotion) {
            setDisplay(formatValue(target, suffix, locale));
            return;
        }

        const observer = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    if (!entry.isIntersecting || doneRef.current) {
                        continue;
                    }
                    doneRef.current = true;

                    const start = performance.now();
                    const duration = 1200;
                    const tick = (now: number) => {
                        const progress = Math.min(1, (now - start) / duration);
                        const eased = 1 - Math.pow(1 - progress, 3);
                        const current = Math.round(target * eased);
                        setDisplay(current.toLocaleString(locale) + (progress === 1 ? suffix : ""));
                        if (progress < 1) {
                            requestAnimationFrame(tick);
                        }
                    };
                    requestAnimationFrame(tick);
                }
            },
            { threshold: 0.5 },
        );

        observer.observe(el);
        return () => observer.disconnect();
    }, [target, suffix, lang]);

    useEffect(() => {
        if (doneRef.current) {
            setDisplay(formatValue(target, suffix, lang === "pt" ? "pt-BR" : "en-US"));
        }
    }, [lang, target, suffix]);

    return { ref, value: display };
};

const formatValue = (target: number, suffix: string, locale: string): string => {
    return target.toLocaleString(locale) + suffix;
};
