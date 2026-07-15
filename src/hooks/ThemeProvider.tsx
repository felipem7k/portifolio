import { useCallback, useEffect, useState, type ReactNode } from "react";
import { ThemeContext, type Theme } from "./ThemeContext";

const STORAGE_KEY = "theme";

const readStoredTheme = (): Theme | null => {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === "dark" || stored === "light" ? stored : null;
};

const readSystemTheme = (): Theme => {
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
};

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
    const [theme, setTheme] = useState<Theme>(() => readStoredTheme() ?? readSystemTheme());
    const [hasExplicitChoice, setHasExplicitChoice] = useState(() => readStoredTheme() !== null);

    useEffect(() => {
        document.documentElement.setAttribute("data-theme", theme);
        if (hasExplicitChoice) {
            localStorage.setItem(STORAGE_KEY, theme);
        }
    }, [theme, hasExplicitChoice]);

    useEffect(() => {
        if (hasExplicitChoice) {
            return;
        }

        const media = window.matchMedia("(prefers-color-scheme: dark)");
        const onChange = () => setTheme(media.matches ? "dark" : "light");
        media.addEventListener("change", onChange);
        return () => media.removeEventListener("change", onChange);
    }, [hasExplicitChoice]);

    const toggleTheme = useCallback(() => {
        setHasExplicitChoice(true);
        setTheme((current) => (current === "dark" ? "light" : "dark"));
    }, []);

    return <ThemeContext.Provider value={{ theme, toggleTheme }}>{children}</ThemeContext.Provider>;
};
