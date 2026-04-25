import React, { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import styles from "./QualityDistribChart.module.css";
import { SleepRecord } from '../../types/sleep';
import { useTheme } from '../../context/ThemeContext';

const COLORS = {
  excellent: '#4CAF50',
  good:      '#81C784',
  normal:    '#FFD54F',
  bad:       '#FFA726',
  terrible:  '#FF4B4B'
};

const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * Math.PI / 180);
  const y = cy + radius * Math.sin(-midAngle * Math.PI / 180);
  if (percent < 0.05) return null;
  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize="12px" fontWeight="bold">
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

interface SleepQualityChartProps {
  records: SleepRecord[];
}

const SleepQualityChart: React.FC<SleepQualityChartProps> = ({ records }) => {
  const { theme } = useTheme();
  const isLight = theme === 'light';

  // ─── Кольори залежно від теми ─────────────────────────────────────────────
  const textColor    = isLight ? '#333'    : '#e8edf2';
  const tooltipBg    = isLight ? '#ffffff' : '#1c2a38';
  const tooltipColor = isLight ? '#333'    : '#e8edf2';

  const { chartData, totalNights } = useMemo(() => {
    let excellent = 0, good = 0, normal = 0, bad = 0, terrible = 0;

    records.forEach(record => {
      const moodStr = String(record.mood || '').toLowerCase().trim();
      if      (['excellent', 'чудово', 'відмінно'].includes(moodStr)) excellent++;
      else if (['good', 'добре'].includes(moodStr))                   good++;
      else if (['bad', 'погано'].includes(moodStr))                   bad++;
      else if (['terrible', 'жахливо'].includes(moodStr))             terrible++;
      else                                                             normal++;
    });

    const data = [
      { name: 'Чудово',    value: excellent, color: COLORS.excellent },
      { name: 'Добре',     value: good,      color: COLORS.good      },
      { name: 'Нормально', value: normal,    color: COLORS.normal    },
      { name: 'Погано',    value: bad,       color: COLORS.bad       },
      { name: 'Жахливо',   value: terrible,  color: COLORS.terrible  },
    ].filter(item => item.value > 0);

    return { chartData: data, totalNights: records.length };
  }, [records]);

  return (
    <div className={styles.cardContainer}>
      <h3 className={styles.chartTitle}>Розподіл якості сну</h3>

      <div className={styles.chartWrapper} style={{ height: '250px', width: '100%' }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>

            {/* Текст по центру кільця */}
            <text x="30%" y="54%" textAnchor="middle" dominantBaseline="middle">
              <tspan x="28%" dy="-5" fontSize="24" fontWeight="bold" fill={textColor}>
                {totalNights}
              </tspan>
            </text>

            <Pie
              data={chartData}
              cx="35%"
              cy="50%"
              innerRadius={40}
              outerRadius={70}
              paddingAngle={2}
              dataKey="value"
              labelLine={false}
              label={renderCustomizedLabel}
              stroke="none"
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>

            <Tooltip
              formatter={(value: number | undefined) => [`${value || 0} ночей`, 'Кількість']}
              contentStyle={{
                borderRadius: '8px',
                border: 'none',
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                backgroundColor: tooltipBg,
                color: tooltipColor,
              }}
            />

            <Legend
              verticalAlign="middle"
              align="right"
              layout="vertical"
              iconType="circle"
              wrapperStyle={{
                right: 50,
                fontSize: '14px',
                color: textColor,
                lineHeight: '24px'
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default SleepQualityChart;