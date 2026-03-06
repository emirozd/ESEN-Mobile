export interface DailyHealthMetric {
    date: string; // ISO date
    steps: number;
    calories: number;
    sleepHours?: number;
    [key: string]: any;
}
