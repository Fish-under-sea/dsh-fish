import { type ReactNode } from 'react';
import type { ConfirmDeleteState, BatchProgress } from './archive-store.ts';
export declare function formatBytes(bytes: number | undefined): string;
export declare function formatTime(ms: number | undefined): string;
interface ModalProps {
    title: string;
    onClose: () => void;
    children: ReactNode;
    danger?: boolean;
    wide?: boolean;
}
export declare function Modal({ title, onClose, children, danger, wide }: ModalProps): ReactNode;
export declare function DeleteConfirmDialog(props: {
    state: ConfirmDeleteState;
    onConfirm: () => void;
    onCancel: () => void;
}): ReactNode;
export declare function BatchDialog(props: {
    batch: BatchProgress;
    onClose: () => void;
    onRetryFailed: () => void;
}): ReactNode;
export declare function PreviewDialog(props: {
    preview: {
        id: string;
        status: 'loading' | 'ready' | 'error';
        data?: {
            title?: string;
            createdAt?: number;
            cwd?: string;
            sizeBytes?: number;
            messageCount: number;
            excerpt: readonly {
                role: string;
                text: string;
            }[];
        };
        error?: string;
    };
    onClose: () => void;
    onRetry: () => void;
}): ReactNode;
export {};
