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
                                    Autodidata. Aprendi <em className="accent accent-brand">vendendo</em> o que construí.
                                </>
                            }
                            en={
                                <>
                                    Self-taught. I learned by <em className="accent accent-brand">selling</em> what I built.
                                </>
                            }
                        />
                    </h2>
                    <p className={styles.text}>
                        <T
                            pt="A DK Development começou como um script e virou uma operação que eu toco sozinho: arquitetura, autenticação, pagamentos, infraestrutura e suporte ao cliente. Hoje curso Sistemas para Internet no IFSC e quero fazer isso com um time do lado."
                            en="DK Development started as one script and became an operation I run alone: architecture, authentication, payments, infrastructure and customer support. I'm studying Internet Systems at IFSC, and I want to do this with a team next to me."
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
