import React from 'react';
import styles from './layout.module.css';
import CloudIcon from '../../icons/CloudIcon';
import SunIcon from '../../icons/SunIcon';
import MoonIcon from '../../icons/MoonIcon';
import { useTheme } from '../../context/ThemeContext';

export default function Layout({ children }: React.PropsWithChildren<{}>) {
    const { theme } = useTheme();
    const isLight = theme === 'light';

    // Колір хмар залежить від теми — білі вдень, темно-сині вночі
    const cloudFill = isLight ? '#ffffff' : '#1E3A6B';

    return (
        <div className={styles.wrapper}>
            <section className={styles.layout}>
                <section className={styles.gridContainer}>

                    {/* Сонце в світлій темі, місяць в темній */}
                    {isLight
                        ? <SunIcon  className={styles.sunItem} width={110} height={110} />
                        : <MoonIcon className={styles.sunItem} width={110} height={110} />
                    }

                    <CloudIcon className={styles.cloudTopLeftItem}    width={85} fill={cloudFill} />
                    <CloudIcon className={styles.cloudTopRightItem}   width={65} fill={cloudFill} />
                    <CloudIcon className={styles.cloudBelowRightItem} width={85} fill={cloudFill} />
                    <CloudIcon className={styles.cloudBelowLeftItem}  width={65} fill={cloudFill} />

                </section>
            </section>

            <div className={styles.foreground}>
                {children}
            </div>
        </div>
    );
}