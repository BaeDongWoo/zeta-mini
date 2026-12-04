interface PipButtonProps {
    onOpen: () => void;
    left: number | null;
    visible: boolean;
}

const PipButton = ({ onOpen, left, visible }: PipButtonProps) => {
    if (!visible) return null;
    return <button type="button" aria-label="미니 채팅 열기" onClick={onOpen}
        style={{ left: left ?? 0, visibility: left === null ? 'hidden' : 'visible' }}
        className="group fixed top-[100px] z-[999999] flex h-12 w-12 cursor-pointer items-center justify-center rounded-lg border-0 bg-transparent p-0 text-white opacity-75 transition-[color,opacity] duration-150 hover:text-[#6728ff] hover:opacity-100 focus-visible:text-[#6728ff] focus-visible:opacity-100">
        <svg aria-hidden="true" width="28" height="28" viewBox="0 0 64 64" fill="currentColor">
            <rect x="7" y="12" width="50" height="38" rx="5" fill="none" stroke="currentColor" strokeWidth="2.8" />
            <rect x="31" y="30" width="21" height="15" rx="2.5" />
        </svg>
        <span aria-hidden="true" className="pointer-events-none invisible absolute bottom-full left-1/2 mb-1.5 -translate-x-1/2 whitespace-nowrap rounded-md bg-[#34333d] px-2 py-[5px] text-xs leading-[1.4] text-white opacity-0 transition-opacity duration-150 group-hover:visible group-hover:opacity-100 group-focus:visible group-focus:opacity-100">PiP 모드</span>
    </button>;
};

export { PipButton };
