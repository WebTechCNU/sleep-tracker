import { useState } from 'react';

import Layout from '../../component/layout/Layout';
import Header from '../../component/header/Header';
import { Card } from '../../component/card/Card';
import DailyTip from '../../component/DailyTip/DailyTip';

import ClockIcon from '../../icons/ClockIcon';
import BookIcon from '../../icons/BookIcon';
import LightBulbIcon from '../../icons/LightBulbIcon';
import LeafIcon from '../../icons/LeafIcon';

import styles from './MainPage.module.css';

export default function MainPage() {
    const [isTipOpen, setIsTipOpen] = useState(false);

    return (
        <>
            <Header />
            <section className={styles.mainSection}>
                <Layout>
                    <h1 className={styles.headline}>Знайди свій ідеальний<br /> ритм сну</h1>
                    <p className={styles.subHeadline}>Плануй. Відпочивай. Спи краще.</p>
                    <button className={styles.subButton}>Почати свій шлях до сну</button>

                    <section className={styles.cardSection}>
                        <Card to="/diary"      title="Щоденник сну" icon={<BookIcon size={32} />} />
                        
                        <Card onClick={() => setIsTipOpen(true)} title="Порада дня" icon={<LightBulbIcon size={32} />} />
                        <Card to="/calculator" title="Калькулятор сну" icon={<ClockIcon size={32} />} />
                        <Card to="/relax"      title="Зона релаксу"  icon={<LeafIcon size={32} />} />
                    </section>
                </Layout>
            </section>

            <DailyTip isOpen={isTipOpen} onClose={() => setIsTipOpen(false)} />
        </>
    );

}