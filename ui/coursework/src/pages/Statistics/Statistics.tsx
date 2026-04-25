import { useState, useEffect, useMemo } from 'react';
import { format, subDays, subMonths, startOfDay, isWithinInterval, parseISO } from 'date-fns';

import Layout from "../../component/layout/Layout";
import Header from "../../component/header/Header";
import PeriodSelector from "../../component/PeriodSelector/PeriodSelector";
import AverageSleepTime from "../../component/AverageSleepTime/AverageSleepTime";
import OverallQuality from "../../component/OverallQuality/OverallQuality";
import SleepDurationChart from "../../component/SleepDurationChart/SleepDurationChart";
import SleepQualityDistributionChart from "../../component/SleepQualityDistributionChart/QualityDistribChart";
import WeeklyStats from '../../component/WeeklyStats/WeeklyStats';
import SleepScheduleChart from '../../component/SleepScheduleChart/SleepScheduleChart';
import { useAuth } from '../../context/AuthContext';
import { SleepRecord } from '../../types/sleep';
import { parseTimeStringToDecimal } from '../../ParseTime';
import styles from "./Statistics.module.css";

const API_URL = "http://127.0.0.1:8000/api";

// ─── Групуємо записи одного дня в один ───────────────────────────────────────
// Якщо за день є 2+ записи — сумуємо duration, беремо mood найдовшого сну
const groupRecordsByDay = (records: SleepRecord[]): SleepRecord[] => {
    const map: Record<string, SleepRecord[]> = {};

    records.forEach(record => {
        if (!map[record.date]) map[record.date] = [];
        map[record.date].push(record);
    });

    return Object.entries(map).map(([date, dayRecords]) => {
        if (dayRecords.length === 1) return dayRecords[0];

        // Сумуємо хвилини
        let totalMinutes = 0;
        dayRecords.forEach(r => {
            const [h, m] = r.duration.split(':').map(Number);
            totalMinutes += h * 60 + m;
        });

        const h = Math.floor(totalMinutes / 60);
        const m = totalMinutes % 60;
        const totalDuration = `${h}:${m < 10 ? '0' + m : m}`;

        // Mood беремо від найдовшого запису
        const longest = dayRecords.reduce((a, b) =>
            parseTimeStringToDecimal(a.duration) >= parseTimeStringToDecimal(b.duration) ? a : b
        );

        return {
            ...longest,
            date,
            duration: totalDuration,
        };
    }).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
};

// ─── Рахуємо середню тривалість сну в годинах ────────────────────────────────
const calcAverageHours = (records: SleepRecord[]): number | null => {
    if (records.length === 0) return null;
    const total = records.reduce((sum, r) => sum + parseTimeStringToDecimal(r.duration), 0);
    return Math.round((total / records.length) * 10) / 10;
};

// ─── Визначаємо загальну якість сну за період ────────────────────────────────
const MOOD_SCORE: Record<string, number> = {
    Excellent: 5,
    Good: 4,
    Average: 3,
    Bad: 2,
    Terrible: 1,
};

const calcOverallQuality = (records: SleepRecord[]): string | null => {
    if (records.length === 0) return null;

    const total = records.reduce((sum, r) => sum + (MOOD_SCORE[r.mood] ?? 3), 0);
    const avg = total / records.length;

    if (avg >= 4.5) return "Excellent";
    if (avg >= 3.5) return "Good";
    if (avg >= 2.5) return "Average";
    if (avg >= 1.5) return "Bad";
    return "Terrible";
};

// ─── Фільтруємо записи по періоду ────────────────────────────────────────────
const filterByPeriod = (records: SleepRecord[], start: Date, end: Date): SleepRecord[] => {
    return records.filter(r => {
        const date = parseISO(r.date);
        return isWithinInterval(date, { start, end });
    });
};

// ─── Компонент ───────────────────────────────────────────────────────────────
const StatisticsPage: React.FC = () => {
    const { token } = useAuth();
    const [selectedPeriod, setSelectedPeriod] = useState("Місяць");
    const [startDate, setStartDate] = useState<Date | null>(null);
    const [endDate, setEndDate] = useState<Date | null>(null);
    const [allRecords, setAllRecords] = useState<SleepRecord[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    // ─── Завантажуємо всі записи з бека один раз ─────────────────────────────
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

    // ─── Ініціалізація дат (останній місяць) ─────────────────────────────────
    useEffect(() => {
        const today = startOfDay(new Date());
        const initialEnd = subDays(today, 1);
        const initialStart = subMonths(initialEnd, 1);
        setStartDate(initialStart);
        setEndDate(initialEnd);
    }, []);

    const handlePeriodChange = (period: string) => setSelectedPeriod(period);

    const handleDatesChange = (start: Date, end: Date) => {
        setStartDate(start);
        setEndDate(end);
    };

    // ─── Записи за поточний період (згруповані по дню) ────────────────────────
    const periodRecords = useMemo(() => {
        if (!startDate || !endDate) return [];
        const filtered = filterByPeriod(allRecords, startDate, endDate);
        return groupRecordsByDay(filtered);
    }, [allRecords, startDate, endDate]);

    // ─── Записи за попередній період (для порівняння) ─────────────────────────
    const prevPeriodRecords = useMemo(() => {
        if (!startDate || !endDate) return [];
        const periodLength = endDate.getTime() - startDate.getTime();
        const prevEnd = new Date(startDate.getTime() - 1);
        const prevStart = new Date(prevEnd.getTime() - periodLength);
        const filtered = filterByPeriod(allRecords, prevStart, prevEnd);
        return groupRecordsByDay(filtered);
    }, [allRecords, startDate, endDate]);

    // ─── Обчислення карточок ──────────────────────────────────────────────────
    const averageHours = useMemo(() => calcAverageHours(periodRecords), [periodRecords]);
    const prevAverageHours = useMemo(() => calcAverageHours(prevPeriodRecords), [prevPeriodRecords]);
    const comparedPreviousPeriod = useMemo(() => {
        if (averageHours === null || prevAverageHours === null) return null;
        return Math.round((averageHours - prevAverageHours) * 10) / 10;
    }, [averageHours, prevAverageHours]);
    const overallQuality = useMemo(() => calcOverallQuality(periodRecords), [periodRecords]);

    return (
        <>
            <Header />
            <Layout>
                {startDate && endDate && (
                    <p style={{ color: '#5a6a78', marginBottom: '20px' }}>
                        Дані за період:
                        <strong> {format(startDate, 'dd.MM.yyyy')} </strong> —
                        <strong> {format(endDate, 'dd.MM.yyyy')} </strong>
                    </p>
                )}

                <section className={styles.selectDateSection}>
                    <PeriodSelector
                        activePeriod={selectedPeriod}
                        onPeriodChange={handlePeriodChange}
                        onCustomDatesChange={handleDatesChange}
                    />
                </section>

                {isLoading ? (
                    <p>Завантаження...</p>
                ) : (
                    <section className={styles.statisticsSection}>

                        <div className={styles.sleepDuration}>
                            <SleepDurationChart records={periodRecords} />
                        </div>

                        <div className={styles.averageSleepTime}>
                            <AverageSleepTime
                                averageHours={averageHours}
                                comparedPreviousPeriod={comparedPreviousPeriod}
                            />
                        </div>

                        <div className={styles.overallQuality}>
                            <OverallQuality Quality={overallQuality} />
                        </div>

                        <div className={styles.qualityDistribution}>
                            <SleepQualityDistributionChart records={periodRecords} />
                        </div>

                        <div className={styles.sleepSchedule}>
                            <SleepScheduleChart records={periodRecords} />
                        </div>

                        <div className={styles.weeklyStats}>
                            <WeeklyStats records={periodRecords} />
                        </div>

                    </section>
                )}
            </Layout>
        </>
    );
}

export default StatisticsPage;