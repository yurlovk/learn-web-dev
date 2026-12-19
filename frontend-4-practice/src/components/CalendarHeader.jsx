import { MONTHS_NOMINATIVE } from "../data/date.js";

export default function CalendarHeader({ month, year, canGoBack, onChangeMonth }) {
    return (
        <div className="calendar-heading">
            <h2 className="panel-title" id="calendar-title">
                {MONTHS_NOMINATIVE[month]} {year}
            </h2>
            <div className="month-navigation" aria-label="Переключение месяца">
                <button className="month-button" type="button" aria-label="Предыдущий месяц"
                    disabled={!canGoBack} onClick={() => onChangeMonth(-1)}>‹</button>
                <button className="month-button" type="button" aria-label="Следующий месяц"
                    onClick={() => onChangeMonth(1)}>›</button>
            </div>
        </div>
    );
}
