import { useState } from "react";
import Header from "./components/Header.jsx";
import ProgressSteps from "./components/ProgressSteps.jsx";
import CalendarHeader from "./components/CalendarHeader.jsx";
import CalendarGrid from "./components/CalendarGrid.jsx";
import TimeSlots from "./components/TimeSlots.jsx";
import BookingBottomBar from "./components/BookingBottomBar.jsx";
import Footer from "./components/Footer.jsx";
import { compareDates, getToday, isDateSelectable } from "./data/date.js";
import { getSlots } from "./data/slots.js";

export default function App() {
    // Начальные данные: текущая локальная дата, либо ближайший свободный день.
    const [today] = useState(getToday);
    const initialDate = getSlots(today).every(slot => slot.booked)
        ? new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1)
        : today;

    // Пять основных значений состояния календаря.
    const [currentMonth, setCurrentMonth] = useState(initialDate.getMonth());
    const [currentYear, setCurrentYear] = useState(initialDate.getFullYear());
    const [selectedDay, setSelectedDay] = useState(initialDate.getDate());
    const [selectedTime, setSelectedTime] = useState(null);
    const [slots, setSlots] = useState(() => getSlots(initialDate));

    // Состояние демонстрационного сообщения кнопки «Далее».
    const [showStatus, setShowStatus] = useState(false);

    const selectedDate = new Date(currentYear, currentMonth, selectedDay);
    const currentMonthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    const canGoBack = compareDates(new Date(currentYear, currentMonth, 1), currentMonthStart) > 0;

    // Все изменения даты проходят через одну функцию.
    function chooseDate(date) {
        if (compareDates(date, today) < 0) return;

        if (compareDates(date, selectedDate) !== 0) {
            setSelectedTime(null);
        }
        setCurrentMonth(date.getMonth());
        setCurrentYear(date.getFullYear());
        setSelectedDay(date.getDate());
        setSlots(getSlots(date));
        setShowStatus(false);
    }

    function handleDayClick(day) {
        if (!isDateSelectable(day, currentMonth, currentYear, today)) return;
        chooseDate(new Date(currentYear, currentMonth, day));
    }

    function handleTimeClick(time) {
        const slot = slots.find(item => item.time === time);
        if (!slot || slot.booked) return;

        setSelectedTime(time);
        setShowStatus(false);
    }

    function handleMonthChange(offset) {
        const date = new Date(currentYear, currentMonth + offset, 1);
        if (compareDates(date, currentMonthStart) < 0) return;

        // Текущий месяц — сегодня, будущий месяц — первое число.
        chooseDate(compareDates(date, today) < 0 ? today : date);
    }

    function handleAlternateDate() {
        chooseDate(new Date(currentYear, currentMonth, selectedDay + 1));
    }

    function handleContinue() {
        if (selectedTime) setShowStatus(true);
    }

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

                <div className="booking-layout">
                    <section className="panel calendar-panel" aria-labelledby="calendar-title">
                        <CalendarHeader month={currentMonth} year={currentYear}
                            canGoBack={canGoBack} onChangeMonth={handleMonthChange} />
                        <CalendarGrid year={currentYear} month={currentMonth}
                            today={today} selectedDay={selectedDay} onDayClick={handleDayClick} />
                    </section>
                    <TimeSlots date={selectedDate} slots={slots} selectedTime={selectedTime}
                        onTimeClick={handleTimeClick} onAlternateDate={handleAlternateDate} />
                </div>

                <BookingBottomBar date={selectedDate} time={selectedTime}
                    onContinue={handleContinue} showStatus={showStatus} />
            </main>
            <Footer />
        </>
    );
}
