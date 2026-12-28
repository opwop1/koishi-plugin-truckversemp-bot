export type FootprintRange = 'today' | 'yesterday' | 'sevenday' | 'month' | 'year';
export interface FootprintPoint {
    x: number;
    y: number;
}
export interface FootprintBounds {
    minX: number;
    minY: number;
    maxX: number;
    maxY: number;
}
export interface FootprintSummary {
    segments: FootprintPoint[][];
    bounds: FootprintBounds | null;
    distanceMeters: number;
    validCount: number;
    servers: string[];
    firstTime: number;
    lastTime: number;
}
export declare const FOOTPRINT_RANGES: Record<FootprintRange, {
    label: string;
    days: number;
    yesterday?: boolean;
}>;
export declare function parseFootprintRange(value: any): FootprintRange | null;
export declare function getFootprintTimeRange(range: FootprintRange, timeZone: string): {
    start: string;
    end: string;
};
export declare function buildFootprint(history: any[], options?: {
    maxPoints?: number;
}): FootprintSummary;
