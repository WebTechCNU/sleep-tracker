import styles from "./header.module.css";
import StarIcon from "../../icons/StarIcon";
import { Link } from 'react-router-dom';
import { useTheme } from "../../context/ThemeContext";

export default function Header() {
    const { theme, toggleTheme } = useTheme();

    return (
        <header className={styles.header}>
            {/* Лого — веде на головну сторінку */}
            <Link to="/" className={styles.logo}>
                <StarIcon />
                <h1 className={styles.title}>Sleep Helper</h1>
            </Link>

            <div className={styles.rightSide}>
                <Link to="/diary"      className={styles.link}>Щоденник</Link>
                <Link to="/statistics" className={styles.link}>Статистика</Link>

                {/* Перемикач теми */}
                <button className={styles.themeToggle} onClick={toggleTheme}>
                    {theme === "light" ? "🌙" : "☀️"}
                </button>
            </div>
        </header>
    );
}