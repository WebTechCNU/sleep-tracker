import React from "react";

import style from "./FieldResult.module.css"

import ClockIcon from '../../icons/ClockIcon';

type Props = {
    recomandTime: string;
    generalTime: string;
};

export default function FieldResult({recomandTime,generalTime}: Props){
    return(
        <>
            <section className={style.field} >
                <section className={style.iconWrapper} >
                    <ClockIcon stroke = "#0d1b38" size = {38}  />
                </section>
                    <section className={style.timeng}> 
                        <span className={style.recomandTime} >{recomandTime}</span>
                        <span className={style.generalTime}>{generalTime}</span>
                    </section>
            </section>
        </>
    )
}