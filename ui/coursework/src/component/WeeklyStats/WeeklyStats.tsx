import React from 'react';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, Cell, YAxis } from 'recharts';
import styles from './WeeklyStats.module.css';

interface DailyData {
  day: string;
  hours: number;
}

const mockData: DailyData[] = [
  { day: 'Пн', hours: 6.5 },
  { day: 'Вт', hours: 7.2 },
  { day: 'Ср', hours: 0 },   
  { day: 'Чт', hours: 8.0 },
  { day: 'Пт', hours: 5.5 },
  { day: 'Сб', hours: 9.0 },
  { day: 'Нд', hours: 10 },
];

const WeeklyStats = ({ data = mockData }: { data?: DailyData[] }) => {
  const hasData = data.some(item => item.hours > 0);
  const activeColor = "#FFAA2B"; 
  const emptyColor = "#E0E0E0";

  const averageSleep = hasData 
    ? (data.reduce((sum, item) => sum + item.hours, 0) / data.length).toFixed(1) + ' год' 
    : 'немає даних';

  return (
    <div className={styles.container}>
      <h3 className={styles.title}>
        Статистика за тиждень
      </h3>

      <span className={styles.subtitle}>
        Середня тривалість сну: {averageSleep}
      </span>

      {!hasData ? (
        <div className={styles.emptyState}>
          <span className={styles.emptyIcon}>😴</span>
          <p className={styles.emptyText}>
            Тут буде ваша статистика сну. <br/> Додайте перший запис!
          </p>
        </div>
      ) : (
        <div className={styles.chartWrapper}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} barSize={25}>
              <XAxis 
                dataKey="day" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#aaa', fontSize: 12 }} 
                dy={8}
              />
              <YAxis
                width="auto"
                axisLine={false}
              />
              <Tooltip 
                cursor={{ fill: 'transparent' }}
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
                {data.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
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