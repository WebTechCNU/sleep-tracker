import React, { useState, useEffect, useMemo } from "react";
import { format } from 'date-fns';
import { uk } from 'date-fns/locale';
import { useNavigate } from 'react-router-dom';

import Layout from "../../component/layout/Layout";
import Header from "../../component/header/Header";
import Calendar from "../../component/Calendar/Calendar";
import WeeklyStats from "../../component/WeeklyStats/WeeklyStats";
import DreamJournal from "../../component/DreamJournal/DreamJournal";
import Modal from "../../component/Modal/Modal";
import { useAuth } from '../../context/AuthContext';

import { SleepRecord, SleepFormData } from '../../types/sleep';
import styles from "./Diary.module.css";

const API_URL = "http://127.0.0.1:8000/api";

const calculateTotalDuration = (records: SleepRecord[]) => {
    if (records.length === 0) return "немає даних";
    let totalMinutes = 0;
    records.forEach(record => {
        if (record.duration) {
            const [hours, minutes] = record.duration.split(':').map(Number);
            totalMinutes += (hours * 60) + minutes;
        }
    });
    const h = Math.floor(totalMinutes / 60);
    const m = totalMinutes % 60;
    return `${h}:${m < 10 ? '0' + m : m}`;
};

const getDurationInMinutes = (durationStr?: string) => {
    if (!durationStr) return 0;
    const [h, m] = durationStr.split(':').map(Number);
    return (h * 60) + m;
};

export default function Diary() {
    const navigate = useNavigate();
    const { token, logout } = useAuth();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedRecord, setSelectedRecord] = useState<SleepRecord | null>(null);
    const [selectedDate, setSelectedDate] = useState<Date>(new Date());
    const [dayRecords, setDayRecords] = useState<SleepRecord[]>([]);
    const [allRecords, setAllRecords] = useState<SleepRecord[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    const authHeaders: HeadersInit | undefined = token ? { Authorization: `Bearer ${token}` } : undefined;

    const parseErrorMessage = async (res: Response) => {
        const text = await res.text();
        try {
            const data = JSON.parse(text);
            return data.detail || data.message || text || res.statusText;
        } catch {
            return text || res.statusText;
        }
    };

    const handleAuthFailure = (res: Response) => {
        if (res.status === 401) {
            alert("Токен недійсний. Будь ласка, увійдіть повторно.");
            logout();
            navigate('/login');
            return true;
        }
        return false;
    };

    // ─── Завантажуємо ВСІ записи з бека один раз при старті ─────────────────
    useEffect(() => {
        if (!token) return;

        const fetchAll = async () => {
            setIsLoading(true);
            try {
                const res = await fetch(`${API_URL}/sleep`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                if (res.ok) {
                    const data: SleepRecord[] = await res.json();
                    setAllRecords(data);
                } else {
                    console.error("Помилка завантаження з сервера", res.status);
                }
            } catch (e) {
                console.error("Сервер недоступний:", e);
            } finally {
                setIsLoading(false);
            }
        };
        fetchAll();
    }, [token]);

    // ─── Фільтруємо записи для вибраного дня ────────────────────────────────
    // Спрацьовує щоразу коли змінюється дата АБО список всіх записів
    useEffect(() => {
        const formattedDate = format(selectedDate, 'yyyy-MM-dd');
        const found = allRecords.filter(r => r.date === formattedDate);
        setDayRecords(found);
    }, [selectedDate, allRecords]);

    // ─── Карта настроїв для календаря ───────────────────────────────────────
    // Перераховується тільки коли змінюється allRecords
    const sleepMoodMap = useMemo(() => {
        const map: Record<string, { mood: string; duration: number }> = {};
        allRecords.forEach(record => {
            const currentDuration = getDurationInMinutes(record.duration);
            if (!map[record.date] || currentDuration > map[record.date].duration) {
                map[record.date] = { mood: record.mood, duration: currentDuration };
            }
        });
        const finalMap: Record<string, string> = {};
        for (const date in map) {
            finalMap[date] = map[date].mood;
        }
        return finalMap;
    }, [allRecords]);

    // ─── Відкрити модалку для нового запису ─────────────────────────────────
    const handleOpenAddModal = () => {
        setSelectedRecord(null);
        setIsModalOpen(true);
    };

    // ─── CREATE ──────────────────────────────────────────────────────────────
    const handleSave = async (formData: SleepFormData) => {
        if (!token) {
            alert("Будь ласка, увійдіть повторно, щоб зберегти запис.");
            return;
        }

        const record: SleepRecord = {
            ...formData,
            id: Date.now(),
            date: format(selectedDate, 'yyyy-MM-dd'),
        };

        try {
            const res = await fetch(`${API_URL}/sleep`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    ...(authHeaders || {}),
                },
                body: JSON.stringify(record),
            });

            if (await handleAuthFailure(res)) return;

            const text = await res.text();
            if (res.ok) {
                const saved: SleepRecord = JSON.parse(text || '{}');
                setAllRecords(prev => [...prev, saved]);
                setIsModalOpen(false);
            } else {
                const message = await parseErrorMessage(res);
                alert(`Помилка сервера при збереженні: ${message}`);
                console.error("Save failed:", res.status, message);
            }
        } catch (e) {
            alert("Помилка мережі. Перевірте чи запущений сервер.");
            console.error(e);
        }
    };

    // ─── UPDATE ──────────────────────────────────────────────────────────────
    const handleUpdate = async (formData: SleepFormData) => {
        if (!selectedRecord) return;
        if (!token) {
            alert("Будь ласка, увійдіть повторно, щоб оновити запис.");
            return;
        }

        const updated: SleepRecord = {
            ...formData,
            id: selectedRecord.id,
            date: selectedRecord.date,
        };

        try {
            const res = await fetch(`${API_URL}/sleep/${updated.id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    ...(authHeaders || {}),
                },
                body: JSON.stringify(updated),
            });

            if (await handleAuthFailure(res)) return;

            if (res.ok) {
                setAllRecords(prev => prev.map(r => r.id === updated.id ? updated : r));
                setIsModalOpen(false);
            } else {
                const message = await parseErrorMessage(res);
                alert(`Помилка сервера при оновленні: ${message}`);
                console.error("Update failed:", res.status, message);
            }
        } catch (e) {
            alert("Помилка мережі. Перевірте чи запущений сервер.");
            console.error(e);
        }
    };

    // ─── DELETE ──────────────────────────────────────────────────────────────
    const handleDelete = async () => {
        if (!selectedRecord) return;
        if (!token) {
            alert("Будь ласка, увійдіть повторно, щоб видалити запис.");
            return;
        }

        try {
            const res = await fetch(`${API_URL}/sleep/${selectedRecord.id}`, {
                method: "DELETE",
                headers: authHeaders,
            });

            if (await handleAuthFailure(res)) return;

            if (res.ok) {
                setAllRecords(prev => prev.filter(r => r.id !== selectedRecord.id));
                setIsModalOpen(false);
            } else {
                const message = await parseErrorMessage(res);
                alert(`Помилка сервера при видаленні: ${message}`);
                console.error("Delete failed:", res.status, message);
            }
        } catch (e) {
            alert("Помилка мережі. Перевірте чи запущений сервер.");
            console.error(e);
        }
    };

    return (
        <>
            <Header />
            <Layout>
                <section className={styles.diarySection}>
                    <section className={styles.calendarSection}>
                        <Calendar
                            selectedDate={selectedDate}
                            onDateSelect={setSelectedDate}
                            sleepMoodMap={sleepMoodMap}
                        />
                    </section>

                    <div className={styles.diaryEntries}>
                        <section className={styles.dayOverviewSection}>
                            <h1 className={styles.day}>
                                {format(selectedDate, 'd MMMM, yyyy', { locale: uk })}
                            </h1>
                            <div className={styles.sleepInfo}>
                                <p className={styles.durationSleep}>
                                    Загальна тривалість сну: {calculateTotalDuration(dayRecords)}
                                </p>
                            </div>
                        </section>

                        <section className={styles.addButtonSection}>
                            <button className={styles.addRecordBtn} onClick={handleOpenAddModal}>
                                Додати запис
                            </button>
                        </section>

                        <section className={styles.recordsSection}>
                            {isLoading ? (
                                <p>Завантаження...</p>
                            ) : dayRecords.length > 0 ? (
                                dayRecords.map((record) => (
                                    <DreamJournal
                                        key={record.id}
                                        startTime={record.timeSleep}
                                        endTime={record.timeWake}
                                        sleepQuality={record.mood}
                                        description={record.notes}
                                        onClick={() => {
                                            setSelectedRecord(record);
                                            setIsModalOpen(true);
                                        }}
                                    />
                                ))
                            ) : (
                                <DreamJournal
                                    startTime=""
                                    endTime=""
                                    sleepQuality=""
                                    onClick={handleOpenAddModal}
                                />
                            )}
                        </section>
                    </div>

                    <section className={styles.WeeklyStatsSection}>
                        <WeeklyStats records={allRecords} />
                    </section>

                    <Modal
                        isOpen={isModalOpen}
                        onClose={() => setIsModalOpen(false)}
                        title={selectedRecord ? "Редагувати запис ✏️" : "Додати запис 🌙"}
                        initialData={selectedRecord}
                        onSave={handleSave}
                        onUpdate={handleUpdate}
                        onDelete={handleDelete}
                    />
                </section>
            </Layout>
        </>
    );
}