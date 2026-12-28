export declare function formatDateTime(ts: number | undefined | null, timeZone: string): string;
export declare function formatDate(ts: number | undefined | null, timeZone: string): string;
export declare function dateKey(ts: number | undefined | null, timeZone: string): string;
export declare function formatDateTimeShort(ts: number | undefined | null, timeZone: string): string;
export declare function formatClock(ts: number | undefined | null, timeZone: string): string;
export declare function formatNum(value: any, digits?: number): string;
export declare function formatDistance(value: any): string;
/** 接口历史里程字段单位是米，展示时换算为 km。 */
export declare function formatMeters(value: any, digits?: number): string;
export declare function formatMass(value: any): string;
export declare function formatDuration(seconds: any): string;
export declare function formatHeading(radians: any): string;
export declare function headingDegrees(radians: any): number;
export declare function truncate(text: any, max: number): string;
export declare function normalizeId(raw: any): number | null;
export declare function normalizePage(raw: any, fallback?: number): number;
export declare function safeColor(value: any, fallback?: string): string;
export declare function slashes(text: any): string;
export declare function formatBanValue(value: any, timeZone: string): string;
export declare function levelLabel(level: string): "严重" | "警告" | "通知";
export declare function statusLabel(code: number | undefined): "官方团队" | "普通车队";
/**
 * TruckverseMP 公开接口给所有用户都返回了默认的 honor_level（通常是 contributor），
 * 因此不能仅凭 honor_level 判断“社区贡献者”。官网的展示条件是：
 *   patron === true && honor_level != null
 * 同时满足时才显示“荣誉会员：<honor_level.name>”。
 * name_color 只是用户名颜色，可能是职位颜色或自定义颜色，不能作为身份依据。
 */
export declare function displayHonor(user: any): {
    key?: string;
    name?: string;
    color?: string;
} | null;
/**
 * 展示用户身份：优先使用公开职位 / 员工头衔；普通玩家在接口里
 * position 为 null、role 为 "player"，不应显示成空白的 "—"。
 */
export declare function displayRole(user: any): string;
