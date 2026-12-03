import { ZETA_SELECTORS } from './selectors';

type ChatNavigationAction = 'plotProfile' | 'back';

const isRoomBookmarksNavigation = (roomPath: string, current: URL, destination: URL): boolean => {
    const room = roomPath.match(/^(\/ko\/rooms\/[^/]+)(?:\/bookmarks)?\/?$/)?.[1];
    if (!room ||
        current.origin !== 'https://zeta-ai.io' || destination.origin !== current.origin ||
        destination.username || destination.password) return false;

    const currentPath = current.pathname.replace(/\/$/, '');
    const destinationPath = destination.pathname.replace(/\/$/, '');
    const bookmarksPath = `${room}/bookmarks`;
    return (currentPath === room && destinationPath === bookmarksPath) ||
        (currentPath === bookmarksPath && destinationPath === room) ||
        (currentPath === room && destinationPath === room);
};

const getNavigationAction = (target: EventTarget | null): ChatNavigationAction | null => {
    if (!(target instanceof Element)) return null;
    if (target.closest(ZETA_SELECTORS.plotProfileButton)) return 'plotProfile';
    const backButton = target.closest(ZETA_SELECTORS.backButton);
    if (backButton?.closest('header')?.querySelector(ZETA_SELECTORS.plotProfileButton)) return 'back';
    return null;
};

const watchChatNavigation = (onAttempt: (action: ChatNavigationAction) => void): (() => void) => {
    const onClick = (event: MouseEvent) => {
        const action = getNavigationAction(event.target);
        if (!action) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        onAttempt(action);
    };
    window.addEventListener('click', onClick, true);
    return () => window.removeEventListener('click', onClick, true);
};

const watchBookmarkBack = (onBack: (roomPath: string) => void): (() => void) => {
    const onClick = (event: MouseEvent) => {
        const roomPath = location.pathname.match(/^(\/ko\/rooms\/[^/]+)\/bookmarks\/?$/)?.[1];
        if (!roomPath || !(event.target instanceof Element) ||
            !event.target.closest(ZETA_SELECTORS.bookmarkBackButton)) return;

        event.preventDefault();
        event.stopImmediatePropagation();
        onBack(roomPath);
    };
    window.addEventListener('click', onClick, true);
    return () => window.removeEventListener('click', onClick, true);
};

const watchRoomConfirmation = (onConfirm: (action: 'leave' | 'restart') => void): (() => void) => {
    const onClick = (event: MouseEvent) => {
        if (!event.isTrusted || !(event.target instanceof Element)) return;
        const button = event.target.closest('button');
        const dialog = button?.closest('#portal-container > div > div');
        if (!button || button.disabled || !dialog) return;
        const title = dialog.querySelector('h5')?.textContent?.trim();
        const label = button.textContent?.trim();
        if (title === '선택한 플롯의 대화방에서 나갈까요?' && label === '나가기') onConfirm('leave');
        else if (title === '대화를 새로 시작할까요?' && label === '확인') onConfirm('restart');
    };
    window.addEventListener('click', onClick, true);
    return () => window.removeEventListener('click', onClick, true);
};

const clickChatNavigation = (action: ChatNavigationAction): void => {
    const selector = action === 'plotProfile' ? ZETA_SELECTORS.plotProfileButton : ZETA_SELECTORS.backButton;
    document.querySelector<HTMLButtonElement>(selector)?.click();
};

export { clickChatNavigation, isRoomBookmarksNavigation, watchBookmarkBack, watchChatNavigation, watchRoomConfirmation };
export type { ChatNavigationAction };
