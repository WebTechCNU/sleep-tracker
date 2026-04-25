import React, { useMemo } from "react";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

import styles from "./SleepDurationChart.module.css";
import { SleepRecord } from '../../types/sleep';
import { parseTimeStringToDecimal } from "../../ParseTime";
import { useTheme } from "../../context/ThemeContext";

const SleepDurationChart: React.FC<{ records: SleepRecord[] }> = ({ records }) => {
  const { theme } = useTheme();
  const isLight = theme === 'light';

  // ─── Кольори залежно від теми ─────────────────────────────────────────────
  const textColor      = isLight ? '#666'    : '#8a9bb0';
  const gridColor      = isLight ? '#e0e0e0' : '#2e4057';
  const tooltipBg      = isLight ? '#1c1c1c' : '#0f1923';
  const tooltipText    = '#ffffff';

  const chartData = useMemo(() => {
    const sortedRecords = [...records].sort((a, b) =>
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );
    return sortedRecords.map(record => ({
      ...record,
      numericDuration: parseTimeStringToDecimal(record.duration),
    }));
  }, [records]);

  // ─── Кастомний Tooltip ────────────────────────────────────────────────────
  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const dateObj = new Date(data.date);
      const formattedDate = dateObj.toLocaleDateString('uk-UA', { day: 'numeric', month: 'long' });

      return (
        <div style={{
          backgroundColor: tooltipBg,
          color: tooltipText,
          padding: '12px 16px',
          borderRadius: '8px',
          boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
          fontSize: '12px',
          lineHeight: '1.4'
        }}>
          <div style={{ fontWeight: '700', marginBottom: '8px' }}>{formattedDate}</div>
          <div style={{ marginBottom: '4px' }}>Тривалість: {data.numericDuration} год</div>
          <div style={{ marginBottom: '4px' }}>Якість: {data.mood || 'Нормально'}</div>
          {data.notes && (
            <div style={{ fontStyle: 'italic', opacity: 0.7, marginTop: '8px' }}>
              *Нотатка: {data.notes}*
            </div>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className={styles.chartContainer}>
      <h3 className={styles.chartTitle}>Тривалість сну</h3>

      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={chartData}
          margin={{ top: 20, right: 0, left: -20, bottom: 0 }}
          onContextMenu={(_, e) => e.preventDefault()}
        >
          <defs>
            <linearGradient id="colorUv" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor="#FFA726" stopOpacity={1} />
              <stop offset="95%" stopColor="#FFA726" stopOpacity={0} />
            </linearGradient>
          </defs>

          <CartesianGrid vertical={false} stroke={gridColor} />

          <XAxis
            dataKey="date"
            tickFormatter={(fullDate) => new Date(fullDate).getDate().toString()}
            axisLine={false}
            tickLine={false}
            tick={{ fontSize: 10, fill: textColor }}
            padding={{ left: 10, right: 10 }}
          />

          <YAxis
            axisLine={false}
            tickLine={false}
            allowDecimals={false}
            domain={[0, 'auto']}
            tickFormatter={(value) => `${value} год`}
            tick={{ fontSize: 10, fill: textColor }}
            width={60}
          />

          <Tooltip
            content={<CustomTooltip />}
            cursor={{ stroke: gridColor, strokeDasharray: '3 3' }}
          />

          <Area
            type="monotone"
            dataKey="numericDuration"
            stroke="#ff9626"
            strokeWidth={2}
            fill="url(#colorUv)"
            fillOpacity={1}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default SleepDurationChart;