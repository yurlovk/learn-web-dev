export const MONTHS_NOMINATIVE = [
    "Январь", "Февраль", "Март", "Апрель", "Май", "Июнь",
    "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"
];

export const MONTHS_GENITIVE = [
    "января", "февраля", "марта", "апреля", "мая", "июня",
    "июля", "августа", "сентября", "октября", "ноября", "декабря"
];

export const DAYS_OF_WEEK = [
    "Воскресенье", "Понедельник", "Вторник", "Среда",
    "Четверг", "Пятница", "Суббота"
];


export function compareDates(date1, date2) {
    const first = new Date(date1.getFullYear(), date1.getMonth(), date1.getDate());
    const second = new Date(date2.getFullYear(), date2.getMonth(), date2.getDate());
    return first.getTime() - second.getTime();
}

export function isDateSelectable(day, month, year, minDate) {
    return compareDates(new Date(year, month, day), minDate) >= 0;
}

// Возвращает массив ячеек календаря с началом недели в понедельник.
// Даты соседних месяцев нужны только для заполнения сетки.
export function buildCalendarGrid(year, month) {
    const firstDay = new Date(year, month, 1);
    const offset = (firstDay.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cellCount = Math.ceil((offset + daysInMonth) / 7) * 7;

    return Array.from({ length: cellCount }, (_, index) => {
        const date = new Date(year, month, index - offset + 1);
        return {
            date,
            day: date.getDate(),
            inCurrentMonth: date.getMonth() === month
        };
    });
}

export function formatDate(date) {
    return `${DAYS_OF_WEEK[date.getDay()]}, ${date.getDate()} ` +
        `${MONTHS_GENITIVE[date.getMonth()]} ${date.getFullYear()}`;
}


export function getToday() {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}
