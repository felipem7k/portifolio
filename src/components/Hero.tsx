import { T } from "../i18n/T";
import { CONTACT_EMAIL, gmailComposeUrl } from "../lib/email";
import { Button } from "./Button";
import styles from "./Hero.module.css";

export const Hero = () => {
    return (
        <header className={styles.hero} id="topo">
            <span className={styles.eyebrow}>Felipe Machado · Backend Developer</span>
            <h1 className={styles.title}>
                <T
                    pt={
                        <>
                            Eu construo <em className={`accent accent-brand`}>backends</em> que viram produto.
                        </>
                    }
                    en={
                        <>
                            I build <em className="accent accent-brand">backends</em> that become products.
                        </>
                    }
                />
            </h1>
            <p className={styles.subtitle}>
                <T
                    pt="Fundei e mantive a DK Development de 2021 a 2026: 2.000+ licenças vendidas de sistemas que projetei, construí e operei, do código ao banco de dados, pagamentos, deploy e suporte."
                    en="Founded and ran DK Development from 2021 to 2026: 2,000+ licenses sold of systems I designed, built and ran, from code to database, payments, deploy and support."
                />
            </p>
            <div className={styles.actions}>
                <Button variant="primary" href={gmailComposeUrl(CONTACT_EMAIL)} target="_blank" rel="noopener">
                    <T pt="Fale comigo" en="Get in touch" />
                </Button>
                <Button variant="secondary" href="#projetos">
                    <T pt="Ver projetos" en="See projects" />
                </Button>
            </div>
        </header>
    );
};
