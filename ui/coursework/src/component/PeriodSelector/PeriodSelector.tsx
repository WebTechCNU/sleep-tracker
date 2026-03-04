import React from "react";
import styles from "./PeriodSelector.module.css";

// 1. Описуємо типи пропсів
interface PeriodSelectorProps {
    activePeriod: string; // Який період зараз активний (приходить від батька)
    onPeriodChange: (period: string) => void; // Функція, щоб повідомити батька про зміну
}

// 2. Деструктуризуємо пропси
export default function PeriodSelector({ activePeriod, onPeriodChange }: PeriodSelectorProps) {
    
    const buttons = ["Тиждень", "Місяць", "Рік", "📅 За період"];

    return (
        <div className={styles.periodSelector}>
            {buttons.map((label) => (
                <button
                    key={label}
                    // 3. Порівнюємо з пропсом, а не локальним стейтом
                    className={`${styles.button} ${activePeriod === label ? styles.active : ""}`}
                    // 4. Викликаємо функцію батька замість локального сеттера
                    onClick={() => onPeriodChange(label)}
                >
                    {label}
                </button>
            ))}
        </div>
    );
}