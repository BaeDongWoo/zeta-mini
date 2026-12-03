const MESSAGE_TYPE = {
    findActivePip: 'zeta-mini:find-active-pip',
    checkActivePip: 'zeta-mini:check-active-pip',
    navigationCheck: 'zeta-mini:pip-navigation-check',
    navigationEnabled: 'zeta-mini:pip-navigation-enabled',
    navigationIntent: 'zeta-mini:pip-navigation-intent',
    leaveConfirmed: 'zeta-mini:pip-leave-confirmed',
    restartConfirmed: 'zeta-mini:pip-restart-confirmed',
    restartNavigation: 'zeta-mini:pip-restart-navigation',
    leaveNavigation: 'zeta-mini:pip-leave-navigation',
    plotProfileIntent: 'zeta-mini:pip-plot-profile-intent',
    backIntent: 'zeta-mini:pip-back-intent',
    openPlotProfile: 'zeta-mini:open-plot-profile',
    goBack: 'zeta-mini:go-back',
} as const;

interface FindActivePipMessage { type: typeof MESSAGE_TYPE.findActivePip }
interface CheckActivePipMessage { type: typeof MESSAGE_TYPE.checkActivePip }
interface NavigationCheckMessage { type: typeof MESSAGE_TYPE.navigationCheck }
interface NavigationEnabledMessage { type: typeof MESSAGE_TYPE.navigationEnabled }
interface NavigationIntentMessage { type: typeof MESSAGE_TYPE.navigationIntent; url: string }
interface LeaveConfirmedMessage { type: typeof MESSAGE_TYPE.leaveConfirmed }
interface RestartConfirmedMessage { type: typeof MESSAGE_TYPE.restartConfirmed }
interface RestartNavigationMessage { type: typeof MESSAGE_TYPE.restartNavigation; url: string }
interface LeaveNavigationMessage { type: typeof MESSAGE_TYPE.leaveNavigation; url: string }
interface PlotProfileIntentMessage { type: typeof MESSAGE_TYPE.plotProfileIntent }
interface BackIntentMessage { type: typeof MESSAGE_TYPE.backIntent }
interface OpenPlotProfileMessage { type: typeof MESSAGE_TYPE.openPlotProfile }
interface GoBackMessage { type: typeof MESSAGE_TYPE.goBack }

interface ActivePipResponse { active: boolean }
interface FindActivePipResponse { hasActive: boolean }
interface FindActivePipError { error: true }

type ExtensionMessage = FindActivePipMessage | CheckActivePipMessage;
type FrameMessage = NavigationCheckMessage | NavigationEnabledMessage | NavigationIntentMessage | LeaveConfirmedMessage | LeaveNavigationMessage | RestartConfirmedMessage | RestartNavigationMessage |
    PlotProfileIntentMessage | BackIntentMessage | OpenPlotProfileMessage | GoBackMessage;
type FindActivePipResult = FindActivePipResponse | FindActivePipError;

const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === 'object' && value !== null;

const isExtensionMessage = (value: unknown): value is ExtensionMessage =>
    isRecord(value) && (value.type === MESSAGE_TYPE.findActivePip || value.type === MESSAGE_TYPE.checkActivePip);

const isFrameMessage = (value: unknown): value is FrameMessage => {
    if (!isRecord(value)) return false;
    switch (value.type) {
        case MESSAGE_TYPE.navigationIntent: return typeof value.url === 'string';
        case MESSAGE_TYPE.leaveNavigation: return typeof value.url === 'string';
        case MESSAGE_TYPE.restartNavigation: return typeof value.url === 'string';
        case MESSAGE_TYPE.leaveConfirmed:
        case MESSAGE_TYPE.restartConfirmed:
        case MESSAGE_TYPE.navigationCheck:
        case MESSAGE_TYPE.navigationEnabled:
        case MESSAGE_TYPE.plotProfileIntent:
        case MESSAGE_TYPE.backIntent:
        case MESSAGE_TYPE.openPlotProfile:
        case MESSAGE_TYPE.goBack:
            return true;
        default: return false;
    }
};

const isActivePipResponse = (value: unknown): value is ActivePipResponse =>
    isRecord(value) && typeof value.active === 'boolean';

const isFindActivePipResponse = (value: unknown): value is FindActivePipResponse =>
    isRecord(value) && typeof value.hasActive === 'boolean';

export { MESSAGE_TYPE, isExtensionMessage, isFrameMessage, isActivePipResponse, isFindActivePipResponse };
export type { ExtensionMessage, FrameMessage, FindActivePipResult, ActivePipResponse };
