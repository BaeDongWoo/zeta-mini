import pipIcon from '../assets/pipIcon.svg?raw';
import { showMiniOverlay } from '../utils/mini-overlay';

export default defineContentScript({
    matches: ['https://zeta-ai.io/*'],

    main(ctx) {
        const pageButton = document.createElement('button');
        pageButton.type = 'button';
        pageButton.setAttribute('aria-label', '미니 채팅 열기');
        const icon = new DOMParser().parseFromString(pipIcon, 'image/svg+xml').documentElement;
        icon.setAttribute('width', '28');
        icon.setAttribute('height', '28');
        icon.setAttribute('aria-hidden', 'true');
        pageButton.appendChild(document.importNode(icon, true));
        const tooltip = document.createElement('span');
        tooltip.textContent = 'PiP 모드';
        tooltip.setAttribute('aria-hidden', 'true');
        Object.assign(tooltip.style, {
            position: 'absolute',
            left: '50%',
            bottom: '100%',
            transform: 'translateX(-50%)',
            marginBottom: '6px',
            padding: '5px 8px',
            borderRadius: '6px',
            background: '#34333d',
            color: '#fff',
            fontSize: '12px',
            lineHeight: '1.4',
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
            opacity: '0',
            visibility: 'hidden',
            transition: 'opacity 150ms ease',
        });
        pageButton.appendChild(tooltip);

        Object.assign(pageButton.style, {
            position: 'fixed',
            top: '100px',
            visibility: 'hidden',
            zIndex: '999999',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '48px',
            height: '48px',
            padding: '0',
            background: 'transparent',
            color: '#FFFFFF',
            opacity: '0.75',
            transition: 'opacity 150ms ease',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
        });
        let hovered = false;
        let focused = false;
        const updateTooltip = () => {
            const visible = hovered || focused;
            pageButton.style.opacity = visible ? '1' : '0.75';
            tooltip.style.opacity = visible ? '1' : '0';
            tooltip.style.visibility = visible ? 'visible' : 'hidden';
        };
        pageButton.addEventListener('pointerenter', () => { hovered = true; updateTooltip(); });
        pageButton.addEventListener('pointerleave', () => { hovered = false; updateTooltip(); });
        pageButton.addEventListener('focus', () => { focused = true; updateTooltip(); });
        pageButton.addEventListener('blur', () => { focused = false; updateTooltip(); });

        let pipWindow: Window | null = null;
        let checkingPip = false;
        let switchDialog: HTMLDialogElement | null = null;
        const restoreKey = 'zeta-mini:restore-room';
        let unloading = false;
        let restoreNotice: HTMLElement | null = null;
        let restoreTimer: number | null = null;
        const removeRestoreNotice = () => {
            if (restoreTimer !== null) window.clearInterval(restoreTimer);
            restoreTimer = null;
            restoreNotice?.remove();
            restoreNotice = null;
        };
        const clearRestore = () => {
            try { sessionStorage.removeItem(restoreKey); } catch { /* 복원 정보를 사용할 수 없는 환경 */ }
            removeRestoreNotice();
        };
        const onBeforeUnload = () => { unloading = true; };
        window.addEventListener('beforeunload', onBeforeUnload);
        const onPipStatusRequest = (message: { type?: string }, _sender: unknown, sendResponse: (response: unknown) => void) => {
            if (message?.type !== 'zeta-mini:check-active-pip') return;
            sendResponse({ active: Boolean(pipWindow && !pipWindow.closed) });
        };
        browser.runtime.onMessage.addListener(onPipStatusRequest);

        let observedFrame: HTMLIFrameElement | null = null;
        const updateButtonPosition = () => {
            const frames = document.querySelectorAll<HTMLIFrameElement>('iframe[title="scene"]');
            const frame = frames.length === 1 ? frames.item(0) : null;
            if (frame !== observedFrame) {
                frameObserver.disconnect();
                observedFrame = frame;
                if (frame) frameObserver.observe(frame);
            }
            if (!frame) {
                pageButton.style.visibility = 'hidden';
                return;
            }
            const rect = frame.getBoundingClientRect();
            if (rect.width <= 0 || rect.height <= 0) {
                pageButton.style.visibility = 'hidden';
                return;
            }
            pageButton.style.left = `${Math.max(0, Math.min(rect.right - 56, window.innerWidth - 48))}px`;
            pageButton.style.visibility = 'visible';
        };
        const frameObserver = new ResizeObserver(updateButtonPosition);
        const frameMutationObserver = new MutationObserver(updateButtonPosition);
        frameMutationObserver.observe(document.documentElement, { childList: true, subtree: true });
        window.addEventListener('resize', updateButtonPosition);
        window.addEventListener('scroll', updateButtonPosition, true);

        const openMiniChat = async (roomUrl: URL) => {
            if (pipWindow && !pipWindow.closed) return;
            if (window.location.href !== roomUrl.href) return;

            const pip = window.documentPictureInPicture;
            if (!pip) {
                console.error('[Zeta Mini] Document PiP를 지원하지 않습니다.');
                return;
            }

            let openedWindow: Window | null = null;
            try {
                openedWindow = await pip.requestWindow({ width: 420, height: 640 });
                if (window.location.pathname !== roomUrl.pathname) {
                    openedWindow.close();
                    return;
                }
                pipWindow = openedWindow;
                const removeOverlay = showMiniOverlay(openedWindow);
                try { sessionStorage.setItem(restoreKey, roomUrl.pathname); } catch { /* PiP는 복원 없이 계속 사용 */ }
                removeRestoreNotice();
                openedWindow.addEventListener('pagehide', removeOverlay, { once: true });
                const pageFrame = openedWindow.document.createElement('iframe');
                pageFrame.title = '제타 미니 채팅';
                pageFrame.name = 'zeta-mini-pip-page';
                pageFrame.src = roomUrl.href;
                Object.assign(openedWindow.document.documentElement.style, { height: '100%' });
                Object.assign(openedWindow.document.body.style, { height: '100%', margin: '0', overflow: 'hidden' });
                Object.assign(pageFrame.style, { width: '100%', height: '100%', border: '0' });
                const pipDocument = openedWindow.document;
                let promptOpen = false;
                const onNavigationIntent = (event: MessageEvent) => {
                    if (event.origin !== 'https://zeta-ai.io' || event.source !== pageFrame.contentWindow || promptOpen) return;
                    const isPlotProfile = event.data?.type === 'zeta-mini:pip-plot-profile-intent';
                    const isBack = event.data?.type === 'zeta-mini:pip-back-intent';
                    if (!isPlotProfile && !isBack && (event.data?.type !== 'zeta-mini:pip-navigation-intent' || typeof event.data.url !== 'string')) return;

                    let destination: URL | undefined;
                    if (!isPlotProfile && !isBack) {
                        try {
                            destination = new URL(event.data.url);
                        } catch {
                            return;
                        }
                        if (destination.origin !== 'https://zeta-ai.io' || destination.username || destination.password) return;
                    }

                    const dialog = pipDocument.createElement('dialog');
                    const title = pipDocument.createElement('h2');
                    const description = pipDocument.createElement('p');
                    const actions = pipDocument.createElement('div');
                    const cancel = pipDocument.createElement('button');
                    const confirm = pipDocument.createElement('button');
                    title.textContent = '미니 채팅을 종료할까요?';
                    description.textContent = '다른 페이지로 이동하면 미니 채팅이 종료돼요.';
                    cancel.textContent = '계속 대화하기';
                    confirm.textContent = '이동하기';
                    Object.assign(dialog.style, { maxWidth: 'calc(100% - 48px)', border: '1px solid #686475', borderRadius: '16px', padding: '20px', background: '#27262f', color: '#fff', fontFamily: 'sans-serif' });
                    Object.assign(actions.style, { display: 'flex', justifyContent: 'flex-end', gap: '8px' });
                    for (const button of [cancel, confirm]) Object.assign(button.style, { padding: '8px 16px', border: '0', borderRadius: '8px', cursor: 'pointer' });
                    Object.assign(confirm.style, { background: '#8972ba', color: '#fff' });
                    actions.append(cancel, confirm);
                    dialog.append(title, description, actions);
                    const dismiss = () => {
                        dialog.remove();
                        promptOpen = false;
                    };
                    cancel.addEventListener('click', dismiss);
                    dialog.addEventListener('cancel', (cancelEvent) => {
                        cancelEvent.preventDefault();
                        dismiss();
                    });
                    confirm.addEventListener('click', () => {
                        dismiss();
                        if (!openedWindow || openedWindow.closed || pipWindow !== openedWindow || window.location.pathname !== roomUrl.pathname) return;
                        const frames = document.querySelectorAll<HTMLIFrameElement>('iframe[title="scene"]');
                        const originalFrame = frames.length === 1 ? frames.item(0) : null;
                        if ((isPlotProfile || isBack) && (!originalFrame?.contentWindow || new URL(originalFrame.src).origin !== 'https://frame.pingpong.ai')) {
                            console.error('[Zeta Mini] 원본 채팅 화면을 찾지 못해 이동하지 않았습니다.');
                            return;
                        }
                        window.focus();
                        removeOverlay();
                        openedWindow.close();
                        if (isPlotProfile) originalFrame?.contentWindow?.postMessage({ type: 'zeta-mini:open-plot-profile' }, 'https://frame.pingpong.ai');
                        else if (isBack) originalFrame?.contentWindow?.postMessage({ type: 'zeta-mini:go-back' }, 'https://frame.pingpong.ai');
                        else if (destination) window.location.assign(destination.href);
                    });
                    pipDocument.body.appendChild(dialog);
                    try {
                        dialog.showModal();
                        promptOpen = true;
                    } catch {
                        dismiss();
                        console.error('[Zeta Mini] 이동 확인창을 표시하지 못했습니다.');
                    }
                };
                openedWindow.addEventListener('message', onNavigationIntent);
                openedWindow.addEventListener('pagehide', () => {
                    openedWindow?.removeEventListener('message', onNavigationIntent);
                    if (pipWindow === openedWindow) pipWindow = null;
                    if (!unloading) clearRestore();
                }, { once: true });
                openedWindow.document.body.appendChild(pageFrame);
            } catch (error) {
                openedWindow?.close();
                console.error('[Zeta Mini] 전체 페이지 PiP 실행 실패', error);
                window.alert('미니 채팅을 열지 못했어요. 다시 시도해 주세요.');
            }
        };

        const showSwitchDialog = (roomUrl: URL) => {
            const dialog = document.createElement('dialog');
            switchDialog = dialog;
            const title = document.createElement('h2');
            const description = document.createElement('p');
            const actions = document.createElement('div');
            const cancel = document.createElement('button');
            const confirm = document.createElement('button');
            title.textContent = '기존 미니 채팅을 종료할까요?';
            description.textContent = '새 미니 채팅을 열면 기존 미니 채팅이 종료돼요.';
            cancel.textContent = '취소';
            confirm.textContent = '확인';
            cancel.type = 'button';
            confirm.type = 'button';
            Object.assign(dialog.style, { position: 'fixed', inset: '0', margin: 'auto', width: 'max-content', maxWidth: 'calc(100% - 48px)', maxHeight: 'calc(100% - 48px)', boxSizing: 'border-box', border: '1px solid #686475', borderRadius: '16px', padding: '20px', background: '#27262f', color: '#fff', fontFamily: 'sans-serif' });
            Object.assign(actions.style, { display: 'flex', justifyContent: 'flex-end', gap: '8px' });
            for (const button of [cancel, confirm]) Object.assign(button.style, { padding: '8px 16px', border: '0', borderRadius: '8px', cursor: 'pointer' });
            Object.assign(confirm.style, { background: '#8972ba', color: '#fff' });
            actions.append(cancel, confirm);
            dialog.append(title, description, actions);
            const dismiss = () => {
                if (dialog.open) dialog.close();
                dialog.remove();
                if (switchDialog === dialog) switchDialog = null;
            };
            cancel.addEventListener('click', dismiss);
            dialog.addEventListener('cancel', (event) => { event.preventDefault(); dismiss(); });
            confirm.addEventListener('click', () => {
                dismiss();
                void openMiniChat(roomUrl);
            });
            document.body.appendChild(dialog);
            try {
                dialog.showModal();
            } catch (error) {
                dismiss();
                console.error('[Zeta Mini] 전환 확인창을 표시하지 못했습니다.', error);
            }
        };

        const startMiniChat = async () => {
            if (checkingPip || switchDialog || (pipWindow && !pipWindow.closed)) return;
            const roomUrl = new URL(window.location.href);
            if (!/^\/ko\/rooms\/[^/]+\/?$/.test(roomUrl.pathname)) return;
            checkingPip = true;
            try {
                const status = await browser.runtime.sendMessage({ type: 'zeta-mini:find-active-pip' });
                if (window.location.href !== roomUrl.href) return;
                if (!status || typeof status.hasActive !== 'boolean') throw new Error('PiP 상태를 확인하지 못했습니다.');
                if (status.hasActive) showSwitchDialog(roomUrl);
                else await openMiniChat(roomUrl);
            } catch (error) {
                console.error('[Zeta Mini] 미니 채팅 상태 확인 실패', error);
                window.alert('열려 있는 미니 채팅을 확인하지 못했어요. 다시 시도해 주세요.');
            } finally {
                checkingPip = false;
            }
        };
        pageButton.addEventListener('click', startMiniChat);

        const navigationEntry = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
        let savedRoom: string | null = null;
        try { savedRoom = sessionStorage.getItem(restoreKey); } catch { /* 복원 정보를 읽을 수 없는 환경 */ }
        if (navigationEntry?.type === 'reload' && savedRoom === window.location.pathname &&
            /^\/ko\/rooms\/[^/]+\/?$/.test(window.location.pathname)) {
            const notice = document.createElement('div');
            const label = document.createElement('span');
            const countdown = document.createElement('span');
            const reopen = document.createElement('button');
            const dismiss = document.createElement('button');
            restoreNotice = notice;
            label.textContent = '종료된 미니채팅이 있습니다.';
            countdown.textContent = '5초';
            reopen.textContent = '열기';
            dismiss.textContent = '닫기';
            reopen.type = 'button';
            dismiss.type = 'button';
            Object.assign(notice.style, { position: 'fixed', top: '16px', left: '50%', transform: 'translate(-50%, calc(-100% - 16px))', opacity: '0', transition: 'transform 250ms ease-out, opacity 250ms ease-out', zIndex: '999999', display: 'flex', alignItems: 'center', gap: '12px', boxSizing: 'border-box', width: 'max-content', minHeight: '64px', maxWidth: 'calc(100vw - 32px)', padding: '14px 20px', borderRadius: '12px', background: '#27262f', color: '#fff', fontFamily: 'sans-serif', fontSize: '14px', lineHeight: '1.4', boxShadow: '0 4px 16px #0006' });
            Object.assign(label.style, { flex: '1 1 auto', minWidth: '0', wordBreak: 'keep-all' });
            Object.assign(countdown.style, { flexShrink: '0', whiteSpace: 'nowrap' });
            for (const button of [reopen, dismiss]) Object.assign(button.style, { border: '0', borderRadius: '6px', padding: '7px 10px', cursor: 'pointer', whiteSpace: 'nowrap' });
            Object.assign(reopen.style, { background: '#8972ba', color: '#fff' });
            notice.append(label, countdown, reopen, dismiss);
            reopen.addEventListener('click', () => { clearRestore(); void startMiniChat(); });
            dismiss.addEventListener('click', clearRestore);
            document.body.appendChild(notice);
            if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) notice.style.transition = 'none';
            requestAnimationFrame(() => {
                if (!notice.isConnected) return;
                notice.style.transform = 'translate(-50%, 0)';
                notice.style.opacity = '1';
            });
            const expiresAt = Date.now() + 5000;
            restoreTimer = window.setInterval(() => {
                const remaining = Math.max(0, Math.ceil((expiresAt - Date.now()) / 1000));
                countdown.textContent = `${remaining}초`;
                if (remaining === 0) clearRestore();
            }, 200);
        } else if (savedRoom) {
            clearRestore();
        }

        const updateButtonVisibility = (pathname: string) => {
            if (pathname !== window.location.pathname) pipWindow?.close();
            if (restoreNotice && pathname !== savedRoom) clearRestore();
            if (switchDialog) {
                if (switchDialog.open) switchDialog.close();
                switchDialog.remove();
                switchDialog = null;
            }

            const isChatRoom = /^\/ko\/rooms\/[^/]+\/?$/.test(pathname);
            if (isChatRoom && !pageButton.isConnected) {
                document.body.appendChild(pageButton);
                updateButtonPosition();
            } else if (!isChatRoom) {
                pageButton.remove();
            }
        };
        updateButtonVisibility(window.location.pathname);
        ctx.addEventListener(window, 'wxt:locationchange', ({ newUrl }) => {
            updateButtonVisibility(newUrl.pathname);
        });
        ctx.onInvalidated(() => {
            pipWindow?.close();
            removeRestoreNotice();
            window.removeEventListener('beforeunload', onBeforeUnload);
            if (switchDialog?.open) switchDialog.close();
            switchDialog?.remove();
            browser.runtime.onMessage.removeListener(onPipStatusRequest);
            frameObserver.disconnect();
            frameMutationObserver.disconnect();
            window.removeEventListener('resize', updateButtonPosition);
            window.removeEventListener('scroll', updateButtonPosition, true);
            pageButton.remove();
        });
    },
});
