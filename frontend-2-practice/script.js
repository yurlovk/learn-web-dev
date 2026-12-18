// 1. Данные и состояние
const MONTHS_NOMINATIVE = [
    "Январь", "Февраль", "Март", "Апрель", "Май", "Июнь",
    "Июль", "Август", "Сентябрь", "Октябрь", "Ноябрь", "Декабрь"
];

const MONTHS_GENITIVE = [
    "января", "февраля", "марта", "апреля", "мая", "июня",
    "июля", "августа", "сентября", "октября", "ноября", "декабря"
];

const DAYS_OF_WEEK = [
    "Воскресенье", "Понедельник", "Вторник", "Среда",
    "Четверг", "Пятница", "Суббота"
];

const TIME_SLOTS = ["10:00", "11:30", "13:00", "14:30", "16:00", "17:30"];

const now = new Date();
const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

const state = {
    currentMonth: today.getMonth(),
    currentYear: today.getFullYear(),
    selectedDay: today.getDate(),
    selectedTime: null,
    slots: []
};

// 2. Чистые функции

function compareDates(date1, date2) {
    const first = new Date(date1.getFullYear(), date1.getMonth(), date1.getDate());
    const second = new Date(date2.getFullYear(), date2.getMonth(), date2.getDate());
    return first.getTime() - second.getTime();
}

function isDateSelectable(day, month, year, minDate) {
    return compareDates(new Date(year, month, day), minDate) >= 0;
}

function buildCalendarGrid(year, month) {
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

// Демонстрационное расписание. Оно зависит от даты и повторяется
// предсказуемо при каждом открытии. 23-е число — пример полной записи.
function getSlots(date) {
    return TIME_SLOTS.map((time, index) => ({
        time,
        booked: date.getDate() === 23 ||
            (date.getDate() === 22 ? index !== 0 : (date.getDate() + index) % 3 === 0)
    }));
}

function formatDate(date) {
    return `${DAYS_OF_WEEK[date.getDay()]}, ${date.getDate()} ` +
        `${MONTHS_GENITIVE[date.getMonth()]} ${date.getFullYear()}`;
}

function selectedDate() {
    return new Date(state.currentYear, state.currentMonth, state.selectedDay);
}

// 3. Отрисовка календаря и времени

function renderCalendar() {
    const title = document.querySelector("#calendar-title");
    const grid = document.querySelector("#calendar-grid");

    title.textContent = `${MONTHS_NOMINATIVE[state.currentMonth]} ${state.currentYear}`;

    grid.innerHTML = buildCalendarGrid(state.currentYear, state.currentMonth)
        .map(cell => {
            const available = cell.inCurrentMonth && isDateSelectable(
                cell.day, state.currentMonth, state.currentYear, today
            );
            const selected = available && cell.day === state.selectedDay;
            const classes = ["calendar-day"];
            if (available) classes.push("available-day");
            if (selected) classes.push("is-selected");

            return `<button type="button" class="${classes.join(" ")}"
                data-day="${cell.day}" aria-label="${formatDate(cell.date)}"
                aria-pressed="${selected}" ${available ? "" : "disabled"}>
                ${cell.day}
            </button>`;
        }).join("");

    // Новые кнопки созданы через innerHTML, поэтому назначаем обработчики снова.
    grid.querySelectorAll(".available-day").forEach(button => {
        button.addEventListener("click", onDayClick);
    });
}

function renderTimeSlots() {
    const date = selectedDate();
    document.querySelector("#time-title").textContent =
        `${date.getDate()} ${MONTHS_GENITIVE[date.getMonth()]}, ` +
        DAYS_OF_WEEK[date.getDay()].toLowerCase();

    const content = document.querySelector("#time-content");
    state.slots = getSlots(date);

    if (state.slots.every(slot => slot.booked)) {
        content.innerHTML = `
            <div class="empty-message">
                <h3 class="empty-title">На эту дату нет свободных мест</h3>
                <p class="empty-description">Выберите другой день в календаре.</p>
            </div>
            <button class="button button-primary alternate-date" type="button">
                Выбрать другую дату
            </button>`;

        content.querySelector(".alternate-date").addEventListener("click", () => {
            chooseDate(new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1));
        });
        return;
    }

    content.innerHTML = `
        <p class="time-description">Выберите время начала визита</p>
        <div class="time-grid" role="group" aria-label="Время визита">
            ${state.slots.map(slot => {
                const selected = state.selectedTime === slot.time;
                const className = slot.booked ? "booked-slot" : "free-slot";
                return `<button type="button" class="time-slot ${className}${selected ? " is-selected" : ""}"
                    data-time="${slot.time}" aria-pressed="${selected}" ${slot.booked ? "disabled" : ""}>
                    ${slot.time}${slot.booked ? " · занято" : ""}
                </button>`;
            }).join("")}
        </div>
        <p class="panel-note">Серым отмечено занятое время.</p>`;

    content.querySelectorAll(".free-slot").forEach(button => {
        button.addEventListener("click", onTimeSlotClick);
    });
}

function updateBottomBar() {
    document.querySelector("#selection-value").textContent =
        formatDate(selectedDate()) + " • " + (state.selectedTime || "Выберите время");

    document.querySelector("#continue-button").disabled = !state.selectedTime;
    document.querySelector("#selection-status").hidden = true;
}

function render() {
    renderCalendar();
    renderTimeSlots();
    updateBottomBar();

    document.querySelector("#prev-month").disabled =
        compareDates(new Date(state.currentYear, state.currentMonth, 1),
            new Date(today.getFullYear(), today.getMonth(), 1)) <= 0;
}

// 4. Обработчики

function chooseDate(date) {
    if (compareDates(date, today) < 0) return;

    if (compareDates(date, selectedDate()) !== 0) {
        state.selectedTime = null;
    }

    state.currentMonth = date.getMonth();
    state.currentYear = date.getFullYear();
    state.selectedDay = date.getDate();
    render();
}

function onDayClick(event) {
    const day = Number(event.currentTarget.dataset.day);
    if (!isDateSelectable(day, state.currentMonth, state.currentYear, today)) return;

    chooseDate(new Date(state.currentYear, state.currentMonth, day));
}

function onTimeSlotClick(event) {
    const time = event.currentTarget.dataset.time;
    const slot = state.slots.find(item => item.time === time);

    if (!slot || slot.booked) return;

    state.selectedTime = time;
    renderTimeSlots();
    updateBottomBar();
}

function changeMonth(offset) {
    const date = new Date(state.currentYear, state.currentMonth + offset, 1);
    const currentMonthStart = new Date(today.getFullYear(), today.getMonth(), 1);

    if (compareDates(date, currentMonthStart) < 0) return;

    chooseDate(compareDates(date, today) < 0 ? today : date);
}

function setupMonthNavigation() {
    document.querySelector("#prev-month").addEventListener("click", () => changeMonth(-1));
    document.querySelector("#next-month").addEventListener("click", () => changeMonth(1));
}

function setupContinueButton() {
    document.querySelector("#continue-button").addEventListener("click", () => {
        if (!state.selectedTime) return;

        const status = document.querySelector("#selection-status");
        status.textContent = `Выбрано: ${formatDate(selectedDate())} • ${state.selectedTime}. ` +
            "Дата и время готовы для перехода к контактным данным.";
        status.hidden = false;
    });
}

// 5. Инициализация
function init() {
    if (getSlots(today).every(slot => slot.booked)) {
        const nextDay = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
        state.currentMonth = nextDay.getMonth();
        state.currentYear = nextDay.getFullYear();
        state.selectedDay = nextDay.getDate();
    }

    setupMonthNavigation();
    setupContinueButton();
    render();
}

document.addEventListener("DOMContentLoaded", init);
