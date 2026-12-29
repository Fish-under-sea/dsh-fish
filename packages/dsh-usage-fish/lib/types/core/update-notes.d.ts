export interface UsageNoteTableSide {
    headers: string[];
    rows: string[][];
}
export interface UsageNoteTable {
    align: Array<'left' | 'center' | 'right' | ''>;
    zh: UsageNoteTableSide;
    en: UsageNoteTableSide;
}
export interface UpdateNoteEntry {
    version: string;
    zh: string;
    en: string;
    area?: string;
    table?: UsageNoteTable;
    tableAlone?: boolean;
}
export interface UsageUpdateNoteCategory {
    key: string;
    zhTitle: string;
    enTitle: string;
    items: UpdateNoteEntry[];
}
export interface UsageUpdateNoteNotice {
    version: string;
    text: string;
}
export interface UsageUpdateNotesPayload {
    current: string;
    latest: string | null;
    categories: UsageUpdateNoteCategory[];
    notices: UsageUpdateNoteNotice[];
    missing: string[];
    truncated: boolean;
    versionCount?: number;
    versionFrom?: string;
}
export type UsageUpdateNotesResult = ({
    ok: true;
} & UsageUpdateNotesPayload) | {
    ok: false;
    error: string;
};
export declare const NOTE_AREA_ORDER: readonly string[];
export declare function canonicalNoteCategory(heading: string, side?: 'zh' | 'en'): {
    key: string;
    title: string;
    rank: number;
};
export declare function noteAreaKey(heading: string): string;
export declare function cleanUpdateNoteText(raw: string): string;
export interface ParsedReleaseNote {
    categories: UsageUpdateNoteCategory[];
    notices: string[];
}
export declare function parseReleaseNoteMarkdown(markdown: string): ParsedReleaseNote;
export declare function inReleaseInterval(current: string, latest: string, version: string): boolean;
export interface AggregateUpdateNotesInput {
    current: string;
    latest: string | null;
    notes: ReadonlyArray<{
        version: string;
        markdown: string;
    }>;
    expectedVersions?: readonly string[];
    maxVersions?: number;
    maxPerBucket?: number;
}
export declare function buildAggregatedUpdateNotes(input: AggregateUpdateNotesInput): UsageUpdateNotesPayload;
