const ZETA_SELECTORS = {
    chatFrame: 'iframe[title="scene"]',
    plotProfileButton: 'button[data-testid="chat-header-profile"]',
    backButton: 'button[aria-label="Go back"]',
    bookmarkBackButton: '[data-sentry-component="BookmarkList"] header nav > button:first-child',
} as const;

export { ZETA_SELECTORS };
