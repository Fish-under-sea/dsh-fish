import type { ArchiveSessionRow, ArchiveIssueCode } from './types.ts';
export type StatusFilter = 'all' | 'active' | 'archived';
export type WorkspaceFilter = 'any' | 'none' | string;
export type SortKey = 'lastActivity' | 'archivedAt' | 'createdAt' | 'title' | 'size';
export type SortDir = 'asc' | 'desc';
export interface FilterState {
    status: StatusFilter;
    workspaceId: WorkspaceFilter;
    query: string;
    issuesOnly: boolean;
}
export declare const DEFAULT_FILTER_STATE: FilterState;
export declare const PAGE_SIZE = 20;
export declare function filterRows(rows: readonly ArchiveSessionRow[], filter: FilterState): ArchiveSessionRow[];
export declare function sortRows(rows: readonly ArchiveSessionRow[], key: SortKey, dir: SortDir): ArchiveSessionRow[];
export interface SelectionSummary {
    selected: number;
    inside: number;
    outside: number;
}
export declare function selectionSummary(selection: ReadonlySet<string>, filtered: readonly ArchiveSessionRow[]): SelectionSummary;
export declare const ISSUE_CODES: readonly ArchiveIssueCode[];
