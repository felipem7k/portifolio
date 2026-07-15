import type { ReactNode } from "react";
import { useLang } from "./LangContext";
import type { Bilingual } from "./types";

export const T = ({ pt, en }: Bilingual): ReactNode => {
    const { lang } = useLang();
    return lang === "pt" ? pt : en;
};
