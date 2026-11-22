/**
 * dsh-global-prompt host half: serves GET/PUT `/api/global-prompt` over the
 * web server and routes them to the user-global instructions file
 * (`$DSH_HOME/AGENTS.md`, which stays the single source of truth).
 *
 * The route is loopback-only: the settings UI runs on the same machine, and
 * this endpoint edits a file that shapes every session's context.
 */
import type { IncomingMessage, ServerResponse } from 'node:http';
export declare const name = "global-prompt";
export declare const inject: string[];
export interface WebRoute {
    kind: 'exact' | 'prefix';
    path: string;
    handler: (req: IncomingMessage, res: ServerResponse) => void | Promise<void>;
}
export interface HostContext {
    webServer: {
        register(route: WebRoute): () => void;
    };
    logger: {
        warn(format: string, ...args: unknown[]): void;
    };
    effect(callback: () => (() => void) | void, name?: string): void;
}
export declare function apply(ctx: HostContext): void;
