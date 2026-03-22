import React, { useEffect } from 'react';

import useSound from 'use-sound'

import styles from './SoundCard.module.css';

interface SoundCardProps {
    title: string;
    icon: React.ReactNode;
    soundSrc: string; // картка сама знає свій звук
    isActive: boolean; // батько каже чи грати
    onClick: () => void;
}

export default function SoundCard({ title, icon, soundSrc, isActive, onClick }: SoundCardProps) {

const [play, { stop }] = useSound(soundSrc, { loop: true, volume: 0.6 });

useEffect(() => {

    if (isActive) {

        play();
    } 

    else {

        stop();
    }

return () => stop(); // зупиняємо якщо картка зникне з DOM

}, [isActive]); // eslint-disable-line react-hooks/exhaustive-deps




    return (
    <div
      className={`${styles.card} ${isActive ? styles.activeCard : ''}`}
      onClick={onClick}
    >
      <div className={styles.iconWrapper}>{icon}</div>
      <div className={styles.title}>{title}</div>

      <div className={styles.controls}>
        {isActive && <div className={styles.soundWave}>ılılı</div>}

        {/* ОСЬ ТУТ ФІКС: Зупиняємо подію І перемикаємо музику */}
        <button 
          className={styles.playBtn} 
          onClick={(e) => {
            e.stopPropagation(); 
            onClick(); 
          }}
        >
          {isActive
            ? <span className={styles.pauseIcon}>⏸</span>
            : <span className={styles.playIcon}>▶</span>
          }
        </button>

        {isActive && <div className={styles.soundWave}>ılılı</div>}
      </div>
    </div>
  );
}