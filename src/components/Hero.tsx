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
                            I build <em className="accent accent-brand">backends</em> that ship as product.
                        </>
                    }
                />
            </h1>
            <p className={styles.subtitle}>
                <T
                    pt="Fundador da DK Development — 1.700+ licenças vendidas de sistemas que eu projeto, construo e opero de ponta a ponta: código, banco de dados, pagamentos, deploy e suporte."
                    en="Founder of DK Development — 1,700+ licenses sold of systems I design, build and run end to end: code, database, payments, deploy and support."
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
