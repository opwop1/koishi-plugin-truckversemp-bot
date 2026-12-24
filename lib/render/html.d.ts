export declare const CARD_WIDTH = 960;
export interface SheetOptions {
    eyebrow: string;
    title: string;
    subtitle?: string;
    stamp?: string;
    stampTone?: 'ok' | 'warn' | 'danger' | 'muted';
    record?: string;
    body: string;
    footerLeft?: string;
    timeZone: string;
    h1Size?: number;
}
export declare function renderSheet(opts: SheetOptions): string;
export declare function sectionHtml(title: string, body: string, hint?: string): string;
export declare function metricsHtml(items: Array<{
    value: string;
    label: string;
    note?: string;
}>, cols?: 2 | 3 | 4): string;
export declare function kvHtml(items: Array<{
    label: string;
    value?: string;
    html?: string;
    mono?: boolean;
}>): string;
export declare function pillHtml(text: string, tone?: string): string;
export declare function pillsHtml(items: Array<{
    text: string;
    tone?: string;
}>): string;
export declare function meterHtml(percent: number, tone?: string): string;
export declare function emptyHtml(text?: string): string;
