export interface Stats {
    players_online: number;
    servers_online: number;
    servers: number;
    users: number;
    vtcs: number;
    events_upcoming: number;
    deliveries: number;
    distance_km: number;
    peak_today: number;
}
export interface VersionInfo {
    tvmp: string;
    ets2: string[];
    released: string;
    launcher: string;
    download: string;
    notes: string[];
}
export interface Server {
    id: number;
    code: string;
    name: string;
    game: string;
    desc: string;
    region: string;
    online: boolean;
    players: number;
    queue: number;
    max_players: number;
    game_time: string;
    uptime_s: number;
    peak: number;
    collisions: boolean;
    speed_limit: number;
    speed_limit_city: number;
    afk_kick: boolean;
    cars_for_players: boolean;
    police_for_players: boolean;
    event: boolean;
    promods: boolean;
}
export interface MapPlayer {
    pid: number;
    account: number;
    name: string;
    x: number;
    z: number;
    heading: number;
    speed: number;
}
export interface MapServer {
    code: string;
    name: string;
    players: MapPlayer[];
}
export interface MapSnapshot {
    t: number;
    servers: MapServer[];
}
export interface Delivery {
    cargo?: string;
    src?: string;
    dst?: string;
    distance_km?: number;
    revenue?: number;
    mass_t?: number;
    server?: string;
    at?: number;
}
export interface VtcSummary {
    id: number;
    name: string;
    tag?: string;
    logo?: string;
    status?: number;
    role?: string;
    role_color?: string;
    slogan?: string;
    language?: string;
    created?: number;
    members?: number;
}
export interface Badge {
    id?: number;
    name?: string;
    name_en?: string;
    icon?: string;
    color?: string;
    descr?: string;
    awarded_at?: number;
}
export interface UserProfile {
    id: number;
    name: string;
    avatar?: string;
    cover?: string;
    role?: string;
    position?: {
        name?: string;
        name_en?: string;
        color?: string;
    } | null;
    staff_title?: string;
    positions?: any[];
    tag?: string;
    tag_color?: string;
    about?: string;
    languages?: string;
    country?: string;
    birthday?: string;
    created?: number;
    last_seen?: number;
    steam_id?: string;
    steam_name?: string;
    steam_hidden?: boolean;
    douyin_name?: string;
    bilibili_name?: string;
    kook_name?: string;
    show_kook?: boolean | null;
    vtc?: VtcSummary | null;
    banned?: boolean;
    ban?: any;
    bans?: any[];
    badges?: Badge[];
    patron?: boolean;
    honor_level?: {
        key?: string;
        name?: string;
        color?: string;
    } | null;
    name_color?: string;
    bans_public?: boolean;
    online?: {
        code?: string;
        name?: string;
        pid?: number;
    } | null;
    deliveries?: Delivery[];
    totals?: {
        deliveries?: number;
        distance_km?: number;
        revenue?: number;
        mass_t?: number;
    };
    events?: any[];
    names?: any[];
    staff_history?: any[];
    [key: string]: any;
}
export interface Announcement {
    id: number;
    body: string;
    level: 'info' | 'warning' | 'critical' | string;
    url?: string;
    created?: number;
}
export interface StreamItem {
    id: number;
    name: string;
    avatar?: string;
    url?: string;
}
export interface VtcItem {
    id: number;
    name: string;
    tag?: string;
    slogan?: string;
    logo?: string;
    cover?: string;
    color?: string;
    language?: string;
    recruiting?: boolean;
    status?: number;
    members?: number;
    created?: number;
}
export interface RankingProfile {
    id: number;
    name: string;
    avatar?: string;
    role?: string;
    tag?: string;
    tag_color?: string;
    name_color?: string;
    position?: {
        name?: string;
        name_en?: string;
        color?: string;
    } | null;
    positions?: any[];
    logo?: string;
    status?: number;
}
export interface RankingItem {
    rank: number;
    profile: RankingProfile;
    deliveries: number;
    distance_km: number;
}
export interface RankingResponse {
    kind: 'players' | 'vtcs' | string;
    period: 'month' | 'all' | string;
    items: RankingItem[];
    total: number;
    page: number;
    page_size: number;
}
export interface EventItem {
    id: number;
    title: string;
    kind?: string;
    game?: string;
    server_code?: string;
    language?: string;
    start_at?: number;
    meetup_at?: number;
    end_at?: number;
    depart_city?: string;
    depart_place?: string;
    arrive_city?: string;
    arrive_place?: string;
    distance_km?: number;
    banner?: string;
    visibility?: string;
    featured?: boolean;
    official?: boolean;
    cancelled?: boolean;
    created?: number;
    going?: number;
    maybe?: number;
    vtcs?: number;
    organizer?: RankingProfile | null;
    vtc?: any;
}
export interface NewsItem {
    id: number;
    title: string;
    summary?: string;
    cover?: string;
    category?: string;
    pinned?: boolean;
    created?: number;
    updated?: number;
    author?: RankingProfile | null;
}
export interface TeamPosition {
    id: number;
    key?: string;
    name: string;
    name_en?: string;
    descr?: string;
    descr_en?: string;
    color?: string;
    level?: number;
    department?: {
        key?: string;
        name?: string;
        name_en?: string;
    } | null;
    members?: any[];
}
export interface TeamResponse {
    positions: TeamPosition[];
    total: number;
    recruiting: number;
}
export interface RecruitmentItem {
    id: number;
    title: string;
    title_en?: string;
    open?: boolean;
    open_flag?: boolean;
    closes_at?: number;
    slots?: number;
    min_age?: number;
    min_days?: number;
    no_active_ban?: boolean;
    max_recent_bans?: number;
    sort?: number;
    created?: number;
    updated?: number;
    department_key?: string;
    position?: {
        id?: number;
        key?: string;
        name?: string;
        name_en?: string;
        color?: string;
        descr?: string;
        descr_en?: string;
    } | null;
    applicants?: number;
}
export interface RecruitmentResponse {
    items: RecruitmentItem[];
    mine?: any[];
}
export interface StreamsResponse {
    items: StreamItem[];
}
export interface SpringShopItem {
    item: string;
    name: string;
    name_en?: string;
    icon?: string;
    color?: string;
    cost: number;
    quantity?: number | null;
    enabled?: number;
    used?: number;
    id?: string;
    owned?: boolean;
    remaining?: number | null;
}
export interface SpringResponse {
    test?: boolean;
    active?: boolean;
    starts?: number;
    ends?: number;
    target?: number;
    goal?: number;
    total?: {
        trips?: number;
        km?: number;
        drivers?: number;
    };
    mine?: any;
    board?: Array<{
        name: string;
        trips: number;
        km: number;
    }>;
    shop?: SpringShopItem[];
}
export interface RulesPage {
    key?: string;
    body: string;
    updated?: number;
}
export interface Paged<T> {
    items: T[];
    total?: number;
    page?: number;
    page_size?: number;
}
export interface SearchUser {
    id: number;
    name: string;
    avatar?: string;
    role?: string;
    tag?: string;
    tag_color?: string;
    name_color?: string;
    position?: {
        name?: string;
        name_en?: string;
        color?: string;
    } | null;
    positions?: any[];
}
export interface SearchVtc {
    id: number;
    name: string;
    tag?: string;
    logo?: string;
    status?: number;
}
export interface SearchResult {
    users: SearchUser[];
    vtcs: SearchVtc[];
}
export interface NewsDetail extends NewsItem {
    body?: string;
}
export interface KbItem {
    id: number;
    category?: string;
    title: string;
    sort?: number;
    updated?: number;
    body?: string;
}
export interface VtcMember {
    id: number;
    name: string;
    avatar?: string;
    role?: string;
    tag?: string;
    tag_color?: string;
    name_color?: string;
    position?: {
        name?: string;
        name_en?: string;
        color?: string;
    } | null;
    positions?: any[];
    role_id?: number;
    joined?: number;
    [key: string]: any;
}
export interface VtcDetail extends Omit<VtcItem, 'members'> {
    members?: VtcMember[];
    about?: string;
    rules?: string;
    requirements?: string;
    website?: string;
    discord?: string;
    qq?: string;
    owner?: any;
    roles?: Array<{
        id?: number;
        name?: string;
        level?: number;
        color?: string;
        owner?: number;
    }>;
    news?: any[];
    gallery?: any[];
    stats?: {
        deliveries?: number;
        distance_km?: number;
        revenue?: number;
        month_deliveries?: number;
        month_km?: number;
    };
    top_drivers?: Array<{
        id: number;
        name: string;
        km?: number;
        n?: number;
        position?: {
            name?: string;
        } | null;
    }>;
    events?: any[];
    created?: number;
}
export interface EventDetail extends EventItem {
    description?: string;
    rules?: string;
    route_map?: string;
    voice?: string;
    link?: string;
    dlcs?: string;
    attendees?: any[];
    attending_vtcs?: any[];
    slots?: any[];
    server?: any;
}
export interface RecruitmentDetail extends RecruitmentItem {
    starts_at?: number;
    body?: string;
    body_en?: string;
    requirements?: string;
    requirements_en?: string;
    questions?: any[];
    eligibility?: string[];
}
export interface HistoryPoint {
    t: number;
    online: number;
}
export interface TileMapInfo {
    x1: number;
    x2: number;
    y1: number;
    y2: number;
    minZoom?: number;
    maxZoom?: number;
    tileSize?: number;
}
export interface MapCity {
    Name: string;
    X: number;
    Y: number;
    Country?: string;
    LocalizedNames?: Record<string, string>;
}
export interface MileageRankingItem {
    accountId: string;
    playerName: string;
    serverCode?: string;
    distance: string;
    ranking: number;
}
export interface MileagePlayer {
    accountId: string;
    playerName: string;
    serverCode?: string;
    distance: string;
    ranking: number;
}
export interface PlayerHistoryPoint {
    accountId: string;
    playerName: string;
    serverCode: string;
    axisX: number;
    axisZ: number;
    heading: number;
    distance: number;
    updateTime: string;
}
