import { T } from "../i18n/T";
import { CONTACT_EMAIL, gmailComposeUrl } from "../lib/email";
import { Button } from "./Button";
import styles from "./Contact.module.css";

const SOCIAL_LINKS = [
    { label: "GitHub", href: "https://github.com/felipem7k" },
    { label: "LinkedIn", href: "https://www.linkedin.com/in/felipe-machado-da-silveira-380306182/" },
    { label: "dkscripts.com.br", href: "https://dkscripts.com.br" },
];

export const Contact = () => {
    return (
        <section className={styles.contact} id="contato">
            <div className={styles.inner}>
                <span className="section-eyebrow">
                    <T pt="Contato" en="Contact" />
                </span>
                <h2 className={styles.title}>
                    <T
                        pt={
                            <>
                                Vamos <em className="accent accent-brand">conversar</em>?
                            </>
                        }
                        en={
                            <>
                                Let's <em className="accent accent-brand">talk</em>?
                            </>
                        }
                    />
                </h2>
                <p className={styles.text}>
                    <T
                        pt="Buscando vaga backend — remoto ou onde estiver o desafio certo. Respondo rápido."
                        en="Looking for a backend role — remote or wherever the right challenge is. I reply fast."
                    />
                </p>
                <Button variant="primary" size="lg" href={gmailComposeUrl(CONTACT_EMAIL)} target="_blank" rel="noopener" className={styles.emailButton}>
                    {CONTACT_EMAIL}
                </Button>
                <div className={styles.social}>
                    {SOCIAL_LINKS.map((link) => (
                        <a key={link.href} className={styles.socialLink} href={link.href} target="_blank" rel="noopener">
                            {link.label}
                        </a>
                    ))}
                </div>
            </div>
        </section>
    );
};
