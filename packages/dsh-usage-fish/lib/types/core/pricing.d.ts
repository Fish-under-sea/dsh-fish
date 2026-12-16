import type { UsageTokenTotals } from './types.ts';
export interface PublicHolidayCalendar {
    isPublicHoliday(date: string): boolean;
}
export declare const CN_PUBLIC_HOLIDAYS: PublicHolidayCalendar;
export declare function deepseekPeriodAt(ms: number, calendar?: PublicHolidayCalendar): {
    peak: boolean;
    boundaryMs: number;
};
export declare function deepseekModelSpend(model: string, totals: Readonly<UsageTokenTotals>, atMs: number, calendar?: PublicHolidayCalendar): number;
