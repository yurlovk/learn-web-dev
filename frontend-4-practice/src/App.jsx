import { useEffect, useState } from "react";
import Header from "./components/Header.jsx";
import ProgressSteps from "./components/ProgressSteps.jsx";
import CalendarHeader from "./components/CalendarHeader.jsx";
import CalendarGrid from "./components/CalendarGrid.jsx";
import TimeSlots from "./components/TimeSlots.jsx";
import BookingBottomBar from "./components/BookingBottomBar.jsx";
import Footer from "./components/Footer.jsx";
import { compareDates, isDateSelectable } from "./data/date.js";
import { fetchToday, fetchSlots } from "./api.js";

function toDate({ day, month, year }) {
    return new Date(year, month, day);
}

function toParts(date) {
    return { day: date.getDate(), month: date.getMonth(), year: date.getFullYear() };
}

// Календарь появляется только после успешного получения текущей даты.
function BookingCalendar({ today }) {
    const [date, setDate] = useState(today);
    const [selectedTime, setSelectedTime] = useState(null);
    const [showStatus, setShowStatus] = useState(false);

    const [retry, setRetry] = useState(0);
    const [result, setResult] = useState(null);

    // Результат относится только к той дате и попытке, для которых его получили.
    // При изменении даты прежние слоты сразу скрываются.
    const currentResult = result?.date === date && result.retry === retry ? result : null;
    const loading = currentResult === null;
    const error = currentResult?.error || "";
    const slots = currentResult?.slots || [];

    useEffect(() => {
        let ignore = false;

        async function loadSlots() {
            try {
                const data = await fetchSlots(date);
                // Дополнительно проверяем дату, которую вернул сервер.
                if (data.date?.day !== date.day || data.date?.month !== date.month ||
                    data.date?.year !== date.year || !Array.isArray(data.slots)) {
                    throw new Error("Некорректный ответ");
                }
                if (!ignore) {
                    setResult({ date, retry, slots: data.slots, error: "" });
                }
            } catch {
                if (!ignore) {
                    setResult({ date, retry, slots: [], error: "Не удалось загрузить время записи." });
                }
            }
        }

        loadSlots();

        // Если пользователь уже выбрал другую дату, старый ответ не нужен.
        return () => { ignore = true; };
    }, [date, retry]);

    const selectedDate = toDate(date);
    const todayDate = toDate(today);
    const monthStart = new Date(today.year, today.month, 1);
    const canGoBack = compareDates(new Date(date.year, date.month, 1), monthStart) > 0;

    function chooseDate(nextDate) {
        if (compareDates(nextDate, todayDate) < 0 ||
            compareDates(nextDate, selectedDate) === 0) return;
        setDate(toParts(nextDate));
        setSelectedTime(null);
        setShowStatus(false);
    }

    function handleDayClick(day) {
        if (!isDateSelectable(day, date.month, date.year, todayDate)) return;
        chooseDate(new Date(date.year, date.month, day));
    }

    function handleTimeClick(time) {
        if (loading || error || !slots.some(slot => slot.available && slot.time === time)) return;
        setSelectedTime(time);
        setShowStatus(false);
    }

    function handleMonthChange(offset) {
        const nextDate = new Date(date.year, date.month + offset, 1);
        if (compareDates(nextDate, monthStart) < 0) return;
        chooseDate(compareDates(nextDate, todayDate) < 0 ? todayDate : nextDate);
    }

    function handleAlternateDate() {
        chooseDate(new Date(date.year, date.month, date.day + 1));
    }

    const validTime = !loading && !error &&
        slots.some(slot => slot.available && slot.time === selectedTime) ? selectedTime : null;

    return (
        <>
            <div className="booking-layout">
                <section className="panel calendar-panel" aria-labelledby="calendar-title">
                    <CalendarHeader month={date.month} year={date.year}
                        canGoBack={canGoBack} onChangeMonth={handleMonthChange} />
                    <CalendarGrid year={date.year} month={date.month}
                        today={todayDate} selectedDay={date.day} onDayClick={handleDayClick} />
                </section>
                <TimeSlots date={selectedDate} slots={slots} selectedTime={validTime}
                    loading={loading} error={error} onRetry={() => setRetry(value => value + 1)}
                    onTimeClick={handleTimeClick} onAlternateDate={handleAlternateDate} />
            </div>

            <BookingBottomBar date={selectedDate} time={validTime}
                onContinue={() => { if (validTime) setShowStatus(true); }}
                showStatus={showStatus && Boolean(validTime)} />
        </>
    );
}

export default function App() {
    const [retry, setRetry] = useState(0);
    const [result, setResult] = useState(null);

    const currentResult = result?.retry === retry ? result : null;
    const loading = currentResult === null;
    const error = currentResult?.error || "";
    const today = currentResult?.today;

    useEffect(() => {
        let ignore = false;

        async function loadToday() {
            try {
                const data = await fetchToday();
                if (!Number.isInteger(data.day) || !Number.isInteger(data.month) ||
                    !Number.isInteger(data.year)) throw new Error("Некорректная дата");
                if (!ignore) setResult({ retry, today: data, error: "" });
            } catch {
                if (!ignore) setResult({ retry, today: null, error: "Не удалось загрузить календарь." });
            }
        }

        loadToday();
        return () => { ignore = true; };
    }, [retry]);

    return (
        <>
            <Header />
            <ProgressSteps currentStep={3} />
            <main className="container booking-main">
                <p className="step-label">ШАГ 3 ИЗ 5</p>
                <h1 className="page-title">Выберите дату и время</h1>
                <p className="page-description">
                    Свободные слоты с учётом продолжительности выбранной услуги.
                </p>
                {loading ? (
                    <section className="panel request-state" role="status">Загрузка…</section>
                ) : error ? (
                    <section className="panel request-state">
                        <p className="request-error" role="alert">{error}</p>
                        <button className="button button-secondary" type="button"
                            onClick={() => setRetry(value => value + 1)}>Повторить попытку</button>
                    </section>
                ) : (
                    <BookingCalendar today={today} />
                )}
            </main>
            <Footer />
        </>
    );
}
