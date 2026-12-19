const TIME_SLOTS = ["10:00", "11:30", "13:00", "14:30", "16:00", "17:30"];

// Демонстрационное расписание. Оно зависит от даты и повторяется
// Предсказуемо при каждом открытии. 23-е число — пример полной записи.
export function getSlots(date) {
    return TIME_SLOTS.map((time, index) => ({
        time,
        booked: date.getDate() === 23 ||
            (date.getDate() === 22 ? index !== 0 : (date.getDate() + index) % 3 === 0)
    }));
}

