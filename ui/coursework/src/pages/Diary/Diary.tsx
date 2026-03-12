import React, { useState, useEffect,useMemo } from "react";
import { format } from 'date-fns'; 
import { uk } from 'date-fns/locale'; 

import Layout from "../../component/layout/Layout";
import Header from "../../component/header/Header";
import Calendar from "../../component/Calendar/Calendar";
import WeeklyStats from "../../component/WeeklyStats/WeeklyStats";
import DreamJournal from "../../component/DreamJournal/DreamJournal";
import Modal from "../../component/Modal/Modal";

import { SleepRecord } from '../../types/sleep'; 
import {fullMockDatabase} from "../../data/mockData";

import styles from "./Diary.module.css";

// Допоміжна функція для додавання часу 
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
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedRecord, setSelectedRecord] = useState<SleepRecord | null>(null);
    const [selectedDate, setSelectedDate] = useState<Date>(new Date());
    const [dayRecords, setDayRecords] = useState<SleepRecord[]>([]);

    useEffect(() => {
        const formattedDate = format(selectedDate, 'yyyy-MM-dd');
        const foundRecords = fullMockDatabase.filter(record => record.date === formattedDate);
        setDayRecords(foundRecords);
    }, [selectedDate]);

    //  РОБИМО КАРТУ НАСТРОЇВ ДЛЯ КАЛЕНДАРЯ
    // Використовуємо useMemo, щоб не перераховувати це при кожному кліку
    const sleepMoodMap = useMemo(() => {
        const map: Record<string, { mood: string, duration: number }> = {};

        fullMockDatabase.forEach(record => {
            const currentDuration = getDurationInMinutes(record.duration);
            
            // Якщо для цієї дати ще немає запису в словнику, або поточний запис довший за збережений
            if (!map[record.date] || currentDuration > map[record.date].duration) {
                map[record.date] = { 
                    mood: record.mood, 
                    duration: currentDuration 
                };
            }
        });

        // Перетворюємо об'єкт у простіший вигляд: { "2026-02-23": "Good", "2026-02-20": "Excellent" }
        const finalMap: Record<string, string> = {};
        for (const date in map) {
            finalMap[date] = map[date].mood;
        }
        
        return finalMap;
    }, []); // Коли з'явиться справжня БД, сюди треба буде передати [mockSleepDatabase]

    const handleOpenAddModal = () => {
        setSelectedRecord(null);
        setIsModalOpen(true);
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
                                    {/*  Викликаємо функцію для підрахунку загального часу */}
                                    Загальна тривалість сну: {calculateTotalDuration(dayRecords)}
                                </p>
                            </div>
                        </section>

                        <section className={styles.addButtonSection}>
                           <button className={styles.addRecordBtn} onClick={handleOpenAddModal}>Додати запис</button>
                        </section>
                            
                        <section className={styles.recordsSection}>
                             {/*  3. Перевіряємо, чи є в масиві елементи */}
                             {dayRecords.length > 0 ? (
                                // Виводимо всі записи через .map()
                                dayRecords.map((record) => (
                                    <DreamJournal 
                                        key={record.id} // Обов'язковий ключ для списків у React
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
                                // Якщо масив порожній, показуємо кнопку-пустушку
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
                        <WeeklyStats records={fullMockDatabase} /> 
                    </section>

                    <Modal 
                        isOpen={isModalOpen} 
                        onClose={() => setIsModalOpen(false)} 
                        title={selectedRecord ? "Редагувати запис✏️" : "Додати запис🌙"}
                        initialData={selectedRecord} 
                    />
                </section>
            </Layout>
        </>
    );
}