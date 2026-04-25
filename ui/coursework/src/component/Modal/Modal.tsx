import React, { useState, useEffect } from 'react';
import { SleepRecord, SleepFormData } from '../../types/sleep';
import styles from './Modal.module.css';

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    title: string;
    initialData?: SleepRecord | null;
    onSave: (data: SleepFormData) => void;
    onUpdate: (data: SleepFormData) => void;
    onDelete: () => void;
}

const Modal: React.FC<ModalProps> = ({
    isOpen, onClose, title, initialData,
    onSave, onUpdate, onDelete,
}) => {
    const [selectedMood, setSelectedMood] = useState<string | null>(null);
    const [timeSleep, setTimeSleep] = useState<string>("");
    const [timeWake, setTimeWake] = useState<string>("");
    const [notes, setNotes] = useState<string>("");

    // Заповнюємо або очищаємо форму при кожному відкритті
    useEffect(() => {
        if (isOpen) {
            if (initialData) {
                setTimeSleep(initialData.timeSleep || "");
                setTimeWake(initialData.timeWake || "");
                setSelectedMood(initialData.mood || null);
                setNotes(initialData.notes || "");
            } else {
                setTimeSleep("");
                setTimeWake("");
                setSelectedMood(null);
                setNotes("");
            }
        }
    }, [isOpen, initialData]);

    if (!isOpen) return null;

    const moods = [
        { emoji: '😞', value: 'Terrible', valueUa: 'Жахливо' },
        { emoji: '☹️', value: 'Bad',       valueUa: 'Погано'   },
        { emoji: '😐', value: 'Average',   valueUa: 'Середньо' },
        { emoji: '🙂', value: 'Good',      valueUa: 'Добре'    },
        { emoji: '😁', value: 'Excellent', valueUa: 'Відмінно' },
    ];

    const [hoursSleep, minutesSleep] = timeSleep ? timeSleep.split(":").map(Number) : [0, 0];
    const [hoursWake,  minutesWake ] = timeWake  ? timeWake.split(":").map(Number)  : [0, 0];

    let timeHours   = hoursWake   - hoursSleep;
    let timeMinutes = minutesWake - minutesSleep;
    if (timeMinutes < 0) { timeHours -= 1; timeMinutes += 60; }
    if (timeHours < 0)   { timeHours += 24; }

    const isEditing = !!initialData;

    const handleSave = () => {
        if (!selectedMood) {
            alert("Будь ласка, оцініть якість сну");
            return;
        }

        const formData: SleepFormData = {
            timeSleep,
            timeWake,
            duration: `${timeHours}:${timeMinutes < 10 ? `0${timeMinutes}` : timeMinutes}`,
            mood: selectedMood,
            notes,
        };

        isEditing ? onUpdate(formData) : onSave(formData);
    };

    return (
        <section className={styles.overlay}>
            <div className={styles.modal}>
                <section className={styles.header}>
                    <h3 className={styles.title}>{title}</h3>
                </section>

                <section className={styles.sleepTimes}>
                    <div className={styles.timeInputs}>
                        <div>
                            <p>Ляг</p>
                            <input
                                type="time"
                                className={styles.inptTime}
                                value={timeSleep}
                                onChange={(e) => setTimeSleep(e.target.value)}
                            />
                        </div>
                        <div>
                            <p>Прокинувся</p>
                            <input
                                type="time"
                                className={styles.inptTime}
                                value={timeWake}
                                onChange={(e) => setTimeWake(e.target.value)}
                            />
                        </div>
                    </div>
                    <p className={styles.duration}>
                        Тривалість сну: ~{timeHours}:{timeMinutes < 10 ? `0${timeMinutes}` : timeMinutes}
                    </p>
                </section>

                <section className={styles.sleepQuality}>
                    <p className={styles.moodTitle}>Якість сну</p>
                    <div className={styles.moodOptions}>
                        {moods.map((mood) => (
                            <button
                                key={mood.value}
                                className={`${styles.moodButton} ${selectedMood === mood.value ? styles.activet : ""}`}
                                onClick={() => setSelectedMood(mood.value)}
                                title={mood.valueUa}
                            >
                                {mood.emoji}
                            </button>
                        ))}
                    </div>
                </section>

                <section className={styles.notes}>
                    <p>Нотатки</p>
                    <textarea
                        className={styles.textarea}
                        placeholder="Додайте нотатки про свій сон..."
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                    />
                </section>

                <section className={styles.buttons}>
                    {!isEditing ? (
                        <button className={styles.saveButton} onClick={handleSave}>
                            Зберегти
                        </button>
                    ) : (
                        <div className={styles.editEntry}>
                            <button className={styles.updateButton} onClick={handleSave}>
                                Оновити
                            </button>
                            <button className={styles.deletButton} onClick={onDelete}>
                                Видалити
                            </button>
                        </div>
                    )}
                    <button onClick={onClose} className={styles.cancelButton}>
                        Скасувати
                    </button>
                </section>
            </div>
        </section>
    );
};

export default Modal;