import { type ReactNode } from 'react';
import type { ConfigForm } from '@deepseek-ai/dsh-client-ui-settings/client';
import { type SessionArchiveConfig } from '../core/config.ts';
import type { AutoStateView } from '../core/types.ts';
import type { ArchiveController } from './archive-controller.ts';
export declare function AutoSettingsPanel(props: {
    settings: ConfigForm<SessionArchiveConfig>;
    controller: ArchiveController;
    auto?: AutoStateView;
}): ReactNode;
