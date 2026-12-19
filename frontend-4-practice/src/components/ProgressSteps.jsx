const STEPS = ["Мастер", "Услуга", "Дата и время", "Контакты", "Подтверждение"];

export default function ProgressSteps({ currentStep }) {
    return (
        <nav className="booking-progress" aria-label="Этапы записи">
            <ol className="container progress-list">
                {STEPS.map((step, index) => {
                    const number = index + 1;
                    const completed = number < currentStep;
                    const current = number === currentStep;
                    const modifier = completed ? " progress-complete" : current ? " progress-current" : "";

                    return (
                        <li key={step} className={"progress-item" + modifier}
                            aria-current={current ? "step" : undefined}>
                            <span className="step-number" aria-hidden={completed || undefined}>
                                {completed ? "✓" : number}
                            </span>
                            <span>{step}</span>
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
}
