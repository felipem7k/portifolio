import { T } from "../i18n/T";
import { useCountUp } from "../hooks/useCountUp";
import styles from "./About.module.css";

const SKILLS = ["PHP", "Laravel", "TypeScript", "Node.js", "MySQL", "Lua", "React"];

export const About = () => {
    const licenses = useCountUp(1700, "+");

    return (
        <section className={styles.about} id="sobre">
            <div className={styles.grid}>
                <img className={styles.photo} src="/assets/felipe.jpg" alt="Felipe Machado" />
                <div>
                    <span className="section-eyebrow">
                        <T pt="Sobre" en="About" />
                    </span>
                    <h2 className={styles.title}>
                        <T
                            pt={
                                <>
                                    Autodidata, movido a <em className="accent accent-brand">produto</em>.
                                </>
                            }
                            en={
                                <>
                                    Self-taught, driven by <em className="accent accent-brand">product</em>.
                                </>
                            }
                        />
                    </h2>
                    <p className={styles.text}>
                        <T
                            pt="A DK Development começou como um script e virou uma operação que eu toco de ponta a ponta — arquitetura, autenticação, pagamentos, infraestrutura e suporte a clientes em produção. Curso Sistemas para Internet no IFSC e meu próximo passo é claro: escalar esse conhecimento dentro de um time."
                            en="DK Development started as one script and became an operation I run end to end — architecture, authentication, payments, infrastructure and customer support in production. I'm studying Internet Systems at IFSC, and my next step is clear: scaling that knowledge inside a team."
                        />
                    </p>
                    <div className={styles.stats}>
                        <div className={styles.stat}>
                            <div className={styles.statValue} ref={licenses.ref}>
                                {licenses.value}
                            </div>
                            <div className={styles.statLabel}>
                                <T pt="Licenças vendidas" en="Licenses sold" />
                            </div>
                        </div>
                        <div className={styles.stat}>
                            <div className={styles.statValue}>2021</div>
                            <div className={styles.statLabel}>
                                <T pt="Operando desde" en="Running since" />
                            </div>
                        </div>
                        <div className={styles.stat}>
                            <div className={styles.statValue}>100%</div>
                            <div className={styles.statLabel}>
                                <T pt="Construído por mim" en="Built by me" />
                            </div>
                        </div>
                    </div>
                    <div className={`tag-list ${styles.tags}`}>
                        {SKILLS.map((skill) => (
                            <span className="tag" key={skill}>
                                {skill}
                            </span>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};
