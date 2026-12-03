import { watchPipNavigation } from '../utils/pip-navigation';

export default defineContentScript({
    matches: ['https://zeta-ai.io/*'],
    allFrames: true,

    main(ctx) {
        if (window === window.top || window.name !== 'zeta-mini-pip-page') return;

        const sendMove = (url: string) => window.parent.postMessage(
            { type: 'zeta-mini:pip-navigation-intent', url }, 'https://zeta-ai.io',
        );
        const stopWatching = watchPipNavigation('제타 페이지', sendMove);
        const onFrameReady = (event: MessageEvent) => {
            if (event.origin !== 'https://frame.pingpong.ai') return;

            const frame = document.querySelector<HTMLIFrameElement>('iframe[title="scene"]');
            if (event.source !== frame?.contentWindow) return;
            if (event.data?.type === 'zeta-mini:pip-navigation-check') {
                frame.contentWindow?.postMessage({ type: 'zeta-mini:pip-navigation-enabled' }, event.origin);
            } else if (event.data?.type === 'zeta-mini:pip-navigation-intent' && typeof event.data.url === 'string') {
                sendMove(event.data.url);
            } else if (event.data?.type === 'zeta-mini:pip-plot-profile-intent') {
                window.parent.postMessage({ type: 'zeta-mini:pip-plot-profile-intent' }, 'https://zeta-ai.io');
            } else if (event.data?.type === 'zeta-mini:pip-back-intent') {
                window.parent.postMessage({ type: 'zeta-mini:pip-back-intent' }, 'https://zeta-ai.io');
            }
        };
        window.addEventListener('message', onFrameReady);
        ctx.onInvalidated(() => {
            stopWatching();
            window.removeEventListener('message', onFrameReady);
        });
    },
});
