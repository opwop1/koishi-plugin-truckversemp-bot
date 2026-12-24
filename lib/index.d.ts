import { Context, Session } from 'koishi';
import { Config } from './config';
export { Config };
export declare const name = "truckversemp-bot";
export declare const inject: {
    optional: string[];
};
export declare const usage: string;
/**
 * OneBot 群里：
 * - @ 自己：允许触发
 * - @ 其他账号：忽略
 * - 不 @：允许触发
 * 只作用于本插件注册的指令，不影响其他插件。
 */
export declare function shouldIgnoreOneBotMention(ctx: Context, session: Session, ownCommands: Set<string>): boolean;
export declare function apply(ctx: Context, config: Config): void;
