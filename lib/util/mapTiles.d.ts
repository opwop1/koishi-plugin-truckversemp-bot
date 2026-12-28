import { Config } from '../config';
import { TvApiClient } from '../api/client';
import { MapCity, TileMapInfo } from '../api/types';
export declare const MAP_VIEW_WIDTH = 850;
export declare const MAP_VIEW_HEIGHT = 420;
/** ETS2 地图坐标到现实距离的粗略换算；只用于展示“直线约 X km” */
export declare const MAP_UNITS_PER_KM = 50;
/** 距离城市中心多少地图单位内算“附近城市” */
export declare const CITY_NEAR_RADIUS = 800;
export interface NearestCity {
    name: string;
    englishName: string;
    distance: number;
    km: number;
    near: boolean;
}
/**
 * 根据坐标在瓦片导出的 Cities.json 中找最近城市。
 * 注意：只有城市中心点，没有道路/行政区边界；城市之间只能给出“最近城市”。
 */
export declare function findNearestCity(cities: MapCity[], x: number, y: number): NearestCity | null;
export interface MapPlanTile {
    tx: number;
    ty: number;
    left: number;
    top: number;
    size: number;
    url: string;
}
export interface PositionMapPlan {
    zoom: number;
    width: number;
    height: number;
    markerX: number;
    markerY: number;
    rotation: number;
    tileSize: number;
    totalPx: number;
    inside: boolean;
    tiles: MapPlanTile[];
}
export interface PositionMapView {
    zoom: number;
    width: number;
    height: number;
    markerX: number;
    markerY: number;
    rotation: number;
    tiles: Array<{
        src: string;
        left: number;
        top: number;
        size: number;
    }>;
}
export interface TrackMapPlan {
    zoom: number;
    width: number;
    height: number;
    tileSize: number;
    totalPx: number;
    left: number;
    top: number;
    x1: number;
    x2: number;
    y1: number;
    y2: number;
    tiles: MapPlanTile[];
}
export interface TrackMapView {
    zoom: number;
    width: number;
    height: number;
    tiles: Array<{
        src: string;
        left: number;
        top: number;
        size: number;
    }>;
    segments: Array<Array<{
        x: number;
        y: number;
    }>>;
}
/** 接受 .../ets/ 或 .../ets/Tiles/{z}/{x}/{y}.png，统一成 .../ets/ */
export declare function normalizeTileBase(input: string): string;
/**
 * 由 TileMapInfo.json 计算定位图上的玩家像素位置、裁剪窗口和需要加载的瓦片。
 *
 * 坐标约定（已用真实 Nürnberg 坐标与瓦片画面核对）：
 *   世界 X 增大 = 屏幕向右；世界 Y（地图接口里的 z）增大 = 屏幕向下。
 *   x1 / y1 是整张地图左上角（zoom=0 时 0 号瓦片的左上角）。
 *   totalPx = 2^zoom * tileSize；
 *   px = (x - x1) / (x2 - x1) * totalPx；
 *   py = (y - y1) / (y2 - y1) * totalPx。
 * 瓦片索引为 tileX = floor(px / tileSize)，tileY = floor(py / tileSize)。
 *
 * heading 方向（实测由车辆位移反推）：
 *   heading=0 指向地图上方（北），增大时逆时针旋转。
 *   CSS 箭头默认朝上，所以旋转角度 = -heading（转为角度）。
 */
export declare function planPositionMap(info: TileMapInfo, x: number, y: number, headingRad: number, requestedZoom: number, width?: number, height?: number, baseUrl?: string): PositionMapPlan;
export declare function loadPositionMapView(api: TvApiClient, config: Config, x: number, y: number, headingRad: number): Promise<PositionMapView | null>;
/**
 * 为整条行驶轨迹选择缩放级别与裁剪窗口。与定位图共用同一套坐标换算：
 *   世界 X 增大 = 屏幕向右；世界 Z 增大 = 屏幕向下。
 * 返回按当前视图换算后的轨迹点，可直接画 SVG 折线。
 */
export declare function planTrackMap(info: TileMapInfo, bounds: {
    minX: number;
    minY: number;
    maxX: number;
    maxY: number;
}, width?: number, height?: number, baseUrl?: string, requestedZoom?: number): TrackMapPlan;
export declare function projectTrackPoint(plan: TrackMapPlan, x: number, y: number): {
    x: number;
    y: number;
};
export declare function loadTrackMapView(api: TvApiClient, config: Config, bounds: {
    minX: number;
    minY: number;
    maxX: number;
    maxY: number;
} | null, segments: Array<Array<{
    x: number;
    y: number;
}>>): Promise<TrackMapView | null>;
