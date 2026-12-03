import { ContentApp } from '../features/mini-chat/ContentApp';
import { mountUi } from '../ui/mount';

export default defineContentScript({
    matches: ['https://zeta-ai.io/*'],

    main(ctx) {
        const ui = mountUi(document, <ContentApp pathname={window.location.pathname} />);
        ctx.addEventListener(window, 'wxt:locationchange', ({ newUrl }) => {
            ui.render(<ContentApp pathname={newUrl.pathname} />);
        });
        ctx.onInvalidated(() => ui.remove());
    },
});
