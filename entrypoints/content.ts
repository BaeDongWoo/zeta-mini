export default defineContentScript({
    matches: ['https://zeta-ai.io/*'],

    main(ctx) {
        const button = document.createElement('button');

        button.textContent = 'PiP 테스트';

        Object.assign(button.style, {
            position: 'fixed',
            top: '80px',
            right: '24px',
            zIndex: '999999',
            padding: '12px 20px',
            background: '#7856C9',
            color: '#FFFFFF',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
        });

        button.addEventListener('click', async () => {
            try {
                const pip = window.documentPictureInPicture;

                if (!pip) {
                    console.error('Document PiP를 지원하지 않습니다.');
                    return;
                }

                const pipWindow = await pip.requestWindow({
                    width: 360,
                    height: 540,
                });

                pipWindow.document.body.textContent = 'Hello, Zeta Mini!';

                const title = pipWindow.document.createElement('h2');

                title.textContent = 'Hello, Zeta Mini!';

                pipWindow.document.body.appendChild(title);
            } catch (error) {
                console.error('[Zeta Mini] PiP 실행 실패', error);
            }
        });

        const updateButtonVisibility = (pathname: string) => {
            const isRoomsPage = /^\/ko\/rooms(?:\/|$)/.test(pathname);

            if (isRoomsPage && !button.isConnected) {
                document.body.appendChild(button);
            } else if (!isRoomsPage) {
                button.remove();
            }
        };

        updateButtonVisibility(window.location.pathname);
        ctx.addEventListener(window, 'wxt:locationchange', ({ newUrl }) => {
            updateButtonVisibility(newUrl.pathname);
        });
        ctx.onInvalidated(() => button.remove());
    },
});
