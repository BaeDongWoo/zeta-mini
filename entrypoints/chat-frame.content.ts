import { watchPipNavigation } from '../utils/pip-navigation';

export default defineContentScript({
    matches: ['https://frame.pingpong.ai/v1/index.html*'],
    allFrames: true,

    main(ctx) {
        if (window === window.top || !Array.from(location.ancestorOrigins).includes('https://zeta-ai.io')) return;

        const onOriginalNavigationRequest = (event: MessageEvent) => {
            if (location.ancestorOrigins.length !== 1 || event.origin !== 'https://zeta-ai.io' ||
                event.source !== window.parent) return;
            if (event.data?.type === 'zeta-mini:open-plot-profile') {
                document.querySelector<HTMLButtonElement>('button[data-testid="chat-header-profile"]')?.click();
            } else if (event.data?.type === 'zeta-mini:go-back') {
                document.querySelector<HTMLButtonElement>('button[aria-label="Go back"]')?.click();
            }
        };
        window.addEventListener('message', onOriginalNavigationRequest);
        ctx.onInvalidated(() => window.removeEventListener('message', onOriginalNavigationRequest));

        if (location.ancestorOrigins.length > 1) {
            let stopWatching: (() => void) | undefined;
            const onPipConfirmation = (event: MessageEvent) => {
                if (event.origin !== 'https://zeta-ai.io' || event.source !== window.parent ||
                    event.data?.type !== 'zeta-mini:pip-navigation-enabled' || stopWatching) return;
                stopWatching = watchPipNavigation('채팅 iframe', (url) => {
                    window.parent.postMessage({ type: 'zeta-mini:pip-navigation-intent', url }, 'https://zeta-ai.io');
                });
                const onProfileClick = (clickEvent: MouseEvent) => {
                    if (!(clickEvent.target instanceof Element)) return;
                    const isProfile = clickEvent.target.closest('button[data-testid="chat-header-profile"]');
                    const isBack = clickEvent.target.closest('button[aria-label="Go back"]');
                    if (!isProfile && !isBack) return;
                    clickEvent.preventDefault();
                    clickEvent.stopImmediatePropagation();
                    window.parent.postMessage({ type: isProfile ? 'zeta-mini:pip-plot-profile-intent' : 'zeta-mini:pip-back-intent' }, 'https://zeta-ai.io');
                };
                window.addEventListener('click', onProfileClick, true);
                ctx.onInvalidated(() => window.removeEventListener('click', onProfileClick, true));
                clearInterval(checkInterval);
            };
            window.addEventListener('message', onPipConfirmation);
            const checkForPip = () => window.parent.postMessage({ type: 'zeta-mini:pip-navigation-check' }, 'https://zeta-ai.io');
            checkForPip();
            const checkInterval = ctx.setInterval(checkForPip, 1000);
            ctx.setTimeout(() => clearInterval(checkInterval), 10000);
            ctx.onInvalidated(() => {
                stopWatching?.();
                window.removeEventListener('message', onPipConfirmation);
            });
        }

        const onMessage = (message: { type?: string }, _sender: unknown, sendResponse: (response: unknown) => void) => {
            if (message?.type !== 'zeta-mini:read-chat-frame') return;

            const chat = document.querySelector('[role="log"][aria-label="Chat messages"]');
            if (!chat) {
                sendResponse({ error: '채팅 메시지 영역을 찾지 못했습니다.' });
                return;
            }

            const messages = Array.from(chat.querySelectorAll<HTMLElement>('[id^="message-"]'))
                .map((element) => element.innerText.trim())
                .filter(Boolean);

            sendResponse({ frameUrl: location.href, messages });
        };

        browser.runtime.onMessage.addListener(onMessage);
        ctx.onInvalidated(() => browser.runtime.onMessage.removeListener(onMessage));
    },
});
