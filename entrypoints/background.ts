export default defineBackground(() => {
  console.log('Hello background!', { id: browser.runtime.id });

  browser.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message?.type !== 'zeta-mini:read-chat' || sender.frameId !== 0 ||
        !sender.tab?.id || !sender.url ||
        !/^https:\/\/zeta-ai\.io\/ko\/rooms\/[^/?#]+\/?(?:[?#]|$)/.test(sender.url)) {
      return;
    }

    browser.tabs.sendMessage(sender.tab.id, { type: 'zeta-mini:read-chat-frame' })
      .then(sendResponse)
      .catch(() => sendResponse({ error: '채팅 화면에 연결하지 못했습니다.' }));
    return true;
  });
});
