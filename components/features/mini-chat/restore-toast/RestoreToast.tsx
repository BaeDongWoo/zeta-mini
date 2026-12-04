import { useEffect, useState } from 'react';

interface RestoreToastProps {
    onOpen: () => void;
    onDismiss: () => void;
}

const RestoreToast = ({ onOpen, onDismiss }: RestoreToastProps) => {
    const [seconds, setSeconds] = useState(5);
    useEffect(() => {
        const deadline = Date.now() + 5000;
        const timer = window.setInterval(() => {
            const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
            setSeconds(remaining);
            if (!remaining) onDismiss();
        }, 200);
        return () => clearInterval(timer);
    }, [onDismiss]);
    return <div className="fixed top-4 left-1/2 z-[999999] flex min-h-16 w-max max-w-[calc(100vw-32px)] items-center gap-3 rounded-xl bg-[#27262f] px-5 py-3.5 font-sans text-sm leading-[1.4] text-white shadow-[0_4px_16px_#0006] [animation:restore-toast-enter_250ms_ease-out_both] motion-reduce:-translate-x-1/2 motion-reduce:[animation:none]">
        <span className="min-w-0 flex-auto break-keep">종료된 미니채팅이 있습니다.</span>
        <span className="shrink-0 whitespace-nowrap">{seconds}초</span>
        <button type="button" onClick={onOpen} className="cursor-pointer whitespace-nowrap rounded-md border-0 bg-[#8972ba] px-2.5 py-[7px] text-white">열기</button>
        <button type="button" onClick={onDismiss} className="cursor-pointer whitespace-nowrap rounded-md border-0 bg-[#efefef] px-2.5 py-[7px] text-black">닫기</button>
    </div>;
};

export { RestoreToast };
