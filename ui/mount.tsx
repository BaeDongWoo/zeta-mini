import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import type { ReactNode } from 'react';
import styles from './styles.css?inline';

const mountUi = (doc: Document, component: ReactNode) => {
    const host = doc.createElement('div');
    const shadow = host.attachShadow({ mode: 'open' });
    const style = doc.createElement('style');
    style.textContent = styles;
    const container = doc.createElement('div');
    shadow.append(style, container);
    doc.body.append(host);
    const root = createRoot(container);
    flushSync(() => root.render(component));
    let removed = false;
    return {
        host,
        shadow,
        render(next: ReactNode) {
            if (!removed) root.render(next);
        },
        remove() {
            if (removed) return;
            removed = true;
            host.remove();
            queueMicrotask(() => root.unmount());
        },
    };
};

export { mountUi };
