export default function SunIcon({ 
    width = 140,
    height = 140, 
    stroke = "#FDB750",
    className = "" 
}) {
    return (
    <svg className={className} width={width} height={height} viewBox="0 0 140 140" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M70 105C89.33 105 105 89.33 105 70C105 50.67 89.33 35 70 35C50.67 35 35 50.67 35 70C35 89.33 50.67 105 70 105Z" fill={stroke}/>
        <path d="M70 15V30" stroke={stroke} strokeWidth="4" strokeLinecap="round"/>
        <path d="M70 110V125" stroke={stroke} strokeWidth="4" strokeLinecap="round"/>
        <path d="M15 70H30" stroke={stroke} strokeWidth="4" strokeLinecap="round"/>
        <path d="M110 70H125" stroke={stroke} strokeWidth="4" strokeLinecap="round"/>
        <path d="M30 30L41 41" stroke={stroke} strokeWidth="4" strokeLinecap="round"/>
        <path d="M99 99L110 110" stroke={stroke} strokeWidth="4" strokeLinecap="round"/>
        <path d="M110 30L99 41" stroke={stroke} strokeWidth="4" strokeLinecap="round"/>
        <path d="M41 99L30 110" stroke={stroke} strokeWidth="4" strokeLinecap="round"/>
    </svg>

    );
}



