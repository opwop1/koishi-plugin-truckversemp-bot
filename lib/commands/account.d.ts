import { Context } from 'koishi';
import { Config } from '../config';
import { TvApiClient } from '../api/client';
import { MenuSection } from '../render/cards';
export declare const MENU_SECTIONS: MenuSection[];
export declare function applyAccount(ctx: Context, config: Config, _api: TvApiClient): void;
export declare function applyBind(ctx: Context, config: Config, api: TvApiClient): void;
