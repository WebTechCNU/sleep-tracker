import React, { useState } from "react";
import { subDays, subMonths, subYears, startOfDay } from "date-fns"; // Додаємо імпорти date-fns
import styles from "./PeriodSelector.module.css";
import Calendar from "../Calendar/Calendar"; 

interface PeriodSelectorProps {
    activePeriod: string;
    onPeriodChange: (period: string) => void;
    onCustomDatesChange?: (startDate: Date, endDate: Date) => void; 
}

export default function PeriodSelector({ 
    activePeriod, 
    onPeriodChange,
    onCustomDatesChange
}: PeriodSelectorProps) {
    const buttons = ["Тиждень", "Місяць", "Рік", "📅 За період"];

    const [rangeStart, setRangeStart] = useState<Date | null>(null);
    const [rangeEnd, setRangeEnd] = useState<Date | null>(null);
    const [isCalendarOpen, setIsCalendarOpen] = useState<boolean>(false);
    const [error, setError] = useState<string>("");

    const handleButtonClick = (label: string) => {
        // Завжди повідомляємо батька про зміну активної кнопки
        onPeriodChange(label);

        if (label === "📅 За період") {
            setIsCalendarOpen(true);
        } else {
            // Якщо вибрали стандартний період - закриваємо календар і чистимо помилки
            setIsCalendarOpen(false);
            setError("");

            // Розрахунок дат
            const today = startOfDay(new Date()); // Початок сьогоднішнього дня (00:00)
            const endDate = subDays(today, 1);    // Кінець завжди "вчора"
            let startDate = new Date();

            // Визначаємо початкову дату залежно від обраної кнопки
            if (label === "Тиждень") {
                startDate = subDays(today, 8); // 8 днів від поточного
            } else if (label === "Місяць") {
                startDate = subMonths(endDate, 1); // 1 місяць тому від вчора
            } else if (label === "Рік") {
                startDate = subYears(endDate, 1); // 1 рік тому від вчора
            }

            // Зберігаємо ці дати в локальний стейт (щоб якщо користувач потім 
            // відкриє календар, там вже був виділений цей період)
            setRangeStart(startDate);
            setRangeEnd(endDate);

            // Одразу відправляємо нові розраховані дати батьківському компоненту
            if (onCustomDatesChange) {
                onCustomDatesChange(startDate, endDate);
            }
        }
    };

    // Обробка кліку по даті в календарі (залишається як було)
    const handleDateSelect = (date: Date) => {
        if (!rangeStart || (rangeStart && rangeEnd)) {
            setRangeStart(date);
            setRangeEnd(null);
            setError("");
            return;
        }

        if (date < rangeStart) {
            setRangeStart(date);
            return;
        }

        const diffTime = date.getTime() - rangeStart.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays < 6) {
            setError("Період має становити не менше 7 днів.");
            return;
        }

        setRangeEnd(date);
        setError("");
        
        if (onCustomDatesChange) {
            onCustomDatesChange(rangeStart, date);
        }
    };

    const handleClose = () => {
        setIsCalendarOpen(false);
    };

    const getHelperText = () => {
        if (!rangeStart) return "Оберіть початкову дату";
        if (!rangeEnd) return "Оберіть кінцеву дату";
        return "✅ Період обрано";
    };

    return (
        <div className={styles.wrapper}>
            <div className={styles.periodSelector}>
                {buttons.map((label) => (
                    <button
                        key={label}
                        className={`${styles.button} ${activePeriod === label ? styles.active : ""}`}
                        onClick={() => handleButtonClick(label)}
                    >
                        {label}
                    </button>
                ))}
            </div>

            {activePeriod === "📅 За період" && isCalendarOpen && (
                <div className={styles.modalOverlay} onClick={handleClose}>
                    <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
                        <div className={styles.modalHeader}>
                            <p className={styles.helperText}>{getHelperText()}</p>
                            <button className={styles.closeButton} onClick={handleClose} title="Закрити">
                                ✕
                            </button>
                        </div>
                        
                        <Calendar 
                            startDate={rangeStart}
                            endDate={rangeEnd}
                            onDateSelect={handleDateSelect}
                        />
                        
                        {error && <p className={styles.errorText}>{error}</p>}
                    </div>
                </div>
            )}
        </div>
    );
}