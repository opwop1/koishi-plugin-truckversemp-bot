import { Logger } from 'koishi';
import { Announcement, EventDetail, EventItem, HistoryPoint, KbItem, MapCity, MapSnapshot, NewsDetail, NewsItem, RankingItem, RankingResponse, RecruitmentDetail, RecruitmentResponse, RulesPage, SearchResult, Server, SpringResponse, Stats, StreamsResponse, TeamResponse, UserProfile, TileMapInfo, VersionInfo, VtcDetail, VtcItem, MileagePlayer, MileageRankingItem, PlayerHistoryPoint } from './types';
export declare class TvApiError extends Error {
    status?: number;
    code: string;
    retryAfter?: number;
    constructor(message: string, code?: string, status?: number, retryAfter?: number);
}
export declare const DEFAULT_EVM_API_BASE = "https://evmapi.cxnnn.cn";
export declare class TvApiClient {
    private timeout;
    private retries;
    private logger?;
    readonly baseUrl: string;
    readonly evmBaseUrl: string;
    private cache;
    private inflight;
    private imageCache;
    constructor(baseUrl: string, timeout?: number, retries?: number, logger?: Logger, evmBaseUrl?: string);
    private buildUrl;
    private requestRaw;
    private evmCached;
    private evmData;
    private cached;
    private cachedUrl;
    private collectPages;
    getStats(): Promise<Stats>;
    getVersion(): Promise<VersionInfo>;
    getServers(): Promise<Server[]>;
    getMap(): Promise<MapSnapshot>;
    getUser(id: number): Promise<UserProfile>;
    getVtcAll(): Promise<VtcItem[]>;
    getRankingAll(kind: 'players' | 'vtcs', period: 'month' | 'all'): Promise<RankingItem[]>;
    getEventsAll(): Promise<EventItem[]>;
    getAnnouncements(): Promise<Announcement[]>;
    getStreams(): Promise<StreamsResponse>;
    getSpring(): Promise<SpringResponse>;
    getTeam(): Promise<TeamResponse>;
    getRecruitment(): Promise<RecruitmentResponse>;
    getRules(): Promise<RulesPage>;
    getNewsAll(): Promise<NewsItem[]>;
    search(keyword: string): Promise<SearchResult>;
    getNewsOne(id: number): Promise<NewsDetail>;
    getKbList(): Promise<KbItem[]>;
    getKbOne(id: number): Promise<KbItem>;
    getVtcOne(id: number): Promise<VtcDetail>;
    getEventOne(id: number): Promise<EventDetail>;
    getRecruitmentOne(id: number): Promise<RecruitmentDetail>;
    getServerHistory(code: string, hours: number): Promise<HistoryPoint[]>;
    getTileMapInfo(tileBaseUrl: string): Promise<TileMapInfo>;
    getMapCities(tileBaseUrl: string): Promise<MapCity[]>;
    getRankingPage(kind: 'players' | 'vtcs', period: 'month' | 'all'): Promise<RankingResponse>;
    getImage(url: string | undefined | null): Promise<string>;
    getMileageRanking(rankingType: 1 | 2, rankingCount?: number): Promise<MileageRankingItem[]>;
    getPlayerMileage(options: {
        accountId?: number | string;
        playerName?: string;
        rankingType: 1 | 2;
    }): Promise<MileagePlayer | null>;
    getPlayerHistory(options: {
        accountId?: number | string;
        playerName?: string;
        serverCode?: string;
        startTime?: string;
        endTime?: string;
        limit?: number;
    }): Promise<PlayerHistoryPoint[]>;
}
