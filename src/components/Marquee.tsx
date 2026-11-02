import { T } from "../i18n/T";
import styles from "./Marquee.module.css";

const MarqueeGroup = () => (
    <div className={styles.group}>
        <span>
            <T pt="Backends que viram produto" en="Backends that ship as product" />
        </span>
        <span>✳</span>
        <span>
            <T pt="2.000+ licenças" en="2,000+ licenses" />
        </span>
        <span>✳</span>
        <span>
            <T pt="Em produção desde 2021" en="In production since 2021" />
        </span>
        <span>✳</span>
        <span>
            <T pt="Remoto · Global" en="Remote · Worldwide" />
        </span>
        <span>✳</span>
        <span>PHP · Laravel · TypeScript · Node.js · MySQL · Lua</span>
        <span>✳</span>
    </div>
);

export const Marquee = () => {
    return (
        <div className={styles.band} aria-hidden="true">
            <div className={styles.strip}>
                <div className={styles.track}>
                    <MarqueeGroup />
                    <MarqueeGroup />
                </div>
            </div>
        </div>
    );
};
