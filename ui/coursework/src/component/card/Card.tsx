import { Link } from "react-router-dom";
import styles from "./card.module.css";

type CardProps = {
    to?: string;
    title: string;
    icon: React.ReactNode;
    onClick?: () => void;
};

export function Card({ to, title, icon, onClick }: CardProps) {
    if (onClick && !to) {
        return (
            <div className={styles.card} onClick={onClick}>
                <div className={styles.iconWrapper}>{icon}</div>
                <span className={styles.title}>{title}</span>
            </div>
        );
    }

    return (
        <Link to={to!} className={styles.card} onClick={onClick}>
            <div className={styles.iconWrapper}>{icon}</div>
            <span className={styles.title}>{title}</span>
        </Link>
    );
}