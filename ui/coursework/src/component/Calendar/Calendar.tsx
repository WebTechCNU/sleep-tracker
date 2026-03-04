import React, { useState } from 'react';
import { 
  format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, 
  eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths, isToday
} from 'date-fns';
import { uk } from 'date-fns/locale';
import styles from './calendar.module.css'; 

interface CalendarProps {
  selectedDate: Date;
  onDateSelect: (date: Date) => void;
  //пропс для карти настроїв
  sleepMoodMap: Record<string, string>; 
}

// Функція для визначення кольору за настроєм
const getMoodColor = (mood: string) => {
    switch(mood) {
        case "Excellent": return "#4caf50"; // Зелений
        case "Good": return "#8bc34a";      // Світло-зелений
        case "Average": return "#ffeb3b";   // Жовтий
        case "Bad": return "#ff9800";       // Помаранчевий
        case "Terrible": return "#f44336";  // Червоний
        default: return "transparent";
    }
};

const Calendar: React.FC<CalendarProps> = ({ selectedDate, onDateSelect, sleepMoodMap }) => {
  const [currentDate, setCurrentDate] = useState(new Date());

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart, { weekStartsOn: 1 });
  const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });

  const calendarDays = eachDayOfInterval({ start: startDate, end: endDate });
  const weekDays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'];

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <button onClick={prevMonth} className={styles.navButton}>&lt;</button>
        <h2 className={styles.title}>
          {format(currentDate, 'LLLL yyyy', { locale: uk })}
        </h2>
        <button onClick={nextMonth} className={styles.navButton}>&gt;</button>
      </div>

      <div className={styles.gridHeader}>
        {weekDays.map((day) => (
          <div key={day} className={styles.weekdayName}>{day}</div>
        ))}
      </div>

      <div className={styles.grid}>
        {calendarDays.map((day) => {
            const isSelected = isSameDay(day, selectedDate);
            const isCurrentMonth = isSameMonth(day, monthStart);
            const isTodayDate = isToday(day);

            
            const dateKey = format(day, 'yyyy-MM-dd');
            const dayMood = sleepMoodMap[dateKey]; 

            const dayClasses = `
              ${styles.day} 
              ${!isCurrentMonth ? styles.outsideMonth : ''} 
              ${isSelected ? styles.selected : ''}
              ${isTodayDate ? styles.today : ''}
            `;

            return (
              <div 
                key={day.toString()}
                className={dayClasses}
                onClick={() => onDateSelect(day)}
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }} 
              >
                <span>{format(day, 'd')}</span>
                
               
                <div style={{
                    height: '6px',
                    width: '6px',
                    borderRadius: '50%',
                    marginTop: '2px', 
                    backgroundColor: dayMood ? getMoodColor(dayMood) : 'transparent'
                }} />
              </div>
            );
        })}
      </div>
    </div>
  );
};

export default Calendar;