import { useEffect, useState } from "react";
import { T } from "../i18n/T";
import type { Bilingual } from "../i18n/types";
import styles from "./Automation.module.css";

const STEPS: { action: Bilingual; result: Bilingual }[] = [
    {
        action: {
            pt: "Padroniza o código",
            en: "Standardizes the code"
        },
        result: {
            pt: "Pastas, nomes e configuração no padrão da DK",
            en: "Folders, names and settings follow the DK standard"
        }
    },
    {
        action: {
            pt: "Escreve a descrição",
            en: "Writes the description"
        },
        result: {
            pt: "“Corridas de rua com ranking e apostas.”",
            en: "“Street races with rankings and bets.”"
        }
    },
    {
        action: {
            pt: "Cria o roteiro do vídeo",
            en: "Drafts the video script"
        },
        result: {
            pt: "“Cena 1: dois carros parados no sinal.”",
            en: "“Scene 1: two cars waiting at the light.”"
        }
    },
    {
        action: {
            pt: "Faz o commit",
            en: "Commits"
        },
        result: {
            pt: "feat: add race ranking",
            en: "feat: add race ranking"
        }
    },
    {
        action: {
            pt: "Publica a atualização",
            en: "Ships the update"
        },
        result: {
            pt: "Versão nova disponível para os clientes",
            en: "New version available to customers"
        }
    },
];

const STEP_DURATION = 850;

export const Automation = () => {
    const [completed, setCompleted] = useState(0);
    const [isRunning, setIsRunning] = useState(false);

    useEffect(() => {
        if (!isRunning) {
            return;
        }
        const timer = window.setTimeout(() => {
            setCompleted(completed + 1);
            setIsRunning(completed + 1 < STEPS.length);
        }, STEP_DURATION);
        return () => window.clearTimeout(timer);
    }, [completed, isRunning]);

    const start = () => {
        setCompleted(0);
        setIsRunning(true);
    };

    return (
        <section className={styles.automation} id="ia">
            <h2>
                <T pt="Depois, ensinei a IA a cuidar da oficina." en="Then I taught AI to run the workshop." />
            </h2>
            <div className={styles.plugin}>
                <div className={styles.lead}>
                    <p>
                        <T
                            pt="Cada script novo trazia uma fila de tarefas repetidas. Criei o dk‑development, um plugin para o Claude Code que assumia a fila inteira. Eu terminava o script, ele cuidava do resto e eu conferia."
                            en="Every new script came with a queue of repetitive chores. I built dk‑development, a Claude Code plugin that took over the whole queue. I finished the script, it handled the rest, and I reviewed."
                        />
                    </p>
                    <button className={styles.run} disabled={isRunning} onClick={start}>
                        <T pt="Ver um script passar" en="Watch a script go through" />
                    </button>
                    <p className={styles.note}>
                        <T pt="Demonstração com um script de exemplo." en="Demonstration with a sample script." />
                    </p>
                </div>
                <ol className={styles.steps}>
                    {STEPS.map((step, index) => (
                        <li key={index} className={index < completed ? styles.isDone : isRunning && index === completed ? styles.isCurrent : ""}>
                            <T {...step.action} />
                            <span className={styles.result}>
                                <T {...step.result} />
                            </span>
                        </li>
                    ))}
                </ol>
            </div>
            <p className={styles.others}>
                <T
                    pt="Também uso IA para criar vídeos para redes sociais e para levar os movimentos de um vídeo até o Blender."
                    en="I also use AI to create social media videos and to carry movement from a video into Blender."
                />
            </p>
        </section>
    );
};
