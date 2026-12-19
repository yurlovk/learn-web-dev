import { MONTHS_GENITIVE, DAYS_OF_WEEK } from "../data/date.js";

export default function TimeSlots({ date, slots, selectedTime, onTimeClick, onAlternateDate }) {
    const noFreeSlots = slots.every(slot => slot.booked);

    return (
        <section className="panel time-panel" aria-label="Доступное время">
            <h2 className="panel-title">
                {date.getDate()} {MONTHS_GENITIVE[date.getMonth()]}, {DAYS_OF_WEEK[date.getDay()].toLowerCase()}
            </h2>
            <div aria-live="polite">
                {noFreeSlots ? (
                    <>
                        <div className="empty-message">
                            <h3 className="empty-title">На эту дату нет свободных мест</h3>
                            <p className="empty-description">Выберите другой день в календаре.</p>
                        </div>
                        <button className="button button-primary alternate-date"
                            type="button" onClick={onAlternateDate}>Выбрать другую дату</button>
                    </>
                ) : (
                    <>
                        <p className="time-description">Выберите время начала визита</p>
                        <div className="time-grid" role="group" aria-label="Время визита">
                            {slots.map(slot => {
                                const selected = !slot.booked && slot.time === selectedTime;
                                const className = "time-slot " +
                                    (slot.booked ? "booked-slot" : "free-slot") +
                                    (selected ? " is-selected" : "");

                                return (
                                    <button key={slot.time} type="button" className={className}
                                        aria-pressed={selected} disabled={slot.booked}
                                        onClick={() => onTimeClick(slot.time)}>
                                        {slot.time}{slot.booked ? " · занято" : ""}
                                    </button>
                                );
                            })}
                        </div>
                        <p className="panel-note">Серым отмечено занятое время.</p>
                    </>
                )}
            </div>
        </section>
    );
}
