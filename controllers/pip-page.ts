import { MESSAGE_TYPE, isFrameMessage } from '../types/messages';
import { getChatFrame } from '../zeta/chat-frame';
import type { FrameMessage } from '../types/messages';

type ShowConfirmation = (target: Document, onCancel: () => void, onConfirm: () => void) => () => void;

interface PipPageOptions {
    pipWindow: Window;
    pageFrame: HTMLIFrameElement;
    roomUrl: URL;
    isCurrent: () => boolean;
    removeOverlay: () => void;
    onRoomChange: (room: URL) => void;
    onExternalNavigation: () => void;
    showConfirmation: ShowConfirmation;
}

const mountPipPage = ({ pipWindow, pageFrame, roomUrl, isCurrent, removeOverlay, onRoomChange, onExternalNavigation, showConfirmation }: PipPageOptions): (() => void) => {
    let dismissDialog: (() => void) | null = null;
    let currentRoom = roomUrl;
    const dismiss = () => { dismissDialog?.(); dismissDialog = null; };
    const onNavigationIntent = (event: MessageEvent) => {
        if (event.origin !== 'https://zeta-ai.io' || event.source !== pageFrame.contentWindow || dismissDialog || !isFrameMessage(event.data)) return;
        const isPlotProfile = event.data.type === MESSAGE_TYPE.plotProfileIntent;
        const isBack = event.data.type === MESSAGE_TYPE.backIntent;
        const isLeave = event.data.type === MESSAGE_TYPE.leaveNavigation;
        const isRestart = event.data.type === MESSAGE_TYPE.restartNavigation;
        if (!isPlotProfile && !isBack && !isLeave && !isRestart && (event.data.type !== MESSAGE_TYPE.navigationIntent)) return;
        let destination: URL | undefined;
        if (event.data.type === MESSAGE_TYPE.navigationIntent || event.data.type === MESSAGE_TYPE.leaveNavigation || event.data.type === MESSAGE_TYPE.restartNavigation) {
            try { destination = new URL(event.data.url); } catch { return; }
            if (destination.origin !== 'https://zeta-ai.io' || destination.username || destination.password) return;
            if (isLeave && !/^\/ko\/rooms\/?$/.test(destination.pathname)) return;
            if (isRestart && (!/^\/ko\/rooms\/[^/]+\/?$/.test(destination.pathname) || destination.pathname === currentRoom.pathname)) return;
        }
        if (isRestart && destination) {
            if (pipWindow.closed || !isCurrent() || window.location.pathname !== roomUrl.pathname) return;
            currentRoom = destination;
            onRoomChange(destination);
            pageFrame.src = destination.href;
            return;
        }
        const navigate = () => {
            dismiss();
            if (pipWindow.closed || !isCurrent() || window.location.pathname !== roomUrl.pathname) return;
            const originalFrame = getChatFrame();
            if ((isPlotProfile || isBack) && (!originalFrame?.contentWindow || new URL(originalFrame.src).origin !== 'https://frame.pingpong.ai')) {
                console.error('[Zeta Mini] 원본 채팅 화면을 찾지 못해 이동하지 않았습니다.');
                return;
            }
            window.focus();
            onExternalNavigation();
            removeOverlay();
            pipWindow.close();
            if ((isPlotProfile || isBack) && currentRoom.pathname !== roomUrl.pathname) window.location.assign(currentRoom.href);
            else if (isPlotProfile) originalFrame?.contentWindow?.postMessage({ type: MESSAGE_TYPE.openPlotProfile } satisfies FrameMessage, 'https://frame.pingpong.ai');
            else if (isBack) originalFrame?.contentWindow?.postMessage({ type: MESSAGE_TYPE.goBack } satisfies FrameMessage, 'https://frame.pingpong.ai');
            else if (destination) window.location.assign(destination.href);
        };
        if (isLeave) { navigate(); return; }
        try { dismissDialog = showConfirmation(pipWindow.document, dismiss, navigate); }
        catch { console.error('[Zeta Mini] 이동 확인창을 표시하지 못했습니다.'); }
    };
    pipWindow.addEventListener('message', onNavigationIntent);
    return () => { dismiss(); pipWindow.removeEventListener('message', onNavigationIntent); };
};

export { mountPipPage };
