/** One load of the user-global instructions file. */
export interface GlobalPromptLoadResult {
    exists: boolean;
    content: string;
    displayPath: string;
}
/** Editor-facing IO boundary: the HTTP implementation lives in ./api.ts. */
export interface GlobalPromptApi {
    load(): Promise<GlobalPromptLoadResult>;
    save(content: string): Promise<void>;
}
export interface GlobalPromptEditorProps {
    api: GlobalPromptApi;
}
export declare function GlobalPromptEditor({ api }: GlobalPromptEditorProps): import("react").JSX.Element;
