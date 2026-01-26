import React from "react";

import style from "./CalculatorResult.module.css";

import FiledResult from "./FieldResult"

type Props = {
  ageRange: string;
  mode: "wake" | "sleep";
  time: string;
  onBack: () => void;
};

export default function SleepResult({ ageRange, mode, time, onBack }: Props) {
  
type AgeRanges = {
  label: string;
  maxCycle: number;
};

  const ranges: AgeRanges[] = [
  { label: "0–3", maxCycle: 11 },
  { label: "4–11", maxCycle: 10 },
  { label: "1–2", maxCycle: 9 },
  { label: "3–5", maxCycle: 8 },
  { label: "6–13", maxCycle: 7 },
  { label: "14–17", maxCycle: 6 },
  { label: "18–25", maxCycle: 6 },
  { label: "26–35", maxCycle: 6 },
  { label: "36–45", maxCycle: 6 },
  { label: "46–55", maxCycle: 6},
  { label: "56–64", maxCycle: 6 },
  { label: "65+", maxCycle: 6 },
];

    const cycleDuration= 90; // minutes
    const fallAsleepTime= 15; // minutes

    const [hours, minutes] =  time.split(':').map(Number);

    const maxCycle = ranges.find(range => range.label === ageRange)?.maxCycle || 6;
   
    const recomandTimes: string[] = [];
    const generalTimes: string[] = [];

    let totalMinutes: number;

    for (let i = maxCycle; i > (maxCycle-6); i--) {

        if (mode === "wake") {
           totalMinutes = hours * 60 + minutes - fallAsleepTime - i * cycleDuration;
          if (totalMinutes < 0) {
            totalMinutes += 24 * 60;  
          }
      
        } else {
           totalMinutes = hours * 60 + minutes + fallAsleepTime + i * cycleDuration;
          if (totalMinutes >= 24 * 60) {
            totalMinutes -= 24 * 60;  
          }
    }
 
          const recHours = Math.floor(totalMinutes / 60);
          const recMinutes = totalMinutes % 60;

          recomandTimes.push(
            `${recHours.toString().padStart(2, "0")}:${recMinutes.toString().padStart(2, "0")}`
          );

         generalTimes.push(
            `${Math.floor(i * 1.5 + 0.25).toString().padStart(2, "0")}:${((i *90 + 15)% 60).toString().padStart(2, "0")}`
          );  
  }
    
  return (
    <>
      <h2>Розрахунок враховує 15 хвилин на засинання</h2>
     <p className={style.headline}>Мінімальний час сну</p>
      <section className={style.filedBox}>
          <FiledResult recomandTime={`${recomandTimes[5]}`}  generalTime={`${generalTimes[5]} годин `}/>
          <FiledResult recomandTime={`${recomandTimes[4]}`}  generalTime={`${generalTimes[4]} годин ` }/>
          <FiledResult recomandTime={`${recomandTimes[3]}`}  generalTime={`${generalTimes[3]} годин `} />
      </section>
     <p className={style.headline}>Рекомендований (90 хв цикли)</p>
       <section className={style.filedBox}>
          <FiledResult recomandTime={`${recomandTimes[2]}`}  generalTime={`${generalTimes[2]} годин `}/>
          <FiledResult recomandTime={`${recomandTimes[1]}`}  generalTime={`${generalTimes[1]} годин `} />
          <FiledResult recomandTime={`${recomandTimes[0]}`}  generalTime={`${generalTimes[0]} годин `} />
       </section>
     <p className={style.headline}>Рекомендований (аналіз записів)</p>
       <section className={style.filedBox}>
          <FiledResult recomandTime="в процесі" generalTime="в процесі" />
          <FiledResult recomandTime="в процесі" generalTime="в процесі" />
          <FiledResult recomandTime="в процесі" generalTime="в процесі" />
       </section>

       <section className={style.goBackSection}>
        <button className={style.goBackBtn} onClick={onBack}>
          ← Повернутися назад
        </button>
       </section>
    </>
  );
}
