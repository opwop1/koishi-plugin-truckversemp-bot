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
 * - @ 普通群友：允许触发（会被指令解析为查询目标）
 * - 只 @ 官机：忽略，交给 QQ 官方机器人回复
 * - 不 @：允许触发
 * 只作用于本插件注册的指令，不影响其他插件。
 */
export declare function shouldIgnoreOneBotMention(ctx: Context, session: Session, config?: {
    onebot?: {
        officialBotIds?: string[];
    };
}): boolean;
/**
 * 从 Koishi 中的 QQ 官方机器人自动获取“官机 QQ 号”（OneBot 消息里的 @ 目标 ID）。
 * QQBot 适配器的 guildBot.internal.getMe() 返回原始 /users/@me 数据，其中 share_url 带 robot_uin。
 */
export declare function discoverOfficialBotIds(ctx: Context, config?: {
    onebot?: {
        officialBotIds?: string[];
    };
}): Promise<string[]>;
export declare function apply(ctx: Context, config: Config): void;
