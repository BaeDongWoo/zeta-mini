import { watchPipNavigation } from '../utils/pip-navigation';
import { getChatFrame } from '../zeta/chat-frame';
import { watchBookmarkBack } from '../zeta/navigation';
import { MESSAGE_TYPE, isFrameMessage } from '../types/messages';
import type { FrameMessage } from '../types/messages';

export default defineContentScript({
    matches: ['https://zeta-ai.io/*'],
    allFrames: true,

    main(ctx) {
        if (window === window.top || window.name !== 'zeta-mini-pip-page') return;

        const initialUrl = new URL(location.href);
        const initialRoomPath = initialUrl.pathname.match(/^(\/ko\/rooms\/[^/]+)\/?$/)?.[1];
        const sendMove = (url: string) => window.parent.postMessage(
            { type: MESSAGE_TYPE.navigationIntent, url } satisfies FrameMessage, 'https://zeta-ai.io',
        );
        const stopWatching = watchPipNavigation('제타 페이지', sendMove);
        const stopWatchingBookmarkBack = watchBookmarkBack((roomPath) => {
            const destination = initialRoomPath === roomPath ? initialUrl.href : new URL(roomPath, location.origin).href;
            location.assign(destination);
        });
        const onFrameReady = (event: MessageEvent) => {
            if (event.origin !== 'https://frame.pingpong.ai') return;

            const frame = getChatFrame();
            if (event.source !== frame?.contentWindow || !isFrameMessage(event.data)) return;
            if (event.data.type === MESSAGE_TYPE.navigationCheck) {
                frame.contentWindow?.postMessage({ type: MESSAGE_TYPE.navigationEnabled } satisfies FrameMessage, event.origin);
            } else if (event.data.type === MESSAGE_TYPE.navigationIntent) {
                sendMove(event.data.url);
            } else if (event.data.type === MESSAGE_TYPE.plotProfileIntent) {
                window.parent.postMessage({ type: MESSAGE_TYPE.plotProfileIntent } satisfies FrameMessage, 'https://zeta-ai.io');
            } else if (event.data.type === MESSAGE_TYPE.backIntent) {
                window.parent.postMessage({ type: MESSAGE_TYPE.backIntent } satisfies FrameMessage, 'https://zeta-ai.io');
            }
        };
        window.addEventListener('message', onFrameReady);
        ctx.onInvalidated(() => {
            stopWatching();
            stopWatchingBookmarkBack();
            window.removeEventListener('message', onFrameReady);
        });
    },
});
