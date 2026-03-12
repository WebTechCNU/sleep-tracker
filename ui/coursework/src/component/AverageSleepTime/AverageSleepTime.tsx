import React from "react";


import styles from "./AverageSleepTime.module.css";

interface AverageSleepTimeProps {
    averageHours: number | null; 
    comparedPreviousPeriod: number | null; 
}

const AverageSleepTime: React.FC<AverageSleepTimeProps> = ({ averageHours, comparedPreviousPeriod }) => {
    const formatComparedValue = (value: number | null) => {
        if (value === null) return "немає даних";
        const sign = value > 0 ? "+" : "";
        return `${sign}${value.toFixed(1)} год`;
    }

    return (
        <>
            <div className={styles.container}>
                <h3 className={styles.title}>Середня тривалість сну</h3>
                <span className={styles.subtitle}>
                    {averageHours !== null ? `${averageHours.toFixed(1)} год` : "немає даних"}
                </span>
                <p className={styles.comparison}>
                    {comparedPreviousPeriod !== null
                        ? `${formatComparedValue(comparedPreviousPeriod)} (Порівняно з попереднім періодом)`
                        : "Порівняння недоступне"}
                </p>
            </div>
        </>
    );
}

export default AverageSleepTime;