import React, { useState, useEffect } from 'react';
import { format, subDays, subMonths, startOfDay } from 'date-fns';

import Layout from "../../component/layout/Layout";
import Header from "../../component/header/Header";
import PeriodSelector from "../../component/PeriodSelector/PeriodSelector";

import AverageSleepTime from "../../component/AverageSleepTime/AverageSleepTime";
import OverallQuality from "../../component/OverallQuality/OverallQuality";
import SleepDurationChart from "../../component/SleepDurationChart/SleepDurationChart";
import SleepQualityDistributionChart from "../../component/SleepQualityDistributionChart/QualityDistribChart";
import WeeklyStats from '../../component/WeeklyStats/WeeklyStats';
import SleepScheduleChart from '../../component/SleepScheduleChart/SleepScheduleChart';

import {fullMockDatabase} from "../../data/mockData";

import styles from "./Statistics.module.css";

const StatisticsPage: React.FC = () => {
    // Стан для активної кнопки (за замовчуванням "Місяць")
    const [selectedPeriod, setSelectedPeriod] = useState("Місяць");
    
    // Стани для збереження дат
    const [startDate, setStartDate] = useState<Date | null>(null);
    const [endDate, setEndDate] = useState<Date | null>(null);

    // НОВЕ: Ініціалізація дат при першому завантаженні сторінки
    useEffect(() => {
        const today = startOfDay(new Date());
        const initialEndDate = subDays(today, 1);          // Вчора
        const initialStartDate = subMonths(initialEndDate, 1); // Місяць тому від вчора

        setStartDate(initialStartDate);
        setEndDate(initialEndDate);

        console.log("Перше завантаження. Дати встановлено:", initialStartDate, initialEndDate);
        // Тут ідеальне місце для першого запиту на бекенд:
        // fetchStatistics(initialStartDate, initialEndDate);
    }, []); // Порожній масив залежностей означає, що це виконається лише 1 раз при монтуванні

    // Обробка зміни активної кнопки
    const handlePeriodChange = (period: string) => {
        setSelectedPeriod(period);
    };

    // Обробка зміни дат (приходить з PeriodSelector)
    const handleDatesChange = (start: Date, end: Date) => {
        setStartDate(start);
        setEndDate(end);
        
        console.log("Дати оновлено:", start, end);
        // Тут робимо повторний запит на бекенд при зміні періоду:
        // fetchStatistics(start, end);
    };

    return (
        <>
            <Header />
            <Layout>
                { /* Відображення обраного періоду (зручно для дебагу та UX)  */}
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
             
                <section className={styles.statisticsSection}>
                    
                    <div className={styles.sleepDuration}>
                        <SleepDurationChart records={fullMockDatabase} /> {/* Тут потрібно передати реальні дані з бекенду і в усіх нижче теж */}
                    </div>

                    <div className={styles.averageSleepTime}>
                        <AverageSleepTime averageHours={7.5} comparedPreviousPeriod={0.5} />
                    </div>

                    <div className={styles.overallQuality}>
                        <OverallQuality Quality="Good" />
                    </div>

                    <div className={styles.qualityDistribution}>
                        <SleepQualityDistributionChart records={fullMockDatabase} /> 
                    </div>

                    <div className={styles.sleepSchedule}>
                        <SleepScheduleChart records={fullMockDatabase} />
                    </div>

                    <div className={styles.weeklyStats}>
                        <WeeklyStats records={fullMockDatabase} /> 
                    </div>

                </section>
           
            </Layout>
        </>
    );
}

export default StatisticsPage;