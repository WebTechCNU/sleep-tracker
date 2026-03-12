import React, { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import styles from "./QualityDistribChart.module.css";
import { SleepRecord } from '../../types/sleep';

// Палітра для 5 рівнів якості (від найкращого до найгіршого)
const COLORS = {
  excellent: '#4CAF50', // Чудово (Насичений зелений)
  good: '#81C784',      // Добре (Світло-зелений)
  normal: '#FFD54F',    // Нормально (Жовтий)
  bad: '#FFA726',       // Погано (Помаранчевий)
  terrible: '#FF4B4B'   // Жахливо (Червоний)
};

// Функція для малювання відсотків рівно по центру кожного шматочка
const renderCustomizedLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
  const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
  const x = cx + radius * Math.cos(-midAngle * Math.PI / 180);
  const y = cy + radius * Math.sin(-midAngle * Math.PI / 180);

  // Не малюємо лейбл, якщо відсоток дуже малий (напр., < 5%), щоб цифри не налізали одна на одну
  if (percent < 0.05) return null;

  return (
    <text x={x} y={y} fill="white" textAnchor="middle" dominantBaseline="central" fontSize="12px" fontWeight="bold">
      {`${(percent * 100).toFixed(0)}%`}
    </text>
  );
};

// Інтерфейс для пропсів 
interface SleepQualityChartProps {
  records: SleepRecord[];
}

const SleepQualityChart: React.FC<SleepQualityChartProps> = ({ records }) => {
  
  // Агрегація даних: рахуємо кількість ночей для кожної з 5 категорій
  const { chartData, totalNights } = useMemo(() => {
    // Лічильники для кожного стану
    let excellent = 0, good = 0, normal = 0, bad = 0, terrible = 0;

    records.forEach(record => {
      // Нормалізуємо рядок: переводимо в нижній регістр і прибираємо зайві пробіли
      const moodStr = String(record.mood || '').toLowerCase().trim();

      // Мапимо можливі рядки на наші лічильники (можеш додати свої варіанти)
      if (['excellent', 'чудово', 'відмінно'].includes(moodStr)) {
        excellent++;
      } else if (['good', 'добре'].includes(moodStr)) {
        good++;
      } else if (['bad', 'погано'].includes(moodStr)) {
        bad++;
      } else if (['terrible', 'жахливо'].includes(moodStr)) {
        terrible++;
      } else {
        // Все інше ('normal', 'нормально', порожні або невідомі значення) йде сюди
        normal++;
      }
    });

    // Формуємо масив даних для Recharts. 
    // Порядок тут = порядок у легенді зверху вниз.
    const data = [
      { name: 'Чудово', value: excellent, color: COLORS.excellent },
      { name: 'Добре', value: good, color: COLORS.good },
      { name: 'Нормально', value: normal, color: COLORS.normal },
      { name: 'Погано', value: bad, color: COLORS.bad },
      { name: 'Жахливо', value: terrible, color: COLORS.terrible },
    ].filter(item => item.value > 0); // Прибираємо категорії з 0 ночей

    return { chartData: data, totalNights: records.length };
  }, [records]);

  return (
    <div className={styles.cardContainer}>
      <h3 className={styles.chartTitle}>Розподіл якості сну</h3>

     
<div className={styles.chartWrapper} style={{ height: '250px', width: '100%' }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            
            {/* Текст по центру кільця (Donut) */}
            {/* cx і cy збігаються з координатами самого Pie */}
            <text x="30%" y="54%" textAnchor="middle" dominantBaseline="middle">
              <tspan x="28%" dy="-5" fontSize="24" fontWeight="bold" fill="#333">
                {totalNights}
              </tspan>
            </text>

            <Pie
              data={chartData}
              cx="35%" // Зсуваємо графік ліворуч (за замовчуванням 50%)
              cy="50%" // Центр по вертикалі
              innerRadius={40} // Робить графік "кільцем"
              outerRadius={70}
              paddingAngle={2} // Відступи між сегментами
              dataKey="value"
              labelLine={false} // Вимикаємо зовнішні лінії-вказівники
              label={renderCustomizedLabel} // Наші відсотки всередині
              stroke="none" // Прибираємо бордери навколо шматочків
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            
            {/* Тултіп при наведенні */}
            <Tooltip 
            formatter={(value: number | undefined) => [`${value || 0} ночей`, 'Кількість']} 
            contentStyle={{ 
                borderRadius: '8px', 
                border: 'none', 
                boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                backgroundColor: '#fff',
                color: '#333'
            }}
            />
            
            {/* Легенда справа */}
            <Legend 
              verticalAlign="middle" 
              align="right" 
              layout="vertical"
              iconType="circle" // Круглі іконки
              wrapperStyle={{ 
                right: 50, // Притискаємо до правого краю
                fontSize: '14px', 
                color: '#333',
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