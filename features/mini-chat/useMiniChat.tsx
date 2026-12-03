import { createRef, useCallback, useEffect, useRef, useState } from 'react';
import { ConfirmDialog } from '../../components/common/confirm-dialog/ConfirmDialog';
import { PipPage } from '../../components/pages/pip-page/PipPage';
import { mountPipPage } from '../../controllers/pip-page';
import { mountUi } from '../../ui/mount';
import { MESSAGE_TYPE, isExtensionMessage, isFindActivePipResponse } from '../../types/messages';
import type { ActivePipResponse, ExtensionMessage } from '../../types/messages';

const restoreKey = 'zeta-mini:restore-room';
const isRoomPath = (pathname: string) => /^\/ko\/rooms\/[^/]+\/?$/.test(pathname);

const useMiniChat = (pathname: string) => {
    const pipWindow = useRef<Window | null>(null);
    const checkingPip = useRef(false);
    const unloading = useRef(false);
    const disposed = useRef(false);
    const previousPath = useRef(pathname);
    const savedRoom = useRef<string | null>(null);
    const [overlayWindow, setOverlayWindow] = useState<Window | null>(null);
    const [switchRoom, setSwitchRoom] = useState<URL | null>(null);
    const [showRestore, setShowRestore] = useState(false);

    const clearRestore = useCallback(() => {
        try { sessionStorage.removeItem(restoreKey); } catch { /* 복원 정보 미지원 */ }
        savedRoom.current = null;
        if (!disposed.current) setShowRestore(false);
    }, []);

    const openMiniChat = async (roomUrl: URL) => {
        if ((pipWindow.current && !pipWindow.current.closed) || window.location.href !== roomUrl.href) return;
        const pip = window.documentPictureInPicture;
        if (!pip) { console.error('[Zeta Mini] Document PiP를 지원하지 않습니다.'); return; }
        let openedWindow: Window | null = null;
        let removePipUi: (() => void) | undefined;
        try {
            openedWindow = await pip.requestWindow({ width: 420, height: 640 });
            if (disposed.current || window.location.pathname !== roomUrl.pathname) { openedWindow.close(); return; }
            const currentWindow = openedWindow;
            pipWindow.current = currentWindow;
            setOverlayWindow(currentWindow);
            try { sessionStorage.setItem(restoreKey, roomUrl.pathname); } catch { /* PiP는 복원 없이 계속 사용 */ }
            savedRoom.current = roomUrl.pathname;
            setShowRestore(false);
            const pageFrameRef = createRef<HTMLIFrameElement>();
            const pipUi = mountUi(currentWindow.document, <PipPage ref={pageFrameRef} roomUrl={roomUrl.href} />);
            removePipUi = pipUi.remove;
            const pageFrame = pageFrameRef.current;
            if (!pageFrame) throw new Error('PiP 채팅 화면을 생성하지 못했습니다.');
            const removeOverlay = () => { if (!disposed.current) setOverlayWindow(null); };
            let currentRoom = roomUrl;
            let externalNavigation = false;
            const disposePage = mountPipPage({
                pipWindow: currentWindow,
                pageFrame,
                roomUrl,
                isCurrent: () => pipWindow.current === currentWindow,
                removeOverlay,
                onRoomChange: (room) => { currentRoom = room; },
                onExternalNavigation: () => { externalNavigation = true; },
                showConfirmation: (target, onCancel, onConfirm) => mountUi(target,
                    <ConfirmDialog title="미니 채팅을 종료할까요?" description="다른 페이지로 이동하면 미니 채팅이 종료돼요." cancelLabel="계속 대화하기" confirmLabel="이동하기" onCancel={onCancel} onConfirm={onConfirm} />,
                ).remove,
            });
            currentWindow.addEventListener('pagehide', () => {
                disposePage();
                pipUi.remove();
                if (pipWindow.current === currentWindow) {
                    pipWindow.current = null;
                    removeOverlay();
                    if (!unloading.current) clearRestore();
                    if (!unloading.current && !externalNavigation && window.location.pathname === roomUrl.pathname && currentRoom.pathname !== roomUrl.pathname) {
                        window.location.assign(currentRoom.href);
                    }
                }
            }, { once: true });
        } catch (error) {
            removePipUi?.();
            if (pipWindow.current === openedWindow) pipWindow.current = null;
            openedWindow?.close();
            if (!disposed.current) setOverlayWindow(null);
            clearRestore();
            console.error('[Zeta Mini] 전체 페이지 PiP 실행 실패', error);
            window.alert('미니 채팅을 열지 못했어요. 다시 시도해 주세요.');
        }
    };

    const startMiniChat = async () => {
        if (checkingPip.current || switchRoom || (pipWindow.current && !pipWindow.current.closed)) return;
        const roomUrl = new URL(window.location.href);
        if (!isRoomPath(roomUrl.pathname)) return;
        checkingPip.current = true;
        try {
            const status = await browser.runtime.sendMessage({ type: MESSAGE_TYPE.findActivePip } satisfies ExtensionMessage);
            if (disposed.current || window.location.href !== roomUrl.href) return;
            if (!isFindActivePipResponse(status)) throw new Error('PiP 상태를 확인하지 못했습니다.');
            if (status.hasActive) setSwitchRoom(roomUrl);
            else await openMiniChat(roomUrl);
        } catch (error) {
            console.error('[Zeta Mini] 미니 채팅 상태 확인 실패', error);
            window.alert('열려 있는 미니 채팅을 확인하지 못했어요. 다시 시도해 주세요.');
        } finally { checkingPip.current = false; }
    };

    const confirmSwitch = () => {
        const room = switchRoom;
        setSwitchRoom(null);
        if (room) void openMiniChat(room);
    };
    const reopen = () => { clearRestore(); void startMiniChat(); };

    useEffect(() => {
        disposed.current = false;
        const onBeforeUnload = () => { unloading.current = true; };
        const onPipStatusRequest = (message: unknown, _sender: unknown, sendResponse: (response: unknown) => void) => {
            if (isExtensionMessage(message) && message.type === MESSAGE_TYPE.checkActivePip) sendResponse({ active: Boolean(pipWindow.current && !pipWindow.current.closed) } satisfies ActivePipResponse);
        };
        window.addEventListener('beforeunload', onBeforeUnload);
        browser.runtime.onMessage.addListener(onPipStatusRequest);
        const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
        try { savedRoom.current = sessionStorage.getItem(restoreKey); } catch { /* 복원 정보 미지원 */ }
        if (navigation?.type === 'reload' && savedRoom.current === window.location.pathname && isRoomPath(window.location.pathname)) setShowRestore(true);
        else if (savedRoom.current) clearRestore();
        return () => {
            disposed.current = true;
            pipWindow.current?.close();
            window.removeEventListener('beforeunload', onBeforeUnload);
            browser.runtime.onMessage.removeListener(onPipStatusRequest);
        };
    }, [clearRestore]);

    useEffect(() => {
        if (previousPath.current !== pathname) {
            previousPath.current = pathname;
            pipWindow.current?.close();
            if (savedRoom.current !== pathname) clearRestore();
            setSwitchRoom(null);
        }
    }, [pathname, clearRestore]);

    return { overlayWindow, switchRoom, showRestore, startMiniChat, confirmSwitch, cancelSwitch: () => setSwitchRoom(null), clearRestore, reopen };
};

export { isRoomPath, useMiniChat };
