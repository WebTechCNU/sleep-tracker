export const parseTimeStringToDecimal = (timeStr: string): number => {
  // 1. Захист від порожніх значень або неправильного формату
  if (!timeStr || !timeStr.includes(':')) {
    return 0;
  }

  // 2. Розбиваємо рядок по двокрапці на масив, наприклад ["07", "30"]
  const [hoursStr, minutesStr] = timeStr.split(':');

  // 3. Перетворюємо рядки в цілі числа
  const hours = parseInt(hoursStr, 10);
  const minutes = parseInt(minutesStr, 10);

  // 4. Захист від "NaN" (якщо замість цифр прийшли літери, напр. "ab:cd")
  if (isNaN(hours) || isNaN(minutes)) {
    return 0;
  }

  // 5. Головна математика: години + (хвилини / 60)
  const decimalHours = hours + (minutes / 60);

  // 6. Округлюємо до 2 знаків після коми (щоб 7 годин 20 хвилин стали 7.33, а не 7.3333333333)
  return Math.round(decimalHours * 100) / 100;
};