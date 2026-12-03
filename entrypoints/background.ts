export default defineBackground(() => {
  console.log('Hello background!', { id: browser.runtime.id });

  browser.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message?.type === 'zeta-mini:find-active-pip' && sender.frameId === 0 &&
        sender.tab?.id != null && sender.url && /^https:\/\/zeta-ai\.io\//.test(sender.url)) {
      const requestingTab = sender.tab.id;
      browser.tabs.query({}).then(async (tabs) => {
        const responses = await Promise.all(tabs.filter((tab) => tab.id != null && tab.id !== requestingTab)
          .map((tab) => browser.tabs.sendMessage(tab.id!, { type: 'zeta-mini:check-active-pip' }, { frameId: 0 })
            .catch(() => null)));
        sendResponse({ hasActive: responses.some((response) => response?.active === true) });
      }).catch(() => sendResponse({ error: true }));
      return true;
    }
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
