import { Context, Session } from 'koishi';
export declare const BINDING_TABLE = "tvmp_binding";
export interface BindingRow {
    id?: number;
    platform: string;
    userId: string;
    tvUserId: number;
    tvUserName: string;
    boundAt: Date;
    isDefault?: number | boolean | string | null;
}
export declare function setupBindingModel(ctx: Context): void;
export declare function getDatabase(ctx: Context): any;
export declare function isDefaultBinding(row: BindingRow | null | undefined): boolean;
/** 兼容旧数据：没有显式默认标记时，第一条绑定就是默认绑定。 */
export declare function getDefaultBinding(rows: BindingRow[]): BindingRow | null;
export declare function listBindings(ctx: Context, session: Session): Promise<BindingRow[]>;
export declare function listBindingsByUser(ctx: Context, platform: string, userId: string): Promise<BindingRow[]>;
export declare function getBinding(ctx: Context, session: Session): Promise<BindingRow | null>;
export declare function getBindingByUser(ctx: Context, platform: string, userId: string): Promise<BindingRow | null>;
export interface AddBindingResult {
    exists: boolean;
    isDefault: boolean;
    row: BindingRow;
    total: number;
}
/**
 * 添加一个 TruckverseMP 用户绑定。
 * 同一平台身份可绑定多个用户，同一 tvUserId 不会重复入库；第一条自动成为默认绑定。
 */
export declare function addBinding(ctx: Context, session: Session, tvUserId: number, tvUserName: string): Promise<AddBindingResult | null>;
/** 兼容旧调用名；已存在时返回 exists，而不是抛出数据库错误。 */
export declare function saveBinding(ctx: Context, session: Session, tvUserId: number, tvUserName: string): Promise<AddBindingResult | null>;
export interface RemoveBindingResult {
    removed: boolean;
    promoted: BindingRow | null;
}
/** 按序号删除绑定（序号从 1 开始）。被删的是默认绑定时，自动把剩余第一条设为默认。 */
export declare function removeBindingAt(ctx: Context, session: Session, index: number): Promise<RemoveBindingResult>;
export declare function removeAllBindings(ctx: Context, session: Session): Promise<number>;
/** 兼容旧调用：解绑当前平台身份的全部绑定。 */
export declare function removeBinding(ctx: Context, session: Session): Promise<boolean>;
export declare function setDefaultBindingAt(ctx: Context, session: Session, index: number): Promise<{
    row: BindingRow | null;
    changed: boolean;
    total: number;
}>;
