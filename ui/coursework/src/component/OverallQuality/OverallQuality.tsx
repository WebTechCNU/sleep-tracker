import React from "react";


import styles from "./OverallQuality.module.css";

interface OverallQualityProps {
   Quality: string | null;
}

const OverallQuality: React.FC<OverallQualityProps> = ({ Quality }) => {
    
    let sticker = "";
    let sleepQualityuk = ""

    switch(Quality) {
        case "Excellent":
            sticker = "😁";
            sleepQualityuk = "Відмінна";
            break;
        case "Good":
            sticker = "🙂";
            sleepQualityuk = "Хороша";
            break;
        case "Average":
            sticker = "😐";
            sleepQualityuk = "Середня";
            break;
        case "Bad":
            sticker = "😕";
            sleepQualityuk = "Погана";
            break;
        case "Terrible":
            sticker = "😞";
            sleepQualityuk = "Жахлива";
            break;
        default:
            sticker = "😴"
            sleepQualityuk = "немає даних";    
    }


    return (
        <>
            <div className={styles.container}>
                <h3 className={styles.title}>Загальна якість сну</h3>
                <p className={styles.subtitle}>
                    <span className={styles.sticker}>{sticker}</span>
                    {sleepQualityuk}
                </p>
            </div>
        </>
    );
}

export default OverallQuality;