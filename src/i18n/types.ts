import type { ReactNode } from "react";

export type Lang = "pt" | "en";

export interface Bilingual {
    pt: ReactNode;
    en: ReactNode;
}
