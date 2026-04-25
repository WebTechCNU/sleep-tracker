import React, { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine, CartesianGrid } from 'recharts';
import styles from './SleepScheduleChart.module.css';
import { SleepRecord } from '../../types/sleep';
import { useTheme } from '../../context/ThemeContext';

interface BedtimeChartProps {
  records: SleepRecord[];
  targetBedtime?: string;
}

const parseTimeToShiftedDecimal = (timeStr: string | undefined): number | null => {
  if (!timeStr || !timeStr.includes(':')) return null;
  const [h, m] = timeStr.split(':');
  const hours = parseInt(h, 10);
  const minutes = parseInt(m, 10);
  if (isNaN(hours) || isNaN(minutes)) return null;
  let decimal = hours + (minutes / 60);
  if (decimal >= 0 && decimal <= 12) decimal += 24;
  return decimal;
};

const formatDecimalToTimeStr = (decimal: number) => {
  const actualHours = Math.floor(decimal) % 24;
  const actualMinutes = Math.round((decimal % 1) * 60);
  return `${actualHours.toString().padStart(2, '0')}:${actualMinutes.toString().padStart(2, '0')}`;
};

const BedtimeChart: React.FC<BedtimeChartProps> = ({ records, targetBedtime = "22:30" }) => {
  const { theme } = useTheme();
  const isLight = theme === 'light';

  // ─── Кольори залежно від теми ─────────────────────────────────────────────
  const textColor    = isLight ? '#666'    : '#8a9bb0';
  const gridColor    = isLight ? '#eee'    : '#2e4057';
  const tooltipBg    = isLight ? '#ffffff' : '#1c2a38';
  const tooltipColor = isLight ? '#333'    : '#e8edf2';
  const refLineColor = isLight ? '#888'    : '#8a9bb0';

  const chartData = useMemo(() => {
    const daysStats = [
      { day: 'Нд', sum: 0, count: 0 },
      { day: 'Пн', sum: 0, count: 0 },
      { day: 'Вт', sum: 0, count: 0 },
      { day: 'Ср', sum: 0, count: 0 },
      { day: 'Чт', sum: 0, count: 0 },
      { day: 'Пт', sum: 0, count: 0 },
      { day: 'Сб', sum: 0, count: 0 },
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
      avgBedtime: stat.count > 0 ? (stat.sum / stat.count) : null
    }));

    const sunday = rawChartData.shift();
    if (sunday) rawChartData.push(sunday);
    return rawChartData;
  }, [records]);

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

              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />

              <XAxis
                dataKey="day"
                axisLine={false}
                tickLine={false}
                tick={{ fill: textColor, fontSize: 12 }}
                dy={10}
              />

              <YAxis
                domain={['dataMin - 1', 'dataMax + 1']}
                axisLine={false}
                tickLine={false}
                tick={{ fill: textColor, fontSize: 12 }}
                tickFormatter={formatDecimalToTimeStr}
              />

              <Tooltip
                formatter={(value: number | undefined) => [
                  formatDecimalToTimeStr(value as number),
                  'Середній час засинання'
                ]}
                labelStyle={{ color: tooltipColor, fontWeight: 'bold', marginBottom: '4px' }}
                contentStyle={{
                  borderRadius: '8px',
                  border: 'none',
                  boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
                  backgroundColor: tooltipBg,
                  color: tooltipColor,
                }}
              />

              {targetDecimal !== null && (
                <ReferenceLine
                  y={targetDecimal}
                  stroke={refLineColor}
                  strokeDasharray="3 3"
                  label={{ position: 'top', value: 'Target', fill: refLineColor, fontSize: 12 }}
                />
              )}

              <Line
                type="monotone"
                dataKey="avgBedtime"
                stroke="#FFAA2B"
                strokeWidth={3}
                dot={{ r: 4, fill: '#FFAA2B', strokeWidth: 2, stroke: '#fff' }}
                activeDot={{ r: 6 }}
                connectNulls={true}
              />

            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default BedtimeChart;