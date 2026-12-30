import { useEffect, useRef, useState } from "react";
import { useLang } from "../i18n/LangContext";
import { T } from "../i18n/T";
import type { Bilingual } from "../i18n/types";
import { SERVERS, type CheckId, type License, type Verdict } from "../license/licenseAuthority";
import { useLicenseBench, type Moment } from "../license/useLicenseBench";
import { machineState } from "../machine/machineState";
import { setVisitorLicense } from "../license/visitorLicense";
import { playSound } from "../sound/sound";
import styles from "./Bench.module.css";

const CHECKS: Record<CheckId, Bilingual> = {
    signature: {
        pt: "A assinatura confere",
        en: "Signature matches"
    },
    registry: {
        pt: "Está no registro",
        en: "Found in the registry"
    },
    server: {
        pt: "É deste servidor",
        en: "Belongs to this server"
    },
    status: {
        pt: "Não foi revogada",
        en: "Not revoked"
    }
};

const CHECK_ORDER = Object.keys(CHECKS) as CheckId[];

const NON_BREAKING_HYPHEN = "\u2011";

const serverName = (server?: string): string => server?.replace("-", NON_BREAKING_HYPHEN) ?? "";

const explainFailure = (check: CheckId, license: License | null): Bilingual => {
    const reasons: Record<CheckId, Bilingual> = {
        signature: {
            pt: "Esse código não saiu daqui. Qualquer letra trocada quebra a assinatura.",
            en: "This code didn't come from here. Changing a single letter breaks the signature.",
        },
        registry: {
            pt: "A assinatura é boa, mas essa não é a licença ativa agora.",
            en: "The signature is good, but this isn't the current license.",
        },
        server: {
            pt: `Essa licença pertence ao ${serverName(license?.server)}. Copiar para outro servidor não adianta.`,
            en: `This license belongs to ${serverName(license?.server)}. Copying it to another server won't work.`,
        },
        status: {
            pt: "Essa licença foi revogada. O script não abre mais em lugar nenhum.",
            en: "This license was revoked. The script won't open anywhere anymore.",
        }
    };
    return reasons[check];
};

const describe = (moment: Moment): { title: Bilingual; text: Bilingual } => {
    const { action, license, verdict } = moment;

    if (verdict?.allowed) {
        return {
            title: {
                pt: "Liberado.",
                en: "Allowed."
            },
            text: {
                pt: `As quatro conferências passaram e a máquina abriu para o ${serverName(verdict.server)}. Agora tente enganar ela: troque uma letra do código ou mude o servidor.`,
                en: `All four checks passed and the machine opened for ${serverName(verdict.server)}. Now try to fool it: change a letter in the code or switch the server.`,
            }
        };
    }

    if (verdict) {
        const failed = verdict.checks[verdict.checks.length - 1];
        return {
            title: {
                pt: "Negado.",
                en: "Denied."
            },
            text: explainFailure(failed.id, license)
        };
    }

    if (action === "issue") {
        return {
            title: {
                pt: "Licença emitida.",
                en: "License issued."
            },
            text: {
                pt: `Ela só vale para o ${serverName(license?.server)}. Valide para ver a máquina abrir.`,
                en: `It only works for ${serverName(license?.server)}. Validate it to see the machine open.`,
            }
        };
    }

    if (action === "revoke") {
        return {
            title: {
                pt: "Licença revogada.",
                en: "License revoked."
            },
            text: {
                pt: "A máquina perdeu a cor. Tente validar de novo, ou volte no tempo ali embaixo.",
                en: "The machine lost its color. Try validating again, or go back in time below.",
            }
        };
    }

    return {
        title: {
            pt: "Sem licença.",
            en: "No license."
        },
        text: {
            pt: "Por enquanto é só metal. Gere uma licença para dar vida à máquina.",
            en: "For now it's just metal. Issue a license to bring the machine to life.",
        }
    };
};

const checkClass = (verdict: Verdict | null, id: CheckId): string => {
    const check = verdict?.checks.find((item) => item.id === id);
    if (!check) {
        return "";
    }
    return check.passed ? styles.passed : styles.failed;
};

export const Bench = () => {
    const { lang } = useLang();
    const { history, cursor, moment, travelTo, edit, issue, validate, revoke } = useLicenseBench();
    const slotRef = useRef<HTMLDivElement>(null);
    const [isBusy, setIsBusy] = useState(false);
    const { license, verdict } = moment;
    const message = describe(moment);

    useEffect(() => {
        machineState.isLicensed = license !== null && !license.isRevoked;
        machineState.benchOpen = verdict?.allowed ? 0.62 : 0;
        setVisitorLicense(license && !license.isRevoked ? license.code : null);
        machineState.code = license?.code ?? "";
        machineState.timeTurn = cursor * 0.35;
        machineState.spin = cursor * 1.1;
    }, [cursor, license, verdict]);

    const run = async (task: () => Promise<Verdict | void>) => {
        setIsBusy(true);
        try {
            const result = await task();
            if (window.matchMedia("(max-width: 820px)").matches) {
                slotRef.current?.scrollIntoView({
                    block: "center"
                });
            }
            if (result) {
                playSound(result.allowed ? "unlock" : "deny");
            }
            if (result && !result.allowed) {
                machineState.jolt += 1;
            }
        } finally {
            setIsBusy(false);
        }
    };

    return (
        <section className={styles.bench} id="testar">
            <div className={styles.slot} ref={slotRef} data-machine-slot="bench" />
            <div className={styles.panel}>
                <h2>
                    <T pt="Tente quebrar uma licença." en="Try to break a license." />
                </h2>
                <p className={styles.lead}>
                    <T
                        pt="Passei noites em claro neste sistema. Pouca gente na área tinha um gerenciamento de licenças próprio, e eu fiz o meu: mais segurança para os scripts, mais confiança para quem comprava."
                        en="I pulled all-nighters on this system. Few people in the field had license management of their own, and I built mine: more security for the scripts, more trust for the customers."
                    />{" "}
                    <T
                        pt="Aqui está uma miniatura dele, refeita para rodar no seu navegador. A assinatura do código é de verdade."
                        en="Here is a miniature of it, remade to run in your browser. The code signature is real."
                    />
                </p>

                <form
                    className={styles.form}
                    onSubmit={(event) => {
                        event.preventDefault();
                        void run(validate);
                    }}
                >
                    <fieldset className={styles.servers}>
                        <legend>
                            <T pt="Servidor que está pedindo" en="Server making the request" />
                        </legend>
                        {SERVERS.map((server) => (
                            <label key={server}>
                                <input
                                    type="radio"
                                    name="server"
                                    value={server}
                                    checked={moment.server === server}
                                    onChange={() =>
                                        edit({
                                            server
                                        })
                                    }
                                />
                                <span>{server}</span>
                            </label>
                        ))}
                    </fieldset>

                    <label className={styles.codeLabel} htmlFor="license-code">
                        <T pt="Código da licença" en="License code" />
                    </label>
                    <input
                        id="license-code"
                        className={styles.code}
                        value={moment.typedCode}
                        placeholder="DK-••••-••••-••••"
                        autoComplete="off"
                        spellCheck={false}
                        maxLength={17}
                        onChange={(event) =>
                            edit({
                                typedCode: event.target.value.toUpperCase()
                            })
                        }
                    />

                    <div className={styles.actions}>
                        <button type="button" data-sound="own" className={license ? styles.quiet : styles.main} disabled={isBusy} onClick={() => {
                                playSound("issue");
                                void run(issue);
                            }}>
                            <T pt="Gerar licença" en="Issue license" />
                        </button>
                        <button type="submit" className={license ? styles.main : styles.quiet} disabled={isBusy || !moment.typedCode}>
                            <T pt="Validar" en="Validate" />
                        </button>
                        <button type="button" data-sound="own" className={styles.quiet} disabled={isBusy || !license || license.isRevoked} onClick={() => {
                                playSound("revoke");
                                revoke();
                            }}>
                            <T pt="Revogar" en="Revoke" />
                        </button>
                    </div>
                </form>
            </div>

            <div className={styles.outcome}>
                <div className={styles.answer} aria-live="polite">
                    <h3>
                        <T {...message.title} />
                    </h3>
                    <p>
                        <T {...message.text} />
                    </p>
                </div>
                <ul className={styles.checks}>
                    {CHECK_ORDER.map((id) => (
                        <li key={id} className={checkClass(verdict, id)}>
                            <T {...CHECKS[id]} />
                        </li>
                    ))}
                </ul>

                <div className={styles.time}>
                    <label htmlFor="time-travel">
                        <T pt="Voltar no tempo" en="Go back in time" />
                    </label>
                    <output htmlFor="time-travel">{moment.time.toLocaleTimeString(lang === "pt" ? "pt-BR" : "en-US")}</output>
                    <input
                        id="time-travel"
                        type="range"
                        min={0}
                        max={Math.max(1, history.length - 1)}
                        value={cursor}
                        disabled={history.length < 2}
                        aria-valuetext={`${cursor + 1} / ${history.length}`}
                        onChange={(event) => {
                            playSound("tick");
                            travelTo(Math.min(history.length - 1, Number(event.target.value)));
                        }}
                    />
                </div>
            </div>
        </section>
    );
};
