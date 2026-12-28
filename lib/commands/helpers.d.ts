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
export interface TargetsResult {
    ids?: number[];
    error?: string;
    /** 已发送选择列表，正在等待用户回复。 */
    pending?: boolean;
}
export declare function resolveTarget(ctx: Context, session: Session, raw: string | undefined, options?: {
    allowBinding?: boolean;
}): Promise<TargetResult>;
/**
 * 解析查询目标，支持：
 * - 显式数字用户 ID；
 * - @某个已绑定用户（可以选对方多个绑定中的一个或多个）；
 * - 不传参数：使用自己的绑定，有多条时回复序号选择；
 * - all / 全部：一次查询自己的前 5 个绑定。
 */
export declare function resolveTargets(ctx: Context, session: Session, raw: any, options?: {
    allowBinding?: boolean;
}): Promise<TargetsResult>;
/**
 * 对多个已选 ID 依次执行查询。单个结果直接返回给 Koishi 发送；
 * 多个结果逐个 send，避免 QQ 官方 Markdown 元素数组嵌套在同一条消息里。
 */
export declare function deliverTargets(session: Session, ids: number[], run: (id: number) => Promise<any>): Promise<any>;
export interface MentionTarget {
    id?: number;
    atName?: string;
    error?: string;
}
/**
 * 解析 `@某人` 或数字用户 ID；不传参数时使用当前平台身份绑定。
 * 排行榜允许未绑定用户只查看榜单，因此由调用方决定是否要求必须有 id。
 */
export declare function resolveMentionTarget(ctx: Context, session: Session, raw: any): Promise<MentionTarget>;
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
