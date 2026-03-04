import React from "react";
import { useState } from "react";

import styles from "./Calculator.module.css";

import Layout from "../../component/layout/Layout";
import Header from "../../component/header/Header";

import SleepResult from "./CalculatorResult";

import CalculatorButton from "../../component/calculBtn/сalculatorButton";

type AgeRange = {
  label: string;
  unit: string;
};

const ranges: AgeRange[] = [
  { label: "0–3", unit: "місяців" },
  { label: "4–11", unit: "місяців" },
  { label: "1–2", unit: "роки" },
  { label: "3–5", unit: "роки" },
  { label: "6–13", unit: "років" },
  { label: "14–17", unit: "років" },
  { label: "18–25", unit: "років" },
  { label: "26–35", unit: "років" },
  { label: "36–45", unit: "років" },
  { label: "46–55", unit: "років" },
  { label: "56–64", unit: "років" },
  { label: "65+", unit: "років" },
];

export default function Calculator() {
  const [active, setActive] = useState<"wake" | "sleep" >("wake");
  const [selectedAge, setSelectedAge] = useState<string>("");
  const [time, setTime] = useState<string>("22:30");

  const [showResult, setShowResult] = useState(false);


  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Перевірка чи вибрано віковий діапазон
    if (!selectedAge) {
      alert("Будь ласка, виберіть віковий діапазон");
      return;
    }

    // Збираємо всі дані форми
    const formData = {
      ageRange: selectedAge,
      mode: active,
      time: `${time}`,
    };

    console.log("Відправляємо дані:", formData);

    // try {
    //   // Відправка на бекенд
    //   const response = await fetch('/api/calculate-sleep', {
    //     method: 'POST',
    //     headers: {
    //       'Content-Type': 'application/json',
    //     },
    //     body: JSON.stringify(formData),
    //   });

    //   if (response.ok) {
    //     const result = await response.json();
    //     console.log("Відповідь від сервера:", result);
    //     // Тут можна обробити відповідь (показати результати)
    //   } else {
    //     console.error("Помилка відправки:", response.statusText);
    //   }
    // } catch (error) {
    //   console.error("Помилка:", error);
    // }

    
  setShowResult(true);
  };

  return (
    <>
      <Header />
      <section className={styles.calculatorSection}>
        <Layout>
          <h1 className={styles.headline}>Калькулятор сну</h1>
          {showResult ? (
            <SleepResult
              ageRange={selectedAge}
              mode={active}
              time={time}
              onBack={() => setShowResult(false)}
            />
          ) : (
          <>
          <section className={styles.divider}>
            <p className={styles.subHeadline}>Віковий діапазон</p>
            <p className={styles.subHeadline2}>Графік сну</p>
          </section>
          <form onSubmit={handleSubmit}>
            <section className={styles.buttons}>
              {ranges.map((range) => (
                <CalculatorButton
                  key={range.label}
                  Age={range.label}
                  timeIntrval={range.unit}
                  onClick={() => setSelectedAge(range.label)}
                  isActive={selectedAge === range.label}
                />
              ))}
            </section>

            <section className={styles.rightEl}>
              <button
                type="button"
                className={`${styles.sleepBtn} ${
                  active === "wake" ? styles.active : ""
                }`}
                onClick={() => setActive("wake")}
              >
                Хочу прокинутися о
              </button>

              <button
                type="button"
                className={`${styles.sleepBtn} ${
                  active === "sleep" ? styles.active : ""
                }`}
                onClick={() => setActive("sleep")}
              >
                Хочу лягти спати о
              </button>

              
                <input
                  className={styles.timeInput}
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                />
              

              <button type="submit" className={styles.calculateBtn}>
                Розрахувати
              </button>
            
            </section>
          </form>
          </>
          )}
        </Layout>
      </section>
    </>
  );
}
