import { Context, Session } from 'koishi';
import { Config, OutputKey } from '../config';
export interface ButtonDef {
    label: string;
    command?: string;
    href?: string;
    primary?: boolean;
}
export type ButtonRows = ButtonDef[][];
export interface DeliverOptions {
    kind: OutputKey;
    text: string;
    imageOnly?: boolean;
    image?: () => string | Promise<string> | undefined;
    caption?: string;
    buttons?: ButtonRows;
    options?: {
        image?: boolean;
        text?: boolean;
        [key: string]: any;
    };
}
export interface RenderedCard {
    buffer: Buffer;
    width: number;
    height: number;
}
export declare function isQQOfficial(session: Session): boolean;
export declare function deliver(ctx: Context, config: Config, session: Session, opts: DeliverOptions): Promise<any>;
