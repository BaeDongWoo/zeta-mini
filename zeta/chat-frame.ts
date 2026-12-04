import { ZETA_SELECTORS } from './selectors';

const getChatFrame = (doc: Document = document): HTMLIFrameElement | null => {
    const frames = doc.querySelectorAll<HTMLIFrameElement>(ZETA_SELECTORS.chatFrame);
    return frames.length === 1 ? frames.item(0) : null;
};

export { getChatFrame };
