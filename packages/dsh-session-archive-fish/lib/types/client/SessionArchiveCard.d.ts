import { type ReactNode } from 'react';
import type { ConfigForm } from '@deepseek-ai/dsh-client-ui-settings/client';
import type { SessionArchiveConfig } from '../core/config.ts';
import type { ArchiveController } from './archive-controller.ts';
export interface SessionArchiveFace {
    controller: ArchiveController;
    settings: ConfigForm<SessionArchiveConfig>;
}
export interface SessionArchiveProps extends SessionArchiveFace {
    close: () => void;
}
export declare function SessionArchiveCard(props: SessionArchiveProps): ReactNode;
