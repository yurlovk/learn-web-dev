import { formatDate } from "../data/date.js";

export default function BookingBottomBar({ date, time, onContinue, showStatus }) {
    const value = formatDate(date) + " • " + (time || "Выберите время");

    return (
        <>
            <div className="booking-actions bottom-bar">
                <button className="button button-secondary back-button" type="button">Назад</button>
                <div className="booking-selection" aria-live="polite">
                    <p className="selection-label">Выбранная дата и время</p>
                    <p className="selection-value">{value}</p>
                </div>
                <button className="button button-primary next-button" type="button"
                    disabled={!time} onClick={onContinue}>Далее</button>
            </div>
            {showStatus && (
                <p className="selection-status" role="status">
                    Выбрано: {value}. Дата и время готовы для перехода к контактным данным.
                </p>
            )}
        </>
    );
}
