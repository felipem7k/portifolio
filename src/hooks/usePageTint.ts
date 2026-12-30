import { useEffect } from "react";

/* Phone browsers color their own bars with the page background, so it follows the section in the middle of the screen. */
export const usePageTint = (): void => {
    useEffect(() => {
        const themeColor = document.querySelector<HTMLMetaElement>("meta[name='theme-color']");
        const observer = new IntersectionObserver(
            (entries) => {
                const current = entries.find((entry) => entry.isIntersecting);
                if (!current) {
                    return;
                }
                const color = getComputedStyle(current.target).backgroundColor;
                document.documentElement.style.backgroundColor = color;
                document.body.style.backgroundColor = color;
                themeColor?.setAttribute("content", color);
            },
            {
                rootMargin: "-50% 0px"
            },
        );
        document.querySelectorAll("main section, footer").forEach((section) => observer.observe(section));
        return () => observer.disconnect();
    }, []);
};
