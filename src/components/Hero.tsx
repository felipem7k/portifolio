import { T } from "../i18n/T";
import styles from "./Hero.module.css";

export const Hero = () => {
    return (
        <section className={styles.hero} id="topo">
            <div className={styles.slot} data-machine-slot="hero" />
            <div className={styles.copy}>
                <h1>
                    <T
                        pt={
                            <>
                                <span>Eu construí</span> <span>a máquina</span> <span>inteira.</span>
                            </>
                        }
                        en={
                            <>
                                <span>I built</span> <span>the whole</span> <span>machine.</span>
                            </>
                        }
                    />
                </h1>
                <div className={styles.footing}>
                    <p>
                        <T
                            pt="Loja, pagamento, licenças, entrega e servidor. Cinco anos como desenvolvedor backend numa plataforma só, de ponta a ponta."
                            en="Store, payments, licenses, delivery and server. Five years as a backend developer on a single platform, end to end."
                        />
                    </p>
                    <div className={styles.actions}>
                        <a className={styles.contact} href="#contato">
                            <T pt="Fale comigo" en="Get in touch" />
                        </a>
                        <a className={styles.look} href="#por-dentro">
                            <T pt="Veja por dentro" en="Look inside" />
                            <svg viewBox="0 0 12 12" aria-hidden="true">
                                <path d="M2 4l4 4 4-4" />
                            </svg>
                        </a>
                    </div>
                </div>
            </div>
        </section>
    );
};
