import { watchPipNavigation } from '../utils/pip-navigation';
import { clickChatNavigation, watchChatNavigation, watchRoomConfirmation } from '../zeta/navigation';
import { MESSAGE_TYPE, isFrameMessage } from '../types/messages';
import type { FrameMessage } from '../types/messages';

export default defineContentScript({
    matches: ['https://frame.pingpong.ai/v1/index.html*'],
    allFrames: true,

    main(ctx) {
        if (window === window.top || !Array.from(location.ancestorOrigins).includes('https://zeta-ai.io')) return;

        const onOriginalNavigationRequest = (event: MessageEvent) => {
            if (location.ancestorOrigins.length !== 1 || event.origin !== 'https://zeta-ai.io' ||
                event.source !== window.parent || !isFrameMessage(event.data)) return;
            if (event.data.type === MESSAGE_TYPE.openPlotProfile) {
                clickChatNavigation('plotProfile');
            } else if (event.data.type === MESSAGE_TYPE.goBack) {
                clickChatNavigation('back');
            }
        };
        window.addEventListener('message', onOriginalNavigationRequest);
        ctx.onInvalidated(() => window.removeEventListener('message', onOriginalNavigationRequest));

        if (location.ancestorOrigins.length > 1) {
            let stopWatching: (() => void) | undefined;
            const onPipConfirmation = (event: MessageEvent) => {
                if (event.origin !== 'https://zeta-ai.io' || event.source !== window.parent ||
                    (!isFrameMessage(event.data) || event.data.type !== MESSAGE_TYPE.navigationEnabled) || stopWatching) return;
                stopWatching = watchPipNavigation('채팅 iframe', (url) => {
                    window.parent.postMessage({ type: MESSAGE_TYPE.navigationIntent, url } satisfies FrameMessage, 'https://zeta-ai.io');
                });
                const stopWatchingClicks = watchChatNavigation((action) => {
                    window.parent.postMessage({ type: action === 'plotProfile' ? MESSAGE_TYPE.plotProfileIntent : MESSAGE_TYPE.backIntent } satisfies FrameMessage, 'https://zeta-ai.io');
                });
                const stopWatchingLeave = watchRoomConfirmation((action) => {
                    window.parent.postMessage({ type: action === 'leave' ? MESSAGE_TYPE.leaveConfirmed : MESSAGE_TYPE.restartConfirmed } satisfies FrameMessage, 'https://zeta-ai.io');
                });
                ctx.onInvalidated(stopWatchingClicks);
                ctx.onInvalidated(stopWatchingLeave);
                clearInterval(checkInterval);
            };
            window.addEventListener('message', onPipConfirmation);
            const checkForPip = () => window.parent.postMessage({ type: MESSAGE_TYPE.navigationCheck } satisfies FrameMessage, 'https://zeta-ai.io');
            checkForPip();
            const checkInterval = ctx.setInterval(checkForPip, 1000);
            ctx.setTimeout(() => clearInterval(checkInterval), 10000);
            ctx.onInvalidated(() => {
                stopWatching?.();
                window.removeEventListener('message', onPipConfirmation);
            });
        }

    },
});
