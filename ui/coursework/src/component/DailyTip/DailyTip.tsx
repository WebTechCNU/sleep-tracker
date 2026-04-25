import { useState } from 'react';
import styles from './DailyTip.module.css';

// ─── Поради по часу доби ─────────────────────────────────────────────────────
const DAY_TIPS = [
    "Прокидайся в один і той самий час щодня — навіть у вихідні. Це стабілізує внутрішній годинник.",
    "Після пробудження відкрий штори або вийди на вулицю — яскраве світло вранці допомагає налаштувати ритм сну.",
    "Намагайся займатись спортом у першій половині дня — фізична активність покращує якість нічного сну.",
    "Уникай кофеїну після 14:00 — він залишається в організмі до 8 годин.",
    "Короткий денний сон до 20 хвилин освіжає, але не заважає нічному сну. Після 15:00 краще не спати.",
    "Їж регулярно і не пропускай сніданок — стабільний режим харчування підтримує циркадний ритм.",
    "Пий достатньо води протягом дня, але зменш споживання рідини за 2 години до сну.",
    "Прогулянка на свіжому повітрі вдень — один з найпростіших способів покращити якість сну вночі.",
    "Уникай важкої їжі після 19:00 — організм витрачає енергію на травлення замість відновлення.",
    "Слухай спокійну музику або подкасти вдень замість гучного та збудливого контенту.",
];

const NIGHT_TIPS = [
    "За годину до сну прибери телефон — синє світло екрана пригнічує вироблення мелатоніну.",
    "Провітри кімнату перед сном. Ідеальна температура для сну — 16-19°C.",
    "Спробуй техніку 4-7-8: вдих 4 секунди, затримка 7, видих 8. Це заспокоює нервову систему.",
    "Запиши у щоденник 3 речі за які вдячний сьогодні — це знижує тривожність перед сном.",
    "Прийми теплий душ за 1-2 години до сну — температура тіла знизиться і захочеться спати.",
    "Уникай алкоголю ввечері — він порушує фази глибокого сну навіть якщо здається що допомагає заснути.",
    "Читай паперову книгу замість телефону — це ефективний спосіб розслабитись перед сном.",
    "Зроби легку розтяжку або йогу ввечері — 10 хвилин достатньо щоб зняти напругу з тіла.",
    "Якщо не можеш заснути 20 хвилин — встань і займись чимось спокійним. Не лежи в ліжку без сну.",
    "Затемни кімнату максимально — навіть невелике світло від зарядки може погіршити якість сну.",
];

// ─── Визначаємо час доби ─────────────────────────────────────────────────────
const getTimeContext = () => {
    const hour = new Date().getHours();
    return hour >= 6 && hour < 22 ? 'day' : 'night';
};

// ─── Порада дня (по індексу дати) ────────────────────────────────────────────
const getDailyTipIndex = (tips: string[]) => {
    const dayOfYear = Math.floor(
        (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000
    );
    return dayOfYear % tips.length;
};

interface DailyTipProps {
    isOpen: boolean;
    onClose: () => void;
}

const DailyTip: React.FC<DailyTipProps> = ({ isOpen, onClose }) => {
    const timeContext = getTimeContext();
    const tips = timeContext === 'day' ? DAY_TIPS : NIGHT_TIPS;

    const [index, setIndex] = useState(() => getDailyTipIndex(tips));

    if (!isOpen) return null;

    const isDay = timeContext === 'day';
    const handleNext = () => setIndex(i => (i + 1) % tips.length);
    const handlePrev = () => setIndex(i => (i - 1 + tips.length) % tips.length);

    return (
        <div className={styles.overlay} onClick={onClose}>
            <div className={styles.modal} onClick={e => e.stopPropagation()}>

                <div className={styles.header}>
                    <span className={styles.icon}>{isDay ? '☀️' : '🌙'}</span>
                    <h3 className={styles.title}>
                        {isDay ? 'Порада дня' : 'Порада на ніч'}
                    </h3>
                    <button className={styles.closeBtn} onClick={onClose}>✕</button>
                </div>

                <p className={styles.context}>
                    {isDay ? 'Що робити вдень для кращого сну' : 'Що робити ввечері перед сном'}
                </p>

                <div className={styles.tipBox}>
                    <p className={styles.tipText}>{tips[index]}</p>
                </div>

                <div className={styles.counter}>
                    {index + 1} / {tips.length}
                </div>

                <div className={styles.buttons}>
                    <button className={styles.navBtn} onClick={handlePrev}>← Попередня</button>
                    <button className={styles.navBtn} onClick={handleNext}>Наступна →</button>
                </div>

            </div>
        </div>
    );
};

export default DailyTip;