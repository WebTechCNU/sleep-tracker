import React from "react";
import Style from './DreamJournal.module.css';


type DreamJournalProps = {
    startTime: string;
    endTime: string;
    description?: string;
    sleepQuality: string;
    onClick: () => void;
}

export default function DreamJournal({startTime, endTime, description, sleepQuality,onClick}: DreamJournalProps) {  
    
    let sticker = ""
    let sleepQualityuk = ""

    switch(sleepQuality) {
        case "Excellent":
            sticker = "😁";
            sleepQualityuk = "Відмінно";
            break;
        case "Good":
            sticker = "🙂";
            sleepQualityuk = "Добре";
            break;
        case "Average":
            sticker = "😐";
            sleepQualityuk = "Середньо";
            break;
        case "Bad":
            sticker = "😕";
            sleepQualityuk = "Погано";
            break;
        case "Terrible":
            sticker = "😞";
            sleepQualityuk = "Жахливо";
            break;
        default:
            sticker = "😴"
            sleepQualityuk = "Запису поки немає";    
    }

    return (
        <button className={Style.dreamJournal} onClick={onClick}>
            <div className={Style.header}>
                <span className={Style.sticker}>{sticker}</span>
                <div className={Style.textContent}>
                    <p className={Style.time}>{startTime} - {endTime}</p>
                    <p className={Style.quality}>{sleepQualityuk}</p>
                    {description && <p className={Style.description}>{description}</p>}
                </div>
            </div>
        </button>
    );
}