import { OutbreakMetric } from './OutbreakMetric';

export type GenerateOutbreakRequestDto = {
    city?: string;
    town?: string;
    neighborhood?: string;
    metrics?: OutbreakMetric[];
};