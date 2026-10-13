/** One read of the user-global instructions file. */
export interface GlobalInstructionsSnapshot {
    /** Whether the file existed at read time. */
    exists: boolean;
    /** File content; empty string when the file does not exist. */
    content: string;
    /** Absolute path that was read (or that a write would create). */
    path: string;
    /** Human-friendly path for the UI. */
    displayPath: string;
}
/** The instructions file is always `<dshHome>/AGENTS.md`. */
export declare function globalInstructionsPath(dshHome: string): string;
/** Resolve the harness home: explicit value, then DSH_HOME, then ~/.dsh. */
export declare function resolveDshHome(explicit: string | undefined): string;
/** Read the user-global instructions file; a missing file is a confirmed absence. */
export declare function readGlobalInstructions(dshHome: string): Promise<GlobalInstructionsSnapshot>;
/** Write the user-global instructions file, creating missing directories and the file. */
export declare function writeGlobalInstructions(dshHome: string, content: string): Promise<void>;
