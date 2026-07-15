import { useCallback, useEffect, useState, type ReactNode } from "react";
import { LangContext } from "./LangContext";
import type { Lang } from "./types";

const STORAGE_KEY = "lang";

const readStoredLang = (): Lang => {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored === "en" ? "en" : "pt";
};

export const LangProvider = ({ children }: { children: ReactNode }) => {
    const [lang, setLang] = useState<Lang>(readStoredLang);

    useEffect(() => {
        document.documentElement.setAttribute("data-lang", lang);
        document.documentElement.setAttribute("lang", lang === "pt" ? "pt-BR" : "en");
        localStorage.setItem(STORAGE_KEY, lang);
    }, [lang]);

    const toggleLang = useCallback(() => {
        setLang((current) => (current === "pt" ? "en" : "pt"));
    }, []);

    return <LangContext.Provider value={{ lang, toggleLang }}>{children}</LangContext.Provider>;
};
