import { useState, type ReactNode } from "react";
import { T } from "../i18n/T";
import type { Bilingual } from "../i18n/types";
import { useSequence } from "../hooks/useSequence";
import { Board, type Chip, type Trace } from "./Board";
import plate from "../styles/plate.module.css";
import styles from "./Evolution.module.css";

interface Step {
    lit: string[];
    firing: string[];
    caption: Bilingual;
}

interface Phase {
    chips: Chip[];
    traces: Trace[];
    steps: Step[];
}

const DATABASE = {
    pt: "Banco",
    en: "Database"
};

const BY_HAND: Phase = {
    chips: [
        {
            id: "bot",
            name: {
                pt: "Bot para Discord",
                en: "Discord bot"
            },
            detail: "JavaScript, Node.js",
            x: 36,
            y: 40,
            width: 196,
            height: 82
        },
        {
            id: "checkout",
            name: {
                pt: "Site de compra",
                en: "Checkout site"
            },
            detail: "PHP, Mercado Pago",
            x: 36,
            y: 155,
            width: 196,
            height: 82
        },
        {
            id: "auth",
            name: {
                pt: "Autenticação",
                en: "Authentication"
            },
            detail: "PHP",
            x: 36,
            y: 270,
            width: 196,
            height: 82
        },
        {
            id: "database",
            name: DATABASE,
            detail: "MySQL",
            x: 326,
            y: 126,
            width: 122,
            height: 140,
            kind: "metal"
        },
    ],
    traces: [
        {
            id: "bot-database",
            path: "M238 81H262L324 143V158"
        },
        {
            id: "checkout-database",
            path: "M238 196H320"
        },
        {
            id: "auth-database",
            path: "M238 311H262L324 249V234"
        },
    ],
    steps: [
        {
            lit: ["bot"],
            firing: [],
            caption: {
                pt: "O cliente pede pelo Discord",
                en: "The customer orders on Discord"
            }
        },
        {
            lit: ["bot", "bot-database", "database"],
            firing: ["bot-database"],
            caption: {
                pt: "O bot registra o pedido",
                en: "The bot records the order"
            }
        },
        {
            lit: ["bot", "bot-database", "database", "checkout", "checkout-database"],
            firing: ["checkout-database"],
            caption: {
                pt: "O Pix é pago no site",
                en: "Pix is paid on the site"
            }
        },
        {
            lit: ["bot", "bot-database", "database", "checkout", "checkout-database", "auth", "auth-database"],
            firing: ["auth-database"],
            caption: {
                pt: "O script confere a licença e abre",
                en: "The script checks the license and opens"
            }
        },
    ]
};

const WITH_AI: Phase = {
    chips: [
        {
            id: "shopping",
            name: {
                pt: "Compras",
                en: "Shopping"
            },
            detail: "Laravel",
            x: 32,
            y: 34,
            width: 110,
            height: 60
        },
        {
            id: "licenses",
            name: {
                pt: "Licenças",
                en: "Licenses"
            },
            detail: "Laravel",
            x: 32,
            y: 110,
            width: 110,
            height: 60
        },
        {
            id: "admin",
            name: {
                pt: "Admin",
                en: "Admin"
            },
            detail: "Laravel",
            x: 32,
            y: 186,
            width: 110,
            height: 60
        },
        {
            id: "script",
            name: {
                pt: "Script",
                en: "Script"
            },
            detail: "Lua",
            x: 32,
            y: 288,
            width: 110,
            height: 68
        },
        {
            id: "api",
            name: {
                pt: "API central",
                en: "Central API"
            },
            detail: "",
            x: 184,
            y: 88,
            width: 122,
            height: 104
        },
        {
            id: "auth",
            name: {
                pt: "Autenticação",
                en: "Authentication"
            },
            detail: "Bun, Node.js",
            x: 180,
            y: 288,
            width: 130,
            height: 68,
            kind: "mint"
        },
        {
            id: "database",
            name: DATABASE,
            detail: "MySQL",
            x: 352,
            y: 128,
            width: 98,
            height: 150,
            kind: "metal"
        },
    ],
    traces: [
        {
            id: "shopping-api",
            path: "M148 64H156L178 86V110H182"
        },
        {
            id: "licenses-api",
            path: "M148 140H180"
        },
        {
            id: "admin-api",
            path: "M148 216H156L178 194V170H182"
        },
        {
            id: "api-database",
            path: "M312 140H322L346 164H350"
        },
        {
            id: "script-auth",
            path: "M148 322H176",
            isFast: true
        },
        {
            id: "auth-database",
            path: "M316 322H380L401 301V284",
            isFast: true
        },
    ],
    steps: [
        {
            lit: ["shopping", "shopping-api", "api"],
            firing: ["shopping-api"],
            caption: {
                pt: "Cada site cuida de uma função",
                en: "Each site takes care of one job"
            }
        },
        {
            lit: ["shopping", "shopping-api", "api", "licenses", "licenses-api", "admin", "admin-api"],
            firing: ["licenses-api", "admin-api"],
            caption: {
                pt: "Todos falam com a mesma API",
                en: "They all talk to the same API"
            }
        },
        {
            lit: ["shopping", "shopping-api", "api", "licenses", "licenses-api", "admin", "admin-api", "api-database", "database"],
            firing: ["api-database"],
            caption: {
                pt: "A API grava num banco só",
                en: "The API writes to a single database"
            }
        },
        {
            lit: ["shopping", "shopping-api", "api", "licenses", "licenses-api", "admin", "admin-api", "api-database", "database", "script", "script-auth", "auth", "auth-database"],
            firing: ["script-auth", "auth-database"],
            caption: {
                pt: "A autenticação corre por fora, direto ao banco",
                en: "Authentication takes its own fast lane to the database"
            }
        },
    ]
};

const STEP_DURATION = 1500;

const Replay = ({ isVisible, onClick }: { isVisible: boolean; onClick: () => void }) => (
    <button className={`${styles.replay} ${isVisible ? styles.isVisible : ""}`} disabled={!isVisible} onClick={onClick}>
        <svg viewBox="0 0 16 16" aria-hidden="true">
            <path d="M13 8a5 5 0 1 1-1.6-3.7M13 1.8v3.1H9.9" />
        </svg>
        <T pt="Ver de novo" en="Play again" />
    </button>
);

/* Side by side, the chat follows the board. Stacked on a phone, the board is still off screen, so the chat keeps its own time. */
const Chat = ({ boardStep }: { boardStep: number }) => {
    const { ref, step: ownStep } = useSequence<HTMLDivElement>(BY_HAND.steps.length, STEP_DURATION);
    const [isStacked] = useState(() => window.matchMedia("(max-width: 820px)").matches);
    const step = isStacked ? ownStep : boardStep;
    const shown = (from: number): string => `${styles.message} ${step >= from ? styles.isShown : ""}`;

    return (
        <div className={styles.chat} ref={ref}>
            <p className={styles.channel}>
                <span aria-hidden="true">#</span>
                <T pt="comprar" en="buy" />
            </p>
            <div className={shown(1)}>
                <span className={styles.avatar} aria-hidden="true">
                    C
                </span>
                <div>
                    <strong>
                        <T pt="Cliente" en="Customer" />
                    </strong>
                    <p>
                        <T pt="Quero o dk_animations" en="I want dk_animations" />
                    </p>
                </div>
            </div>
            <div className={shown(2)}>
                <span className={`${styles.avatar} ${styles.isBot}`} aria-hidden="true">
                    DK
                </span>
                <div>
                    <strong>
                        <T pt="Bot da DK" en="DK bot" />
                    </strong>
                    <p>
                        <T pt="Pedido criado. Falta só o pagamento." en="Order created. Only the payment is left." />
                    </p>
                    <span className={`${styles.pay} ${step >= 3 ? styles.isPaid : ""}`}>{step >= 3 ? <T pt="Pix confirmado" en="Pix confirmed" /> : <T pt="Pagar com Pix" en="Pay with Pix" />}</span>
                </div>
            </div>
            <div className={shown(3)}>
                <span className={`${styles.avatar} ${styles.isBot}`} aria-hidden="true">
                    DK
                </span>
                <div>
                    <strong>
                        <T pt="Bot da DK" en="DK bot" />
                    </strong>
                    <p>
                        <T pt="Sua licença está pronta:" en="Your license is ready:" /> <code>DK-7K2M-X9QF-4TBW</code>
                    </p>
                </div>
            </div>
            <p className={styles.sample}>
                <T pt="Conversa ilustrativa" en="Illustrative conversation" />
            </p>
        </div>
    );
};

interface SceneProps {
    phase: Phase;
    title: ReactNode;
    text: ReactNode;
    boardLabel: { pt: string; en: string };
    hasChat?: boolean;
}

const Scene = ({ phase, title, text, boardLabel, hasChat = false }: SceneProps) => {
    const { ref, step, isFinished, replay } = useSequence<HTMLDivElement>(phase.steps.length, STEP_DURATION);
    const current = step > 0 ? phase.steps[step - 1] : undefined;

    return (
        <div className={styles.scene}>
            <div className={styles.copy}>
                <h3>{title}</h3>
                <p>{text}</p>
                {hasChat && <Chat boardStep={step} />}
            </div>
            <div className={styles.stage} ref={ref}>
                <Board label={boardLabel} chips={phase.chips} traces={phase.traces} lit={current?.lit ?? []} firing={current?.firing ?? []} step={step} />
                <ol className={styles.captions}>
                    {phase.steps.map((item, index) => (
                        <li key={index} className={index < step ? styles.isReached : ""}>
                            <T {...item.caption} />
                        </li>
                    ))}
                </ol>
                <Replay isVisible={isFinished} onClick={replay} />
            </div>
        </div>
    );
};

const RESPONSE_TIMES: { label: Bilingual; milliseconds: number }[] = [
    {
        label: {
            pt: "Junto com o resto, em Laravel",
            en: "Together with the rest, in Laravel"
        },
        milliseconds: 500
    },
    {
        label: {
            pt: "Num serviço só dela, em Bun e Node.js",
            en: "In its own service, with Bun and Node.js"
        },
        milliseconds: 50
    },
];

const SLOW_MOTION = 5;

const Speed = () => {
    const { ref, step, isFinished, replay } = useSequence<HTMLDivElement>(2, 500 * SLOW_MOTION);

    return (
        <div className={styles.scene}>
            <div className={styles.copy}>
                <h3>
                    <T pt="Separar deixou a autenticação dez vezes mais rápida." en="Splitting it out made authentication ten times faster." />
                </h3>
                <p>
                    <T
                        pt="Tempos médios aproximados, que eu media no Postman. Nos testes de estresse, o serviço separado ficava entre 100 e 200 ms."
                        en="Approximate average times, which I measured in Postman. Under stress tests, the separate service stayed between 100 and 200 ms."
                    />
                </p>
            </div>
            <div ref={ref}>
                <dl className={`${styles.race} ${step > 0 ? styles.isRacing : ""}`}>
                    {RESPONSE_TIMES.map((item) => (
                        <div
                            key={item.milliseconds}
                            style={
                                {
                                    "--duration": `${item.milliseconds * SLOW_MOTION}ms`
                                } as React.CSSProperties
                            }
                        >
                            <dt>
                                <T {...item.label} />
                            </dt>
                            <dd>{item.milliseconds} ms</dd>
                            <span className={styles.lane} aria-hidden="true">
                                <span className={styles.runner} />
                            </span>
                        </div>
                    ))}
                </dl>
                <p className={styles.slow}>
                    <T pt="Corrida em câmera lenta, cinco vezes mais devagar que o real." en="Race in slow motion, five times slower than real life." />
                </p>
                <Replay isVisible={isFinished} onClick={replay} />
            </div>
        </div>
    );
};

export const Evolution = () => {
    return (
        <section className={`${plate.plate} ${plate.board} ${styles.evolution}`} id="evolucao">
            <h2>
                <T pt="Ela nasceu dentro do Discord." en="It was born inside Discord." />
            </h2>
            <Scene
                phase={BY_HAND}
                hasChat
                title={<T pt="Primeiro, à mão" en="First, by hand" />}
                text={
                    <T
                        pt="Escrevi um bot para Discord em JavaScript, com Node.js. O cliente comprava conversando com ele, e era por ele que eu gerenciava as licenças. O pagamento abria num site em PHP, e a autenticação dos scripts também era em PHP. Não havia API: cada parte falava direto com o mesmo banco."
                        en="I wrote a Discord bot in JavaScript with Node.js. Customers bought by talking to it, and I managed the licenses through it. Payment opened on a PHP site, and script authentication ran on PHP too. There was no API: each part talked straight to the same database."
                    />
                }
                boardLabel={{
                    pt: "Bot para Discord, site de compra e autenticação, os três ligados a um banco de dados",
                    en: "Discord bot, checkout site and authentication, all three connected to one database"
                }}
            />
            <Scene
                phase={WITH_AI}
                title={<T pt="Depois, com IA" en="Then, with AI" />}
                text={
                    <T
                        pt="Refiz tudo com ajuda da IA. A compra e o gerenciamento das licenças saíram do Discord e foram para sites em Laravel, ligados a uma API central. A autenticação começou em Laravel e depois virou um serviço à parte, com uma tarefa só: o script pergunta, ela confere no banco e responde."
                        en="I rebuilt everything with the help of AI. Shopping and license management left Discord for Laravel sites connected to a central API. Authentication started out in Laravel and later became its own service with a single job: the script asks, it checks the database and answers."
                    />
                }
                boardLabel={{
                    pt: "Três sites ligados a uma API central, e a autenticação num caminho separado, todos usando um banco de dados só",
                    en: "Three sites connected to a central API, and authentication on a separate path, all using a single database"
                }}
            />
            <Speed />
        </section>
    );
};
