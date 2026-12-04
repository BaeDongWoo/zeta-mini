import { useLayoutEffect, useRef } from 'react';
interface MiniOverlayProps {
    onClose: () => void;
}

const MiniOverlay = ({ onClose }: MiniOverlayProps) => {
    const dialog = useRef<HTMLDialogElement>(null);
    useLayoutEffect(() => {
        const element = dialog.current!;
        element.showModal();
        return () => {
            if (element.open) element.close();
        };
    }, []);
    return (
        <dialog
            ref={dialog}
            aria-labelledby="zeta-mini-title"
            aria-describedby="zeta-mini-description"
            onCancel={(event) => {
                event.preventDefault();
                onClose();
            }}
            className="fixed inset-0 m-auto box-border max-h-[calc(100dvh-40px)] w-[min(486px,calc(100vw-40px))] max-w-none overflow-y-auto rounded-[29px] border-2 border-solid border-[#66616e] bg-[#25242d] px-9 pt-[34px] pb-[22px] text-center font-sans text-[#f9f8fc] backdrop:bg-[rgba(10,10,15,0.86)] max-[480px]:px-[22px] max-[480px]:pt-7"
        >
            <div
                aria-hidden="true"
                className="relative mx-auto mb-5 box-border h-[57px] w-[78px] rounded-[9px] border-4 border-solid border-[#c5b3e9] after:absolute after:-right-[9px] after:-bottom-1.5 after:h-[30px] after:w-[42px] after:rounded-[5px] after:bg-[#9f8bc8] after:content-['']"
            />
            <h2
                id="zeta-mini-title"
                className="m-0 text-[clamp(24px,4vw,32px)] leading-[1.3] font-bold tracking-[-0.04em]"
            >
                미니 채팅 모드 이용 중
            </h2>
            <p
                id="zeta-mini-description"
                className="mt-3 mb-[30px] text-[clamp(16px,2.5vw,21px)] leading-[1.5] break-keep text-[#bab9c5]"
            >
                현재 대화는 미니 창에서 진행 중이에요.
            </p>
            <button
                type="button"
                onClick={onClose}
                className="flex min-h-14 w-full cursor-pointer items-center justify-center rounded-[13px] border-0 bg-[#8974b7] p-3 text-xl leading-[1.3] font-bold text-white focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#d8c9f4] max-[480px]:text-[17px]"
            >
                미니 채팅 종료 및 돌아가기
            </button>
            <a
                href="https://zeta-ai.io/ko"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3.5 flex min-h-14 w-full cursor-pointer items-center justify-center rounded-[13px] border-2 border-solid border-[#666475] bg-[#373743] p-3 text-xl leading-[1.3] font-bold text-white no-underline focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[#d8c9f4] max-[480px]:text-[17px]"
            >
                다른 캐릭터 탐색하기
            </a>
        </dialog>
    );
};

export { MiniOverlay };
