import { Link } from "react-router-dom";
import styles from "./card.module.css";

type CardProps = {
  to: string;
  title: string;
  icon: React.ReactNode;
};

export function Card({ to, title, icon }: CardProps) {
  return (
    <Link to={to} className={styles.card}>
      <div className={styles.iconWrapper}>{icon}</div>
      <span className={styles.title}>{title}</span>
    </Link>
  );
}
