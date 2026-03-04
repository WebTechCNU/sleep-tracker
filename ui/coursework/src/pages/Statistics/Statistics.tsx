import React, { useState } from 'react'; // Не забудьте додати useState

import Layout from "../../component/layout/Layout";
import Header from "../../component/header/Header";
import PeriodSelector from "../../component/PeriodSelector/PeriodSelector";

import styles from "./Statistics.module.css";

const StatisticsPage: React.FC = () => {
    
    const [selectedPeriod, setSelectedPeriod] = useState("Місяць");

    // Функція, яка обробляє зміну (можна додати логіку завантаження даних)
    const handlePeriodChange = (period: string) => {
        console.log("Користувач вибрав:", period);
        setSelectedPeriod(period);
        // Тут можна викликати функцію для завантаження статистики:
        // fetchData(period); 
    };

    return (
        <>
            <Header />
            <Layout>
                <h1>Статистика ({selectedPeriod})</h1> 
          
                <section className={styles.selectDateSection}>
                    
                    <PeriodSelector 
                        activePeriod={selectedPeriod} 
                        onPeriodChange={handlePeriodChange} 
                    />
                </section>

                <section className={styles.statisticsSection}>
                  
                    <p>Показуємо дані за: {selectedPeriod}</p>
                </section>
            </Layout>
        </>
    );
}

export default StatisticsPage;