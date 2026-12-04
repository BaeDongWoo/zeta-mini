const PipIcon = () => (
    <svg aria-hidden="true" viewBox="0 0 64 64" fill="none" className="h-7 w-7">
        <rect x="7" y="12" width="50" height="38" rx="5" stroke="currentColor" strokeWidth="4" />
        <rect x="31" y="30" width="21" height="15" rx="2.5" fill="currentColor" />
    </svg>
);

const PopupPage = () => {
    const version = browser.runtime.getManifest().version;

    return (
        <main className="px-[15px] pt-[18px] pb-[19px]">
            <header className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] bg-[#32323c] text-white">
                    <PipIcon />
                </div>
                <div className="min-w-0 flex-1">
                    <h1 className="m-0 text-[29px] leading-[1.1] font-bold tracking-[-0.04em]">Zeta Mini</h1>
                    <p className="mt-1 mb-0 text-[13px] leading-none text-[#92929c]">Chrome Extension</p>
                </div>
                <span className="text-sm text-[#aaaab1]">v{version}</span>
            </header>

            <section className="border-b border-[#35353d] pt-6 pb-7">
                <h2 className="m-0 text-[23px] leading-[1.3] font-bold tracking-[-0.05em]">작은 창, 끊김 없는 대화.</h2>
                <p className="mt-2 mb-0 break-keep text-[14px] leading-[1.5] text-[#aaaab4]">다른 작업을 하면서도 좋아하는 캐릭터와 대화를 이어가 보세요.</p>
            </section>

            <section className="pt-7" aria-labelledby="usage-title">
                <h2 id="usage-title" className="m-0 text-[15px] font-medium">사용 방법</h2>
                <ol className="mt-5 mb-0 flex list-none flex-col gap-[18px] p-0 text-[14px] text-[#cdcdd5]">
                    <li className="flex items-center gap-[14px]">
                        <span className="flex h-[35px] w-[35px] shrink-0 items-center justify-center rounded-[9px] bg-[#292932]">
                            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="h-5 w-5"><path strokeLinecap="round" strokeLinejoin="round" d="M20 11.5a8 8 0 0 1-8 8c-1.3 0-2.5-.3-3.6-.8L4 20l1.3-4A8 8 0 1 1 20 11.5Z" /></svg>
                        </span>
                        <span>제타 채팅방에 접속해 주세요.</span>
                    </li>
                    <li className="flex items-center gap-[14px]">
                        <span className="flex h-[35px] w-[35px] shrink-0 items-center justify-center rounded-[9px] bg-[#292932]"><span className="[&_svg]:h-5 [&_svg]:w-5"><PipIcon /></span></span>
                        <span>미니 채팅 아이콘을 눌러 주세요.</span>
                    </li>
                    <li className="flex items-center gap-[14px]">
                        <span className="flex h-[35px] w-[35px] shrink-0 items-center justify-center rounded-[9px] bg-[#292932]">
                            <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5"><path d="M4 5a2 2 0 0 0-2 2v2h20V7a2 2 0 0 0-2-2H4Zm-2 6v6a2 2 0 0 0 2 2h7v-8H2Zm11 0v8h7a2 2 0 0 0 2-2v-6h-7Z" /></svg>
                        </span>
                        <span>다른 작업과 함께 대화를 즐겨 보세요.</span>
                    </li>
                </ol>
            </section>

            <a href="https://zeta-ai.io/ko" target="_blank" rel="noopener noreferrer" className="mt-[18px] flex h-10 items-center justify-center gap-2 rounded-full bg-white text-[14px] font-medium text-[#26262b] no-underline transition-colors hover:bg-[#e8e8ee] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7c67ff]">
                제타 바로가기 <span aria-hidden="true">↗</span>
            </a>
        </main>
    );
};

export { PopupPage };
