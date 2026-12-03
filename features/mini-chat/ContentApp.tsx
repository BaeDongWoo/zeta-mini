import { ConfirmDialog } from '../../components/common/confirm-dialog/ConfirmDialog';
import { MiniOverlay } from '../../components/features/mini-chat/mini-overlay/MiniOverlay';
import { PipButton } from '../../components/features/mini-chat/pip-button/PipButton';
import { RestoreToast } from '../../components/features/mini-chat/restore-toast/RestoreToast';
import { isRoomPath, useMiniChat } from './useMiniChat';
import { usePipButtonPosition } from './usePipButtonPosition';

interface ContentAppProps {
    pathname: string;
}

const ContentApp = ({ pathname }: ContentAppProps) => {
    const chat = useMiniChat(pathname);
    const isChatRoom = isRoomPath(pathname);
    const buttonLeft = usePipButtonPosition(isChatRoom);
    return <>
        <PipButton left={buttonLeft} visible={isChatRoom} onOpen={() => { void chat.startMiniChat(); }} />
        {chat.overlayWindow && <MiniOverlay onClose={() => chat.overlayWindow?.close()} />}
        {chat.switchRoom && <ConfirmDialog title="기존 미니 채팅을 종료할까요?" description="새 미니 채팅을 열면 기존 미니 채팅이 종료돼요." cancelLabel="취소" confirmLabel="확인" onCancel={chat.cancelSwitch} onConfirm={chat.confirmSwitch} />}
        {chat.showRestore && <RestoreToast onDismiss={chat.clearRestore} onOpen={chat.reopen} />}
    </>;
};

export { ContentApp };
