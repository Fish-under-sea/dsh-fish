import { type SlotSeatReader } from './foot-card-mount.tsx';
import { type WebExtensionPageContext } from './web-extension-page.ts';
export declare const USAGE_SETTINGS_SEAT = "settings.section";
export declare const USAGE_SECTION_ID = "dsh-usage";
export declare const WEB_UI_EXTENSION_SEAT = "web-ui.extension";
export interface WebUiExtensionsService {
    sectionId: 'web-ui-plugins';
    label(): string;
    open(id: string): boolean;
}
export type UsageSectionContext = WebExtensionPageContext;
export interface UsageNavigationContext {
    get?(name: string): unknown;
    slots: SlotSeatReader;
}
export interface UsageSectionRegistration {
    order: number;
    locale: string;
    label(): string;
    inject(): object;
    component: unknown;
}
export declare function getWebUiExtensions(ctx: {
    get?(name: string): unknown;
}): WebUiExtensionsService | undefined;
export declare function installUsageSection(ctx: UsageSectionContext, registration: UsageSectionRegistration): () => void;
export declare function openIntegratedUsageSettings(ctx: UsageNavigationContext): void;
