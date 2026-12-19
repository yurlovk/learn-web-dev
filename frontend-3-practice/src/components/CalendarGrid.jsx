import { buildCalendarGrid, formatDate, isDateSelectable } from "../data/date.js";

const WEEKDAYS = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

export default function CalendarGrid({ year, month, today, selectedDay, onDayClick }) {
    const cells = buildCalendarGrid(year, month);

    return (
        <>
            <div className="weekdays">
                {WEEKDAYS.map(day => <span key={day}>{day}</span>)}
            </div>
            <div className="calendar-grid" role="group" aria-label="Дни месяца">
                {cells.map((cell, index) => {
                    const available = cell.inCurrentMonth &&
                        isDateSelectable(cell.day, month, year, today);
                    const selected = available && cell.day === selectedDay;
                    const className = "calendar-day" +
                        (available ? " available-day" : "") +
                        (selected ? " is-selected" : "");

                    return (
                        <button key={index} type="button" className={className}
                            aria-label={formatDate(cell.date)}
                            aria-pressed={selected} disabled={!available}
                            onClick={() => onDayClick(cell.day)}>
                            {cell.day}
                        </button>
                    );
                })}
            </div>
            <p className="panel-note">Прошедшие даты недоступны для записи.</p>
        </>
    );
}
