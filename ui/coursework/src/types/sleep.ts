export interface SleepRecord {
    id: number;
    date: string;
    timeSleep: string;
    timeWake: string;
    duration: string;
    mood: string;
    notes?: string;
}

export interface SleepFormData {
    timeSleep: string;
    timeWake: string;
    duration: string;
    mood: string;
    notes: string;
}