import  styles  from "./header.module.css";
import StarIcon from "../../icons/StarIcon";
import { Link } from 'react-router-dom'; 

export default function Header(){

    return(
        <>
        <header className={styles.header}>
             <div className={styles.leftSide}>
                <StarIcon/>
                <h1 className={styles.title}>Sleep Helper</h1>
            </div>

             <div className={styles.rightSide}>
                <Link to="/" className={styles.link}>Home</Link>
                <Link to="/diary" className={styles.link}>Diary</Link>
                <Link to="/statistics" className={styles.link}>Statistics</Link>
            </div>
        </header>
        </>
    );

}