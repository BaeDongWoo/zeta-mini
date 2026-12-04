import { forwardRef } from 'react';

interface PipPageProps {
    roomUrl: string;
}

const PipPage = forwardRef<HTMLIFrameElement, PipPageProps>(({ roomUrl }, ref) => (
    <iframe
        ref={ref}
        title="제타 미니 채팅"
        name="zeta-mini-pip-page"
        src={roomUrl}
        className="fixed inset-0 block h-screen w-screen border-0"
    />
));

export { PipPage };
