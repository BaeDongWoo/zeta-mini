import { ZETA_SELECTORS } from './selectors';

type ChatNavigationAction = 'plotProfile' | 'back';

const getNavigationAction = (target: EventTarget | null): ChatNavigationAction | null => {
    if (!(target instanceof Element)) return null;
    if (target.closest(ZETA_SELECTORS.plotProfileButton)) return 'plotProfile';
    if (target.closest(ZETA_SELECTORS.backButton)) return 'back';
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

const clickChatNavigation = (action: ChatNavigationAction): void => {
    const selector = action === 'plotProfile' ? ZETA_SELECTORS.plotProfileButton : ZETA_SELECTORS.backButton;
    document.querySelector<HTMLButtonElement>(selector)?.click();
};

export { clickChatNavigation, watchChatNavigation };
export type { ChatNavigationAction };
