export default defineContentScript({
    matches: ['https://frame.pingpong.ai/v1/index.html*'],
    allFrames: true,

    main(ctx) {
        if (window === window.top || !Array.from(location.ancestorOrigins).includes('https://zeta-ai.io')) return;

        const onMessage = (message: { type?: string }, _sender: unknown, sendResponse: (response: unknown) => void) => {
            if (message?.type !== 'zeta-mini:read-chat-frame') return;

            const chat = document.querySelector('[role="log"][aria-label="Chat messages"]');
            if (!chat) {
                sendResponse({ error: '채팅 메시지 영역을 찾지 못했습니다.' });
                return;
            }

            const messages = Array.from(chat.querySelectorAll<HTMLElement>('[id^="message-"]'))
                .map((element) => element.innerText.trim())
                .filter(Boolean);

            sendResponse({ frameUrl: location.href, messages });
        };

        browser.runtime.onMessage.addListener(onMessage);
        ctx.onInvalidated(() => browser.runtime.onMessage.removeListener(onMessage));
    },
});
