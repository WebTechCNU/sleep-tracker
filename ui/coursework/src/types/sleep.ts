export type SleepQuality = "Excellent" | "Good" | "Average" | "Bad" | "Terrible";

export interface SleepRecord {
  id: string;          
  date: string;        
  timeSleep: string ;   
  timeWake: string;    
  duration: string;    
  mood: SleepQuality  | string; 
  notes?: string;      
}