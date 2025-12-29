import React from 'react';
import { useState } from 'react';

import styles from './Calculator.module.css';

import Layout from '../../component/layout/Layout';
import Header from '../../component/header/Header';

import CalculatorButton from '../../component/calculBtn/сalculatorButton';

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
     const [active, setActive] = useState<"wake" | "sleep">("wake");

  return (
    <>
      <Header />
      <section className={styles.calculatorSection}>
        <Layout>
          <h1 className={styles.headline}>Калькулятор сну</h1>
          <p className={styles.subHeadline}>Віковий діапазон</p>
          <p className={styles.text}>Графік сну</p>

          <section className={styles.buttons}>
            {ranges.map(range => (
              <CalculatorButton key={range.label} Age={range.label} timeIntrval={range.unit} />
            ))}
          </section>

             <section className={styles.rightEl}>
      <button
        className={`${styles.sleepBtn} ${
          active === "wake" ? styles.active : ""
        }`}
        onClick={() => setActive("wake")}
      >
        Хочу прокинутися
      </button>

      <button
        className={`${styles.sleepBtn} ${
          active === "sleep" ? styles.active : ""
        }`}
        onClick={() => setActive("sleep")}
      >
        Хочу лягти спати
      </button>
    </section>  




        </Layout>
      </section>
    </>
  );
}
