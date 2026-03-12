import React, { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine, CartesianGrid } from 'recharts';
import styles from './SleepScheduleChart.module.css';
import { SleepRecord } from '../../types/sleep';

interface BedtimeChartProps {
  records: SleepRecord[];
  targetBedtime?: string; // Наприклад "22:30"
}

// 1. Конвертуємо "23:30" у 23.5, а "01:00" у 25.0
const parseTimeToShiftedDecimal = (timeStr: string | undefined): number | null => {
  if (!timeStr || !timeStr.includes(':')) return null;
  const [h, m] = timeStr.split(':');
  const hours = parseInt(h, 10);
  const minutes = parseInt(m, 10);
  
  if (isNaN(hours) || isNaN(minutes)) return null;
  
  let decimal = hours + (minutes / 60);
  
  // Зсуваємо час: якщо людина лягла від 00:00 до 12:00, додаємо 24 години
  if (decimal >= 0 && decimal <= 12) {
    decimal += 24;
  }
  
  return decimal;
};

// 2. Зворотна конвертація для осі Y та Тултіпа: 25.5 -> "01:30"
const formatDecimalToTimeStr = (decimal: number) => {
  const actualHours = Math.floor(decimal) % 24; // 25 % 24 = 1
  const actualMinutes = Math.round((decimal % 1) * 60);
  
  const hh = actualHours.toString().padStart(2, '0');
  const mm = actualMinutes.toString().padStart(2, '0');
  
  return `${hh}:${mm}`;
};

const BedtimeChart: React.FC<BedtimeChartProps> = ({ records, targetBedtime = "22:30" }) => {

  const chartData = useMemo(() => {
    // 7 кошиків, починаємо з Понеділка (1) до Неділі (0)
    const daysStats = [
      { day: 'Нд', sum: 0, count: 0 }, // 0
      { day: 'Пн', sum: 0, count: 0 }, // 1
      { day: 'Вт', sum: 0, count: 0 }, // 2
      { day: 'Ср', sum: 0, count: 0 }, // 3
      { day: 'Чт', sum: 0, count: 0 }, // 4
      { day: 'Пт', sum: 0, count: 0 }, // 5
      { day: 'Сб', sum: 0, count: 0 }, // 6
    ];

    records.forEach(record => {
      const decimalBedtime = parseTimeToShiftedDecimal(record.timeSleep);
      
      if (decimalBedtime !== null) {
        const dayIndex = new Date(record.date).getDay();
        daysStats[dayIndex].sum += decimalBedtime;
        daysStats[dayIndex].count += 1;
      }
    });

    const rawChartData = daysStats.map(stat => ({
      day: stat.day,
      // Рахуємо середнє. Якщо немає записів, повертаємо null, щоб лінія перервалася, а не падала в нуль
      avgBedtime: stat.count > 0 ? (stat.sum / stat.count) : null 
    }));

    // Переносимо Неділю в кінець
    const sunday = rawChartData.shift();
    if (sunday) rawChartData.push(sunday);

    return rawChartData;
  }, [records]);

  // Конвертуємо ціль (Target) у десятковий формат для графіка
  const targetDecimal = parseTimeToShiftedDecimal(targetBedtime);
  const hasData = chartData.some(d => d.avgBedtime !== null);

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>Графік режиму (Час засинання)</h3>
      
      {!hasData ? (
        <div className={styles.emptyState}>Немає даних про час засинання</div>
      ) : (
        <div className={styles.chartWrapper} style={{ height: '250px', marginTop: '20px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 20, right: 30, left: -20, bottom: 0 }}>
              
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
              
              <XAxis 
                dataKey="day" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#666', fontSize: 12 }} 
                dy={10}
              />
              
              <YAxis 
                domain={['dataMin - 1', 'dataMax + 1']} // Динамічний масштаб
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#666', fontSize: 12 }}
                tickFormatter={formatDecimalToTimeStr}
                // reversed={true} // Якщо розкоментувати, "раніше" буде зверху графіка, а "пізніше" (ніч) - знизу
              />
              
              <Tooltip 
                formatter={(value: number | undefined) => [formatDecimalToTimeStr(value as number), 'Середній час засинання']}
                labelStyle={{ color: '#333', fontWeight: 'bold', marginBottom: '4px' }}
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
              />

              {/* Лінія цілі (Target) */}
              {targetDecimal !== null && (
                <ReferenceLine 
                  y={targetDecimal} 
                  stroke="#888" 
                  strokeDasharray="3 3" 
                  label={{ position: 'top', value: 'Target', fill: '#666', fontSize: 12 }} 
                />
              )}

              {/* Сама лінія графіка */}
              <Line 
                type="monotone" 
                dataKey="avgBedtime" 
                stroke="#FFAA2B" 
                strokeWidth={3}
                dot={{ r: 4, fill: '#FFAA2B', strokeWidth: 2, stroke: '#fff' }} 
                activeDot={{ r: 6 }} 
                connectNulls={true} // З'єднує точки, якщо якийсь день пропущено
              />
              
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default BedtimeChart;