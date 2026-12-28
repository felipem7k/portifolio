import { useState } from "react";
import { T } from "../i18n/T";
import { CONTACT_EMAIL, gmailComposeUrl } from "../lib/email";
import styles from "./Contact.module.css";

const PROFILES = [
    {
        label: "GitHub",
        href: "https://github.com/felipem7k"
    },
    {
        label: "LinkedIn",
        href: "https://www.linkedin.com/in/felipe-machado-da-silveira-380306182/"
    },
];

export const Contact = () => {
    const [isCopied, setIsCopied] = useState(false);

    const copyEmail = async () => {
        try {
            await navigator.clipboard.writeText(CONTACT_EMAIL);
            setIsCopied(true);
            window.setTimeout(() => setIsCopied(false), 2000);
        } catch {
            setIsCopied(false);
        }
    };

    return (
        <footer className={styles.contact} id="contato">
            <h2>
                <T pt="A próxima eu quero construir com um time." en="I want to build the next one with a team." />
            </h2>
            <p className={styles.text}>
                <T
                    pt="Procuro vaga de desenvolvimento backend ou de IA aplicada. Moro em Imbituba, SC, e topo remoto, híbrido, presencial ou mudança."
                    en="I'm looking for a role in backend development or applied AI. I live in Imbituba, Brazil, and I'm open to remote, hybrid, on-site or relocation."
                />
            </p>
            <div className={styles.email}>
                <a href={gmailComposeUrl(CONTACT_EMAIL)} target="_blank" rel="noopener">
                    {CONTACT_EMAIL}
                </a>
                <button onClick={() => void copyEmail()}>{isCopied ? <T pt="Copiado" en="Copied" /> : <T pt="Copiar" en="Copy" />}</button>
            </div>
            <div className={styles.profiles}>
                {PROFILES.map((profile) => (
                    <a key={profile.href} href={profile.href} target="_blank" rel="noopener">
                        {profile.label}
                    </a>
                ))}
                <span className={styles.credit}>
                    <T pt="Site feito com IA. A direção e as escolhas são minhas." en="Site made with AI. The direction and the choices are mine." />
                </span>
            </div>
        </footer>
    );
};
