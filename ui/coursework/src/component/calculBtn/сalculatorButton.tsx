import React from "react";

import styles from "./calculatorButton.module.css";

type Props = {
  Age?: string;
  timeIntrval?: string;
  onClick?: () => void;
  isActive?: boolean;
  type?: "button" | "submit" | "reset";
};

export default function CalculatorButton({
  Age = "0",
  timeIntrval,
  onClick,
  isActive = false,
  type = "button",
}: Props) {
  return (
    <button
      type={type}
      className={`${styles.button} ${isActive ? styles.active : ""}`}
      onClick={onClick}
    >
      {Age}
      <br />
      {timeIntrval}
    </button>
  );
}
