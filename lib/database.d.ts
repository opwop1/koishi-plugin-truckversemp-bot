import { Context, Session } from 'koishi';
export declare const BINDING_TABLE = "tvmp_binding";
export interface BindingRow {
    id?: number;
    platform: string;
    userId: string;
    tvUserId: number;
    tvUserName: string;
    boundAt: Date;
}
export declare function setupBindingModel(ctx: Context): void;
export declare function getDatabase(ctx: Context): any;
export declare function getBinding(ctx: Context, session: Session): Promise<BindingRow | null>;
export declare function saveBinding(ctx: Context, session: Session, tvUserId: number, tvUserName: string): Promise<{
    updated: boolean;
} | null>;
export declare function removeBinding(ctx: Context, session: Session): Promise<boolean>;
