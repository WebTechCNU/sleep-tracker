import React, { useState } from 'react';
import { 
  format, startOfMonth, endOfMonth, startOfWeek, endOfWeek, 
  eachDayOfInterval, isSameMonth, isSameDay, addMonths, subMonths, isToday, isWithinInterval
} from 'date-fns';
import { uk } from 'date-fns/locale';
import styles from './calendar.module.css'; 

interface CalendarProps {
  selectedDate?: Date | null; // Зробили необов'язковим для гнучкості
  startDate?: Date | null;    // Новий пропс: початок періоду
  endDate?: Date | null;      // Новий пропс: кінець періоду
  onDateSelect: (date: Date) => void;
  sleepMoodMap?: Record<string, string>; // Зробив необов'язковим, щоб не ламалось, якщо карти немає
}

const getMoodColor = (mood: string) => {
    // ... ваш код залишається без змін
    switch(mood) {
        case "Excellent": return "#4caf50";
        case "Good": return "#8bc34a";
        case "Average": return "#ffeb3b";
        case "Bad": return "#ff9800";
        case "Terrible": return "#f44336";
        default: return "transparent";
    }
};

const Calendar: React.FC<CalendarProps> = ({ 
    selectedDate, 
    startDate, 
    endDate, 
    onDateSelect, 
    sleepMoodMap = {} 
}) => {
  const [currentDate, setCurrentDate] = useState(startDate || selectedDate || new Date());

  const nextMonth = () => setCurrentDate(addMonths(currentDate, 1));
  const prevMonth = () => setCurrentDate(subMonths(currentDate, 1));

  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const gridStartDate = startOfWeek(monthStart, { weekStartsOn: 1 });
  const gridEndDate = endOfWeek(monthEnd, { weekStartsOn: 1 });

  const calendarDays = eachDayOfInterval({ start: gridStartDate, end: gridEndDate });
  const weekDays = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Нд'];

  return (
    <div className={styles.container}>
      {/* Шапка календаря (без змін) */}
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
            const isCurrentMonth = isSameMonth(day, monthStart);
            const isTodayDate = isToday(day);
            
            // Логіка підсвічування діапазону або однієї дати
            const isSelectedSingle = selectedDate ? isSameDay(day, selectedDate) : false;
            const isSelectedStart = startDate ? isSameDay(day, startDate) : false;
            const isSelectedEnd = endDate ? isSameDay(day, endDate) : false;
            
            // Чи знаходиться день між початком і кінцем?
            const isInRange = startDate && endDate && isWithinInterval(day, { start: startDate, end: endDate });

            const dateKey = format(day, 'yyyy-MM-dd');
            const dayMood = sleepMoodMap[dateKey]; 

            const dayClasses = `
              ${styles.day} 
              ${!isCurrentMonth ? styles.outsideMonth : ''} 
              ${isTodayDate ? styles.today : ''}
              ${isSelectedSingle || isSelectedStart || isSelectedEnd ? styles.selected : ''}
              ${isInRange && !isSelectedStart && !isSelectedEnd ? styles.inRange : ''} 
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
                    height: '6px', width: '6px', borderRadius: '50%', marginTop: '2px', 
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