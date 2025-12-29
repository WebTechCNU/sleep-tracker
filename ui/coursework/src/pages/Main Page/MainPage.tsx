import React from 'react';

import Layout from '../../component/layout/Layout';
import Header from '../../component/header/Header';

import {Card} from '../../component/card/Card';
import ClockIcon from '../../icons/ClockIcon';
import BookIcon from '../../icons/BookIcon';
import LightBulbIcon from '../../icons/LightBulbIcon';
import LeafIcon from '../../icons/LeafIcon';

import styles from './MainPage.module.css';

export default function MainPage() {
    return (
        <>  
            <Header />
                <section className={styles.mainSection}>   
                    <Layout>
                        <h1 className={styles.headline}>Find your perfect<br/> sleep rhythm</h1>
                        <p className={styles.subHeadline}>Plan. Relax. Sleep better.</p>
                        <button className={styles.subButton}>Start your sleep journey</button>
                            <section className={styles.cardSection}>
                                <Card to="/diary" title="Sleep Diary" icon = {<BookIcon size={32}  />} />
                                <Card to="/statistics" title="Daily Tip" icon = {<LightBulbIcon size={32}  />} />
                                <Card to="/calculator" title="Sleep Calcul" icon = {<ClockIcon size={32}  />} />
                                <Card to="/diary" title="Relax Zone" icon = {<LeafIcon size={32}  />} />                
                            </section>
                    </Layout>
                </section>
        </>
    );
}