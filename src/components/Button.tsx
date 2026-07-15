import type { AnchorHTMLAttributes, ReactNode } from "react";
import styles from "./Button.module.css";

type Variant = "primary" | "secondary";
type Size = "md" | "lg";

interface ButtonProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
    variant: Variant;
    size?: Size;
    children: ReactNode;
}

export const Button = ({ variant, size = "md", children, className, ...rest }: ButtonProps) => {
    const classes = [styles.btn, styles[variant], size === "lg" ? styles.lg : "", className].filter(Boolean).join(" ");

    return (
        <a className={classes} {...rest}>
            {children}
            <span className={styles.chip} aria-hidden="true">
                <span className={`${styles.arrow} ${styles.arrowA}`}>↗</span>
                <span className={`${styles.arrow} ${styles.arrowB}`}>↗</span>
            </span>
        </a>
    );
};
