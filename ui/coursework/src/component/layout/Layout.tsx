import React from 'react';
import styles from './layout.module.css';
import CloudIcon from '../../icons/CloudIcon';
import SunIcon from '../../icons/SunIcon';

export default function Layout({ children }: React.PropsWithChildren<{}>) {
    return (
        <div className={styles.wrapper}>
            <section className={styles.layout}>
                <section className={styles.gridContainer}>
                    <CloudIcon className={styles.cloudTopLeftItem} width={85} />
                    <SunIcon className={styles.sunItem} width={110} height={110} />
                    <CloudIcon width={65} className={styles.cloudTopRightItem} />
                </section>
            </section>

            <div className={styles.foreground}>
                {children}
            </div>
        </div>
    );
}