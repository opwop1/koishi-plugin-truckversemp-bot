import { Announcement, EventDetail, EventItem, HistoryPoint, KbItem, NewsDetail, NewsItem, RankingItem, RecruitmentDetail, RecruitmentItem, SearchResult, Server, SpringResponse, Stats, StreamItem, TeamPosition, TeamResponse, UserProfile, VersionInfo, VtcDetail, VtcItem, MileagePlayer, MileageRankingItem } from '../api/types';
import type { NearestCity, PositionMapView, TrackMapView } from '../util/mapTiles';
export interface MenuSection {
    title: string;
    items: Array<[string, string]>;
}
export declare function menuCard(sections: MenuSection[], timeZone: string): string;
export interface BindingListEntry {
    tvUserId: number;
    tvUserName?: string;
    isDefault?: boolean;
}
export declare function bindCard(user: UserProfile, boundId: number, state: 'linked' | 'updated' | 'current', timeZone: string, bindings?: BindingListEntry[]): string;
export declare function bindingListCard(rows: BindingListEntry[], timeZone: string): string;
export declare function playerCard(user: UserProfile, timeZone: string, avatar?: string, badgeIcons?: string[]): string;
export interface PositionView {
    id: number;
    name: string;
    online: boolean;
    serverCode?: string;
    serverName?: string;
    speed?: number;
    heading?: number;
    x?: number;
    z?: number;
    snapshot?: number;
    lastSeen?: number;
    map?: PositionMapView | null;
    mapUnavailable?: boolean;
    city?: NearestCity | null;
}
export declare function positionCard(view: PositionView, timeZone: string): string;
export interface PlayerTableRow {
    id: number;
    name: string;
    server: string;
    speed?: number;
}
export declare function playerTableCard(opts: {
    title: string;
    subtitle: string;
    rows: PlayerTableRow[];
    total: number;
    page: number;
    pageCount: number;
    stamp?: string;
    snapshot?: number;
    timeZone: string;
    emptyText?: string;
}): string;
export declare function serverCard(servers: Server[], query: string, timeZone: string): string;
export declare function statsCard(stats: Stats, timeZone: string): string;
export declare function versionCard(version: VersionInfo, timeZone: string): string;
export declare function rankingCard(opts: {
    kind: 'players' | 'vtcs';
    period: 'month' | 'all';
    items: RankingItem[];
    total: number;
    page: number;
    pageCount: number;
    highlight?: {
        item: RankingItem;
        label: string;
    };
    timeZone: string;
}): string;
export declare function vtcListCard(opts: {
    items: VtcItem[];
    total: number;
    page: number;
    pageCount: number;
    filterNote: string;
    timeZone: string;
}): string;
export declare function vtcDetailCard(vtc: VtcItem | VtcDetail, logo: string, cover: string, timeZone: string): string;
export declare function eventListCard(opts: {
    items: EventItem[];
    categoryLabel: string;
    total: number;
    page: number;
    pageCount: number;
    banners: Record<number, string>;
    timeZone: string;
}): string;
export declare function announcementCard(items: Announcement[], page: number, pageCount: number, total: number, timeZone: string): string;
export declare function newsCard(opts: {
    items: NewsItem[];
    total: number;
    page: number;
    pageCount: number;
    covers: Record<number, string>;
    timeZone: string;
}): string;
export declare function rulesCard(chunk: string, page: number, pageCount: number, timeZone: string): string;
export declare function teamOverviewCard(team: TeamResponse, timeZone: string): string;
export declare function teamDetailCard(matches: TeamPosition[], query: string, timeZone: string, memberLimit?: number): string;
export declare function recruitmentCard(items: RecruitmentItem[], timeZone: string): string;
export declare function streamCard(items: StreamItem[], timeZone: string): string;
export declare function springCard(data: SpringResponse, timeZone: string): string;
export declare function compareCard(a: UserProfile, b: UserProfile, timeZone: string): string;
export declare function deliveryCard(user: UserProfile, deliveries: any[], page: number, pageCount: number, total: number, pageSize: number, timeZone: string): string;
export declare function banCard(user: UserProfile, timeZone: string): string;
export declare function searchCard(query: string, result: SearchResult, timeZone: string): string;
export declare function newsDetailCard(news: NewsDetail, chunk: string, page: number, pageCount: number, cover: string, timeZone: string): string;
export declare function kbListCard(items: KbItem[], query: string, timeZone: string): string;
export declare function kbDetailCard(article: KbItem, chunk: string, page: number, pageCount: number, timeZone: string): string;
export interface VtcMemberRow {
    id: number;
    name: string;
    roleName: string;
    position: string;
    tag: string;
    joined?: number;
}
export declare function vtcMembersCard(vtc: VtcItem | VtcDetail, rows: VtcMemberRow[], page: number, pageCount: number, total: number, timeZone: string): string;
export declare function eventDetailCard(event: EventDetail, chunk: string, page: number, pageCount: number, banner: string, timeZone: string): string;
export declare function recruitmentDetailCard(item: RecruitmentDetail, chunk: string, page: number, pageCount: number, timeZone: string): string;
export declare function serverHistoryCard(server: Server | null | undefined, code: string, rawPoints: HistoryPoint[], hours: number, timeZone: string): string;
export interface FootprintCardOptions {
    id: number;
    name: string;
    rangeLabel: string;
    mileageMeters: number;
    totalKm?: number;
    validCount: number;
    firstTime?: number;
    lastTime?: number;
    servers: string[];
    map: TrackMapView | null;
    mapUnavailable?: boolean;
    avatar?: string;
}
export declare function footprintCard(view: FootprintCardOptions, timeZone: string): string;
export interface MileageRankingCardOptions {
    rankingType: 1 | 2;
    items: MileageRankingItem[];
    target?: MileagePlayer | null;
    targetLabel?: string;
    page?: number;
    pageCount?: number;
    timeZone: string;
}
export declare function mileageRankingCard(opts: MileageRankingCardOptions, timeZone: string): string;
