import { useCallback, useEffect, useState, type ReactNode } from "react";
import { LangContext } from "./LangContext";
import type { Lang } from "./types";

/* The previous site saved "lang" for every visitor without asking, so that key cannot tell a real choice. */
const STORAGE_KEY = "chosen-lang";

const TITLES: Record<Lang, string> = {
    pt: "Felipe Machado, desenvolvedor backend",
    en: "Felipe Machado, backend developer"
};

const detectLang = (): Lang => (navigator.language.toLowerCase().startsWith("pt") ? "pt" : "en");

const readInitialLang = (): Lang => {
    try {
        const chosen = localStorage.getItem(STORAGE_KEY);
        return chosen === "pt" || chosen === "en" ? chosen : detectLang();
    } catch {
        return detectLang();
    }
};

const storeLang = (lang: Lang) => {
    try {
        localStorage.setItem(STORAGE_KEY, lang);
    } catch {
        return;
    }
};

export const LangProvider = ({ children }: { children: ReactNode }) => {
    const [lang, setLang] = useState<Lang>(readInitialLang);

    useEffect(() => {
        document.documentElement.setAttribute("lang", lang === "pt" ? "pt-BR" : "en");
        document.title = TITLES[lang];
    }, [lang]);

    const chooseLang = useCallback((next: Lang) => {
        storeLang(next);
        setLang(next);
    }, []);

    return (
        <LangContext.Provider
            value={{
                lang,
                chooseLang
            }}
        >
            {children}
        </LangContext.Provider>
    );
};
