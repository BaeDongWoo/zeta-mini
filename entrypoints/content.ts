import { createElement } from 'react';
import { createRoot } from 'react-dom/client';

export default defineContentScript({
    matches: ['https://zeta-ai.io/*'],

    main(ctx) {
        const button = document.createElement('button');

        button.textContent = 'PiP 테스트';

        Object.assign(button.style, {
            position: 'fixed',
            top: '80px',
            right: '24px',
            zIndex: '999999',
            padding: '12px 20px',
            background: '#7856C9',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
        });

        const iframeButton = button.cloneNode() as HTMLButtonElement;
        iframeButton.textContent = 'iframe PiP 테스트';
        iframeButton.style.top = '132px';

        const pageButton = button.cloneNode() as HTMLButtonElement;
        pageButton.textContent = '전체 페이지 PiP 테스트';
        pageButton.style.top = '184px';

        let pipWindow: Window | null = null;

        pageButton.addEventListener('click', async () => {
            if (pipWindow && !pipWindow.closed) return;
            const roomUrl = new URL(window.location.href);
            if (!/^\/ko\/rooms\/[^/]+\/?$/.test(roomUrl.pathname)) return;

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
                const pageFrame = openedWindow.document.createElement('iframe');
                pageFrame.title = '제타 채팅방 전체 페이지 테스트';
                pageFrame.src = roomUrl.href;
                Object.assign(openedWindow.document.documentElement.style, { height: '100%' });
                Object.assign(openedWindow.document.body.style, { height: '100%', margin: '0', overflow: 'hidden' });
                Object.assign(pageFrame.style, { width: '100%', height: '100%', border: '0' });
                openedWindow.addEventListener('pagehide', () => {
                    if (pipWindow === openedWindow) pipWindow = null;
                }, { once: true });
                openedWindow.document.body.appendChild(pageFrame);
            } catch (error) {
                openedWindow?.close();
                console.error('[Zeta Mini] 전체 페이지 PiP 실행 실패', error);
            }
        });

        iframeButton.addEventListener('click', async () => {
            if (pipWindow && !pipWindow.closed) return;

            const frames = document.querySelectorAll<HTMLIFrameElement>('iframe[title="scene"]');
            const frame = frames.length === 1 ? frames.item(0) : null;
            if (!/^\/ko\/rooms\/[^/]+\/?$/.test(window.location.pathname) || !frame?.parentNode) {
                console.error('[Zeta Mini] 채팅 iframe을 찾지 못했습니다.');
                return;
            }
            if (new URL(frame.src).origin !== 'https://frame.pingpong.ai') return;

            const pip = window.documentPictureInPicture;
            if (!pip) {
                console.error('[Zeta Mini] Document PiP를 지원하지 않습니다.');
                return;
            }

            const roomPath = window.location.pathname;
            let openedWindow: Window | null = null;
            let restoreFrame: (() => void) | undefined;
            try {
                openedWindow = await pip.requestWindow({ width: 420, height: 640 });
                if (window.location.pathname !== roomPath || !frame.isConnected || !frame.parentNode) {
                    openedWindow.close();
                    return;
                }
                pipWindow = openedWindow;
                const placeholder = document.createComment('Zeta Mini iframe PiP');
                const originalStyle = frame.getAttribute('style');
                frame.parentNode.insertBefore(placeholder, frame);

                restoreFrame = () => {
                    if (placeholder.isConnected && frame.ownerDocument === openedWindow?.document) {
                        placeholder.replaceWith(frame);
                    } else {
                        placeholder.remove();
                    }
                    if (originalStyle === null) frame.removeAttribute('style');
                    else frame.setAttribute('style', originalStyle);
                    if (pipWindow === openedWindow) pipWindow = null;
                };
                openedWindow.addEventListener('pagehide', restoreFrame, { once: true });
                Object.assign(openedWindow.document.documentElement.style, { height: '100%' });
                Object.assign(openedWindow.document.body.style, { height: '100%', margin: '0', overflow: 'hidden' });
                Object.assign(frame.style, { width: '100%', height: '100%', border: '0' });
                openedWindow.document.body.appendChild(frame);
            } catch (error) {
                restoreFrame?.();
                openedWindow?.close();
                console.error('[Zeta Mini] iframe PiP 실행 실패', error);
            }
        });

        button.addEventListener('click', async () => {
            let showError: ((message: string) => void) | undefined;
            try {
                const pip = window.documentPictureInPicture;

                if (!pip) {
                    console.error('Document PiP를 지원하지 않습니다.');
                    return;
                }

                const roomPath = window.location.pathname;
                const frames = document.querySelectorAll<HTMLIFrameElement>('iframe[title="scene"]');
                const frameUrl = frames.length === 1 ? frames.item(0)?.src : null;
                pipWindow = await pip.requestWindow({
                    width: 360,
                    height: 540,
                });
                const openedWindow = pipWindow;
                const root = createRoot(openedWindow.document.body);
                let closed = false;
                showError = (message) => {
                    if (!closed) root.render(createElement('p', null, message));
                };
                openedWindow.addEventListener(
                    'pagehide',
                    () => {
                        closed = true;
                        root.unmount();
                        if (pipWindow === openedWindow) pipWindow = null;
                    },
                    { once: true },
                );

                root.render(createElement('p', null, '대화 내용을 불러오는 중…'));
                if (!/^\/ko\/rooms\/[^/]+\/?$/.test(roomPath) || !frameUrl) {
                    root.render(createElement('p', null, '채팅방에서 다시 시도해 주세요.'));
                    return;
                }

                const response = await browser.runtime.sendMessage({ type: 'zeta-mini:read-chat' });
                if (closed) return;
                const currentFrames = document.querySelectorAll<HTMLIFrameElement>('iframe[title="scene"]');
                if (
                    window.location.pathname !== roomPath ||
                    currentFrames.length !== 1 ||
                    currentFrames.item(0)?.src !== frameUrl ||
                    response?.frameUrl !== frameUrl
                ) {
                    root.render(createElement('p', null, response?.error || '현재 채팅방을 확인하지 못했습니다.'));
                    return;
                }
                if (
                    !Array.isArray(response.messages) ||
                    !response.messages.every((text: unknown) => typeof text === 'string')
                ) {
                    root.render(createElement('p', null, '대화 내용을 읽지 못했습니다.'));
                    return;
                }
                if (response.messages.length === 0) {
                    root.render(createElement('p', null, '현재 화면에서 읽을 수 있는 메시지가 없습니다.'));
                    return;
                }
                root.render(
                    createElement(
                        'main',
                        null,
                        // createElement('h1', null, '현재 대화'),
                        // createElement('p', null, 'PiP를 열 때 화면에 표시된 메시지입니다.'),
                        ...response.messages.map((text: string, index: number) =>
                            createElement('p', { key: index }, text),
                        ),
                    ),
                );
            } catch (error) {
                showError?.('대화 내용을 불러오지 못했습니다.');
                console.error('[Zeta Mini] PiP 실행 실패', error);
            }
        });

        const updateButtonVisibility = (pathname: string) => {
            const isRoomsPage = /^\/ko\/rooms(?:\/|$)/.test(pathname);

            if (pathname !== window.location.pathname) pipWindow?.close();

            if (isRoomsPage && !button.isConnected) {
                document.body.appendChild(button);
            } else if (!isRoomsPage) {
                button.remove();
            }
            const isChatRoom = /^\/ko\/rooms\/[^/]+\/?$/.test(pathname);
            if (isChatRoom) {
                if (!iframeButton.isConnected) document.body.appendChild(iframeButton);
                if (!pageButton.isConnected) document.body.appendChild(pageButton);
            } else {
                iframeButton.remove();
                pageButton.remove();
            }
        };
        updateButtonVisibility(window.location.pathname);
        ctx.addEventListener(window, 'wxt:locationchange', ({ newUrl }) => {
            updateButtonVisibility(newUrl.pathname);
        });
        ctx.onInvalidated(() => {
            pipWindow?.close();
            button.remove();
            iframeButton.remove();
            pageButton.remove();
        });
    },
});
