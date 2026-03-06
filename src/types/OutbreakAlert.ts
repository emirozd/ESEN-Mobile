export interface OutbreakAlert {
    id: string;
    regionId: string;
    title: string;
    message: string;
    severity: 'low' | 'medium' | 'high';
    date: string; // ISO date string
    isOutbreakDetected: boolean;
    targetDate?: string;
}