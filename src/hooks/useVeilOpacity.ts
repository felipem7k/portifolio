import { useEffect, useState } from "react";

export const useVeilOpacity = (firstCardRef: React.RefObject<HTMLElement | null>): number => {
    const [opacity, setOpacity] = useState(0);

    useEffect(() => {
        const onScroll = () => {
            const card = firstCardRef.current;
            if (!card) {
                setOpacity(0);
                return;
            }

            const cardTop = card.getBoundingClientRect().top;
            const viewportHeight = window.innerHeight;
            const peeking = cardTop < viewportHeight - 40;
            const fade = Math.max(0, 1 - window.scrollY / (viewportHeight * 0.45));
            setOpacity(peeking ? fade : 0);
        };

        window.addEventListener("scroll", onScroll, { passive: true });
        onScroll();

        return () => window.removeEventListener("scroll", onScroll);
    }, [firstCardRef]);

    return opacity;
};
