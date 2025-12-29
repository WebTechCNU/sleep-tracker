import React from 'react';

import styles from './calculatorButton.module.css';


type Props = {
  Age?: string;
  timeIntrval?: string;
};

export default function CalculatorButton({ Age = "0", timeIntrval = "років" }: Props) {
  return <button className={styles.button}>
    {Age}<br/>
    {timeIntrval} 
  </button>;
}

