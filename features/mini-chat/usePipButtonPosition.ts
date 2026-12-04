import { useEffect, useState } from 'react';
import { getChatFrame } from '../../zeta/chat-frame';

const usePipButtonPosition = (visible: boolean) => {
    const [left, setLeft] = useState<number | null>(null);

    useEffect(() => {
        if (!visible) {
            setLeft(null);
            return;
        }
        let observedFrame: HTMLIFrameElement | null = null;
        const updatePosition = () => {
            const frame = getChatFrame();
            if (frame !== observedFrame) {
                frameObserver.disconnect();
                observedFrame = frame;
                if (frame) frameObserver.observe(frame);
            }
            if (!frame) { setLeft(null); return; }
            const rect = frame.getBoundingClientRect();
            setLeft(rect.width > 0 && rect.height > 0
                ? Math.max(0, Math.min(rect.right - 56, window.innerWidth - 48))
                : null);
        };
        const frameObserver = new ResizeObserver(updatePosition);
        const mutationObserver = new MutationObserver(updatePosition);
        mutationObserver.observe(document.documentElement, { childList: true, subtree: true });
        window.addEventListener('resize', updatePosition);
        window.addEventListener('scroll', updatePosition, true);
        updatePosition();
        return () => {
            frameObserver.disconnect();
            mutationObserver.disconnect();
            window.removeEventListener('resize', updatePosition);
            window.removeEventListener('scroll', updatePosition, true);
        };
    }, [visible]);

    return left;
};

export { usePipButtonPosition };
