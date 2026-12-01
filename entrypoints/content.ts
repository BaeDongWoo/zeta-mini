export default defineContentScript({
    matches: ['https://zeta-ai.io/*'],

    main() {
        const isChatRoom = /^\/ko\/rooms\/[^/]+\/?$/.test(window.location.pathname);

        if (!isChatRoom) return;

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

        document.body.appendChild(button);
    },
});
