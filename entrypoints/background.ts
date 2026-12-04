import { MESSAGE_TYPE, isActivePipResponse, isExtensionMessage } from '../types/messages';
import type { ExtensionMessage, FindActivePipResult } from '../types/messages';

export default defineBackground(() => {
  browser.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (isExtensionMessage(message) && message.type === MESSAGE_TYPE.findActivePip && sender.frameId === 0 &&
        sender.tab?.id != null && sender.url && /^https:\/\/zeta-ai\.io\//.test(sender.url)) {
      const requestingTab = sender.tab.id;
      browser.tabs.query({}).then(async (tabs) => {
        const responses = await Promise.all(tabs.filter((tab) => tab.id != null && tab.id !== requestingTab)
          .map((tab) => browser.tabs.sendMessage(tab.id!, { type: MESSAGE_TYPE.checkActivePip } satisfies ExtensionMessage, { frameId: 0 })
            .catch(() => null)));
        sendResponse({ hasActive: responses.some((response: unknown) => isActivePipResponse(response) && response.active) } satisfies FindActivePipResult);
      }).catch(() => sendResponse({ error: true } satisfies FindActivePipResult));
      return true;
    }
  });
});
