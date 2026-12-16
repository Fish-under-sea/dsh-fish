import type { UsageWindowSummary } from '../core/types.ts';
export interface VoucherData {
    tokens: number;
    calls: number;
    cost: number;
    from: string;
    to: string;
}
export declare const TOKENS_PER_WHALE_YUAN = 1000000;
export declare function faceValue(tokens: number): number;
export declare function formatDay(ms: number): string;
export declare function voucherData(window: UsageWindowSummary | undefined): VoucherData | undefined;
export declare function formatDenomination(value: number): string;
export declare function voucherSerial(face: number): string;
export interface VoucherArt {
    image: CanvasImageSource;
    width: number;
    height: number;
}
export declare function loadVoucherArt(): Promise<VoucherArt>;
export declare function drawVoucher(canvas: HTMLCanvasElement, art: VoucherArt, data: VoucherData): void;
