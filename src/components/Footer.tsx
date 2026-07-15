import { T } from "../i18n/T";
import styles from "./Footer.module.css";

export const Footer = () => {
    return (
        <footer className={styles.footer}>
            <span>© 2026 Felipe Machado</span>
            <span>
                Imbituba — SC, <T pt="Brasil" en="Brazil" />
            </span>
        </footer>
    );
};
