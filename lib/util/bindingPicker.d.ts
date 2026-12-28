import { Context, Session } from 'koishi';
import { BindingRow } from '../database';
export declare const BINDING_PICK_MAX = 5;
export declare const BINDING_PICK_TIMEOUT = 60000;
export declare function isAllBindingArg(value: any): boolean;
export declare function parseBindingIndexes(text: string): number[];
/**
 * 注册“等待用户回复序号 / all”的前置中间件。
 * 挂起记录只认发起指令的 平台+频道+用户，其他群友回复不会触发。
 */
export declare function registerBindingPicker(ctx: Context): void;
export interface PickBindingsOptions {
    ownerName?: string;
    max?: number;
}
/**
 * 未指定用户 ID 时选择绑定：
 * - 只有 1 条：直接返回；
 * - 多条：列出序号并等待回复，可选多个序号或 all，最多查询 5 个。
 * 返回 null 表示已挂起等待回复，或用户取消/超时，调用方直接结束本次指令。
 */
export declare function pickBindings(session: Session, bindings: BindingRow[], opts?: PickBindingsOptions): Promise<number[] | null>;
/** 测试或卸载时清理挂起状态。 */
export declare function clearBindingPicks(): void;
