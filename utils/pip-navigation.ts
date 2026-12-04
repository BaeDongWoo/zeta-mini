import { isRoomBookmarksNavigation } from '../zeta/navigation';

type NavigationEventTarget = EventTarget;
type PipNavigateEvent = Event & {
    destination?: { url?: string };
    navigationType?: string;
    hashChange?: boolean;
    downloadRequest?: string | null;
    formData?: FormData | null;
};

export function watchPipNavigation(
    frame: '제타 페이지' | '채팅 iframe',
    onMove: (destination: string) => void,
): () => void {
    const navigation = (window as Window & { navigation?: NavigationEventTarget }).navigation;
    if (!navigation) {
        console.info(`[Zeta Mini] ${frame}: Navigation API를 사용할 수 없습니다.`);
        return () => {};
    }

    const roomPath = frame === '제타 페이지' ? location.pathname : '';

    const onNavigate = (event: Event) => {
        const navigationEvent = event as PipNavigateEvent;
        const logResult = (result: string, destinationOrigin?: string) => {
            console.info(`[Zeta Mini] 이동 감지 | ${frame} | ${result}`, {
                navigationType: navigationEvent.navigationType,
                cancelable: event.cancelable,
                hashChange: Boolean(navigationEvent.hashChange),
                destinationOrigin,
            });
        };
        if (!navigationEvent.destination?.url || navigationEvent.hashChange ||
            navigationEvent.navigationType === 'reload' || navigationEvent.downloadRequest || navigationEvent.formData) {
            logResult('확인창 대상 아님');
            return;
        }

        let destination: URL;
        try {
            destination = new URL(navigationEvent.destination.url);
        } catch {
            logResult('목적지 URL 확인 실패');
            return;
        }
        if (destination.origin !== 'https://zeta-ai.io' || destination.username || destination.password || destination.href === location.href) {
            logResult('확인창 대상 아님', destination.origin);
            return;
        }
        if (isRoomBookmarksNavigation(roomPath, new URL(location.href), destination)) {
            logResult('현재 채팅방 책갈피 이동 허용', destination.origin);
            return;
        }
        if (!event.cancelable) {
            logResult('이동 취소 불가', destination.origin);
            return;
        }

        event.preventDefault();
        logResult('이동 취소 후 확인창 요청', destination.origin);
        onMove(destination.href);
    };
    navigation.addEventListener('navigate', onNavigate);
    return () => navigation.removeEventListener('navigate', onNavigate);
}
