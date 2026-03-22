import React, { useState, useEffect, useRef } from "react";

import Layout from "../../component/layout/Layout";
import Header from "../../component/header/Header";
import BreathingExercises from "../../component/BreathingExercises/BreathingExercises";
import SoundCard from "../../component/SoundCard/SoundCard";

import styles from "./RelaxZone.module.css";

const SOUNDS = [
  { id: 'rain',    title: 'Шум дощу',             icon: '🌧️', soundSrc: '/sounds/rain.mp3' },
  { id: 'fire',    title: 'Потріскування багаття', icon: '🔥', soundSrc: '/sounds/campfire.mp3' },
  { id: 'forest',  title: 'Нічний ліс',            icon: '🌲', soundSrc: '/sounds/forestWindBirds.mp3' },
  { id: 'waves',   title: 'Морські хвилі',         icon: '🌊', soundSrc: '/sounds/oceanWaves.mp3' },
  { id: 'noise',   title: 'Білий шум',             icon: '〰️', soundSrc: '/sounds/whitenoise.mp3' },
  { id: 'cricket', title: 'Співи цвіркунів',       icon: '🦗', soundSrc: '/sounds/crickets.mp3' },
];

const TIMER_PRESETS = [
  { label: '5 хв',  minutes: 5 },
  { label: '10 хв', minutes: 10 },
  { label: '15 хв', minutes: 15 },
];

// -1 — спеціальне значення «користувач вводить вручну»
const CUSTOM = -1;

export default function RelaxZone() {
  const [activeSoundId, setActiveSoundId]   = useState<string | null>(null);
  const [selectedMinutes, setSelectedMinutes] = useState<number>(10);

  // Текст у полі вводу (рядок, щоб дозволити порожнє поле під час друку)
  const [customInput, setCustomInput] = useState<string>('');

  // Таймер
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const timerRef  = useRef<ReturnType<typeof setInterval> | null>(null);
  const inputRef  = useRef<HTMLInputElement>(null);

  // ── Хелпер: запустити інтервал відліку ──
  const startInterval = (minutes: number) => {
    clearInterval(timerRef.current!);
    setSecondsLeft(minutes * 60);
    timerRef.current = setInterval(() => {
      setSecondsLeft(prev => {
        if (prev === null || prev <= 1) {
          setActiveSoundId(null);
          return null;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const stopInterval = () => {
    clearInterval(timerRef.current!);
    setSecondsLeft(null);
  };

  // Реагуємо на вмикання/вимикання звуку
  useEffect(() => {
    if (activeSoundId && selectedMinutes !== CUSTOM) {
      startInterval(selectedMinutes);
    } else {
      stopInterval();
    }
    return () => clearInterval(timerRef.current!);
  }, [activeSoundId]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Вибір пресету ──
  const handlePresetSelect = (minutes: number) => {
    setSelectedMinutes(minutes);
    setCustomInput('');
    if (activeSoundId) startInterval(minutes);
  };

  // ── Вибір «Вибраний час» — показуємо input ──
  const handleCustomSelect = () => {
    setSelectedMinutes(CUSTOM);
    // Фокус на поле трохи пізніше (після ререндеру)
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  // ── Підтвердження кастомного часу (Enter або blur) ──
  const applyCustomInput = () => {
    const val = parseInt(customInput, 10);
    if (!val || val <= 0) return; // некоректне значення — ігноруємо
    setSelectedMinutes(val);      // тепер selectedMinutes = реальна кількість хвилин
    if (activeSoundId) startInterval(val);
  };

  const handleCustomKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') applyCustomInput();
  };

  // ── Перемикання звуку ──
  const handleToggle = (id: string) => {
    setActiveSoundId(prev => (prev === id ? null : id));
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  const isCustomMode = selectedMinutes === CUSTOM;

  return (
    <>
      <Header />
      <Layout>
        <h1>Релакс-зона</h1>

        <main className={styles.relaxZone}>

          {/* ── Ліворуч: дихальні вправи ── */}
          <section className={styles.breathingExercises}>
            <p className={styles.breathingTitle}>Дихальні вправи</p>
            <BreathingExercises />
          </section>

          {/* ── Праворуч: звуки ── */}
          <section className={styles.soundsForSleep}>
            <div className={styles.soundsHeader}>

              <p className={styles.soundsTitle}>
                Звуки для сну
                {secondsLeft !== null && (
                  <span className={styles.countdown}>
                    {formatTime(secondsLeft)}
                  </span>
                )}
              </p>

              {/* Таймер-пілюлі */}
              <div className={styles.timerRow}>

                {TIMER_PRESETS.map(opt => (
                  <button
                    key={opt.label}
                    className={`${styles.timerBtn} ${selectedMinutes === opt.minutes ? styles.timerBtnActive : ''}`}
                    onClick={() => handlePresetSelect(opt.minutes)}
                  >
                    {opt.label}
                  </button>
                ))}

                <div className={styles.timerDivider} />

                {/* Кнопка «Вибраний час» або inline-input */}
                {isCustomMode ? (
                  <div className={styles.customInputWrap}>
                    <input
                      ref={inputRef}
                      type="number"
                      min={1}
                      max={180}
                      placeholder="хв"
                      value={customInput}
                      onChange={e => setCustomInput(e.target.value)}
                      onKeyDown={handleCustomKeyDown}
                      onBlur={applyCustomInput}
                      className={styles.customInput}
                    />
                    <span className={styles.customInputLabel}>хв</span>
                  </div>
                ) : (
                  <button
                    className={styles.timerBtn}
                    onClick={handleCustomSelect}
                  >
                    Вибраний час
                  </button>
                )}

              </div>
            </div>

            {/* Грід звукових карточок */}
            <div className={styles.grid}>
              {SOUNDS.map(sound => (
                <SoundCard
                  key={sound.id}
                  title={sound.title}
                  icon={sound.icon}
                  soundSrc={sound.soundSrc}
                  isActive={activeSoundId === sound.id}
                  onClick={() => handleToggle(sound.id)}
                />
              ))}
            </div>
          </section>

        </main>
      </Layout>
    </>
  );
}