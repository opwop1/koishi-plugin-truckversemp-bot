import { Schema } from 'koishi';
export declare const DEFAULT_OFFICIAL_BOT_IDS: string[];
export declare const OUTPUT_KEYS: readonly ["menu", "bind", "query", "position", "online", "find", "search", "footprint", "mileageRanking", "server", "stats", "version", "ranking", "vtc", "vtcQuery", "vtcMembers", "event", "eventDetail", "announcement", "news", "newsDetail", "kb", "kbDetail", "rules", "team", "recruitment", "recruitmentDetail", "stream", "spring", "serverHistory", "compare", "delivery", "ban"];
export type OutputKey = typeof OUTPUT_KEYS[number];
export type OutputMode = 'image' | 'text';
export declare const DEFAULT_OUTPUT: Record<OutputKey, OutputMode>;
export interface Config {
    apiBase: string;
    apiTimeout: number;
    apiRetries: number;
    pageSize: number;
    rulesPageChars: number;
    timezone: string;
    showAvatars: boolean;
    evmApiBase: string;
    onebot?: {
        officialBotIds?: string[];
    };
    map: {
        enabled: boolean;
        tileBaseUrl: string;
        zoom: number;
    };
    qqOfficial: {
        markdown: boolean;
        buttons: boolean;
        inlineImage: boolean;
    };
    output: Record<OutputKey, OutputMode>;
}
export declare const Config: Schema<Config>;
