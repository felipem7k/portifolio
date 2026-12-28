import { createContext, useContext } from "react";
import type { Lang } from "./types";

export interface LangContextValue {
    lang: Lang;
    chooseLang: (lang: Lang) => void;
}

export const LangContext = createContext<LangContextValue | null>(null);

export const useLang = (): LangContextValue => {
    const context = useContext(LangContext);
    if (!context) {
        throw new Error("useLang must be used within a LangProvider");
    }

    return context;
};
