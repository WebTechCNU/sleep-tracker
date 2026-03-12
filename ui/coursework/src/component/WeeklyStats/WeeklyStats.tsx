import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, Cell, YAxis } from 'recharts';

import styles from './WeeklyStats.module.css';

import { SleepRecord } from '../../types/sleep'; 

import {parseTimeStringToDecimal } from "../../ParseTime"; 

interface WeeklyStatsProps {
  records: SleepRecord[];
}

const WeeklyStats: React.FC<WeeklyStatsProps> = ({ records }) => {
  const activeColor = "#FFAA2B"; 
  const emptyColor = "#E0E0E0"; // Колір для днів, коли взагалі не було записів (0 год)

  // Обробка даних: групуємо записи по днях тижня і рахуємо середнє
  const { chartData, overallAverage } = useMemo(() => {
    // 1. Створюємо "кошики" для кожного дня тижня.
    // Зберігаємо суму годин і кількість записів, щоб потім знайти середнє.
    const daysStats = [
      { day: 'Нд', totalHours: 0, count: 0 }, // getDay() повертає 0 для неділі
      { day: 'Пн', totalHours: 0, count: 0 }, // 1
      { day: 'Вт', totalHours: 0, count: 0 }, // 2
      { day: 'Ср', totalHours: 0, count: 0 }, // 3
      { day: 'Чт', totalHours: 0, count: 0 }, // 4
      { day: 'Пт', totalHours: 0, count: 0 }, // 5
      { day: 'Сб', totalHours: 0, count: 0 }, // 6
    ];

    let totalSleepAllDays = 0;
    let validRecordsCount = 0;

    // 2. Розподіляємо записи по кошиках
    records.forEach(record => {
      const hours = parseTimeStringToDecimal(record.duration);
      
      // Ігноруємо порожні аписи
      if (!isNaN(hours)) {
        const dateObj = new Date(record.date);
        const dayIndex = dateObj.getDay(); // від 0 (Нд) до 6 (Сб)
        
        daysStats[dayIndex].totalHours += hours;
        daysStats[dayIndex].count += 1;

        totalSleepAllDays += hours;
        validRecordsCount += 1;
      }
    });

    // 3. Формуємо фінальний масив для графіка (Пн-Нд, переносимо Нд в кінець)
    // Зверни увагу: якщо count === 0 (немає записів), hours буде 0
    const rawChartData = daysStats.map(stat => ({
      day: stat.day,
      hours: stat.count > 0 ? Number((stat.totalHours / stat.count).toFixed(1)) : 0
    }));

    // Переставляємо Неділю (індекс 0) в кінець масиву, щоб тиждень починався з Пн
    const sunday = rawChartData.shift();
    if (sunday) rawChartData.push(sunday);

    // 4. Загальна середня тривалість сну за обраний період (для підзаголовка)
    const average = validRecordsCount > 0 
      ? (totalSleepAllDays / validRecordsCount).toFixed(1) 
      : '0.0';

    return { chartData: rawChartData, overallAverage: average };
  }, [records]);

  // Перевіряємо, чи є хоч якісь дані для відображення графіка
  const hasData = chartData.some(item => item.hours > 0);

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>
        Середній сон по днях
      </h3>

      <span className={styles.subtitle}>
        Середня тривалість: {hasData ? `${overallAverage} год` : 'немає даних'}
      </span>

      {!hasData ? (
        <div className={styles.emptyState}>
          <span className={styles.emptyIcon}>😴</span>
          <p className={styles.emptyText}>
            Тут буде ваша статистика сну.<br/>Додайте перший запис!
          </p>
        </div>
      ) : (
        <div className={styles.chartWrapper}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} barSize={25} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
              <XAxis 
                dataKey="day" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#aaa', fontSize: 12 }} 
                dy={8}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: '#aaa', fontSize: 10 }}
                tickFormatter={(value) => `${value}г`} // Додаємо 'г' до шкали Y
              />
              <Tooltip 
                cursor={{ fill: 'transparent' }}
                formatter={(value: number | undefined) => [`${value || 0} год`, 'В середньому']} // Кастомний текст у тултіпі
                contentStyle={{ 
                  borderRadius: '12px', 
                  border: 'none', 
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)' 
                }}
              />
              <Bar 
                dataKey="hours" 
                radius={[5, 5, 0, 0]} 
              >
                {chartData.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    // Якщо за цей день тижня взагалі не було записів, стовпчик буде сірим (або його взагалі не буде видно, бо hours = 0)
                    fill={entry.hours > 0 ? activeColor : emptyColor} 
                  />
                ))} 
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default WeeklyStats;