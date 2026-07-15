import { useEffect, useState } from "react";
import type { Bilingual } from "../i18n/types";

export interface Section {
    id: string;
    context: Bilingual;
}

export const useActiveSection = (sections: Section[]): Section => {
    const [active, setActive] = useState(sections[0]);

    useEffect(() => {
        const onScroll = () => {
            let current = sections[0];
            for (const section of sections) {
                const el = document.getElementById(section.id);
                if (el && el.getBoundingClientRect().top < window.innerHeight * 0.4) {
                    current = section;
                }
            }
            setActive((prev) => (prev.id === current.id ? prev : current));
        };

        window.addEventListener("scroll", onScroll, { passive: true });
        onScroll();

        return () => window.removeEventListener("scroll", onScroll);
    }, [sections]);

    return active;
};
