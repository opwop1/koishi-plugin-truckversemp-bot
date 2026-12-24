import { Context, Session } from 'koishi';
import { Config } from '../config';
export declare const USAGE: {
    id: string;
    db: string;
    noBinding: string;
};
export interface TargetResult {
    id?: number;
    error?: string;
}
export declare function resolveTarget(ctx: Context, session: Session, raw: string | undefined, options?: {
    allowBinding?: boolean;
}): Promise<TargetResult>;
export declare function apiErrorText(error: any, fallback?: string): string;
export declare function parsePage(raw: any, fallback?: number): number;
export interface PageSlice<T> {
    items: T[];
    total: number;
    page: number;
    pageCount: number;
    pageSize: number;
    offset: number;
    error?: string;
}
export declare function paginate<T>(all: T[], rawPage: any, pageSize: number): PageSlice<T>;
export declare function pagerText(page: number, pageCount: number, total: number, unit?: string): string;
export declare function optionsOf(argv: any): any;
export declare function pageOptions(argv: any, config: Config): {
    image: boolean;
    text: boolean;
    pageSize: number;
};
export declare function imageExpected(config: Config, options: any, kind: string): boolean;
export declare function textModeNote(): string;
export declare function listLimit<T>(items: T[], limit: number): {
    items: T[];
    truncated: boolean;
    total: number;
};
export declare function yesNo(value: any): "是" | "否";
export declare function withOutputOptions(cmd: any): any;
export declare const btn: (label: string, command: string, primary?: boolean) => {
    label: string;
    command: string;
    primary: boolean;
};
export declare const linkBtn: (label: string, href: string, primary?: boolean) => {
    label: string;
    href: string;
    primary: boolean;
};
