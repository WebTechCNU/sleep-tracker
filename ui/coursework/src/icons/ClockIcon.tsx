export default function ClockIcon({ 
    size = 24, 
    stroke = "currentColor",
    className = "" 
}) {
    return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">

        <path d="M12 6V12L16 14" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M11.7851 22.2383C17.3079 22.2383 21.7851 17.7611 21.7851 12.2383C21.7851 6.71543 17.3079 2.23828 11.7851 2.23828C6.26222 2.23828 1.78506 6.71543 1.78506 12.2383C1.78506 17.7611 6.26222 22.2383 11.7851 22.2383Z" stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
    );
}


