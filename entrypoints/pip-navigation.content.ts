import { watchPipNavigation } from '../utils/pip-navigation';
import { getChatFrame } from '../zeta/chat-frame';
import { watchBookmarkBack, watchRoomConfirmation } from '../zeta/navigation';
import { MESSAGE_TYPE, isFrameMessage } from '../types/messages';
import type { FrameMessage } from '../types/messages';

export default defineContentScript({
    matches: ['https://zeta-ai.io/*'],
    allFrames: true,

    main(ctx) {
        if (window === window.top || window.name !== 'zeta-mini-pip-page') return;

        const initialUrl = new URL(location.href);
        const initialRoomPath = initialUrl.pathname.match(/^(\/ko\/rooms\/[^/]+)\/?$/)?.[1];
        let leaveConfirmedAt = 0;
        let restartConfirmedAt = 0;
        const markConfirmed = (action: 'leave' | 'restart') => {
            leaveConfirmedAt = action === 'leave' ? Date.now() : 0;
            restartConfirmedAt = action === 'restart' ? Date.now() : 0;
        };
        const sendMove = (url: string) => {
            const destination = new URL(url);
            const isLeavingRoom = leaveConfirmedAt > 0 && Date.now() - leaveConfirmedAt < 10000 &&
                destination.origin === location.origin && /^\/ko\/rooms\/?$/.test(destination.pathname);
            const isRestartingRoom = restartConfirmedAt > 0 && Date.now() - restartConfirmedAt < 10000 &&
                destination.origin === location.origin && !destination.username && !destination.password &&
                /^\/ko\/rooms\/[^/]+\/?$/.test(destination.pathname) &&
                destination.pathname.replace(/\/$/, '') !== initialRoomPath;
            leaveConfirmedAt = 0;
            restartConfirmedAt = 0;
            window.parent.postMessage(
                { type: isLeavingRoom ? MESSAGE_TYPE.leaveNavigation : isRestartingRoom ? MESSAGE_TYPE.restartNavigation : MESSAGE_TYPE.navigationIntent, url } satisfies FrameMessage,
                'https://zeta-ai.io',
            );
        };
        const stopWatching = watchPipNavigation('제타 페이지', sendMove);
        const stopWatchingLeave = watchRoomConfirmation(markConfirmed);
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
            } else if (event.data.type === MESSAGE_TYPE.leaveConfirmed) {
                markConfirmed('leave');
            } else if (event.data.type === MESSAGE_TYPE.restartConfirmed) {
                markConfirmed('restart');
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
            stopWatchingLeave();
            stopWatchingBookmarkBack();
            window.removeEventListener('message', onFrameReady);
        });
    },
});
