export function showMiniOverlay(pipWindow: Window): () => void {
    const host = document.createElement('div');
    const shadow = host.attachShadow({ mode: 'open' });
    const style = document.createElement('style');
    style.textContent = `
        dialog {
            box-sizing: border-box;
            width: min(486px, calc(100vw - 40px));
            max-width: none;
            max-height: calc(100dvh - 40px);
            padding: 34px 36px 22px;
            border: 2px solid #66616e;
            border-radius: 29px;
            background: #25242d;
            color: #f9f8fc;
            font-family: -apple-system, BlinkMacSystemFont, 'Apple SD Gothic Neo', sans-serif;
            text-align: center;
            overflow-y: auto;
        }
        dialog::backdrop { background: rgba(10, 10, 15, 0.86); }
        .icon { position: relative; box-sizing: border-box; width: 78px; height: 57px;
            margin: 0 auto 20px; border: 4px solid #c5b3e9; border-radius: 9px; }
        .icon::after { content: ''; position: absolute; right: -9px; bottom: -6px;
            width: 42px; height: 30px; border-radius: 5px; background: #9f8bc8; }
        h2 { margin: 0; font-size: clamp(24px, 4vw, 32px); line-height: 1.3;
            font-weight: 700; letter-spacing: -0.04em; }
        p { margin: 12px 0 30px; color: #bab9c5; font-size: clamp(16px, 2.5vw, 21px);
            line-height: 1.5; word-break: keep-all; }
        button, a { display: flex; box-sizing: border-box; align-items: center; justify-content: center;
            width: 100%; min-height: 56px; padding: 12px; border-radius: 13px;
            font: inherit; font-size: 20px; font-weight: 700; line-height: 1.3;
            text-decoration: none; cursor: pointer; }
        button { border: 0; background: #8974b7; color: #fff; }
        a { margin-top: 14px; border: 2px solid #666475; background: #373743; color: #fff; }
        button:focus-visible, a:focus-visible { outline: 3px solid #d8c9f4; outline-offset: 3px; }
        @media (max-width: 480px) { dialog { padding: 28px 22px 22px; } button, a { font-size: 17px; } }
    `;
    const dialog = document.createElement('dialog');
    dialog.setAttribute('aria-labelledby', 'zeta-mini-title');
    dialog.setAttribute('aria-describedby', 'zeta-mini-description');
    dialog.innerHTML = `
        <div class="icon" aria-hidden="true"></div>
        <h2 id="zeta-mini-title">미니 채팅 모드 이용 중</h2>
        <p id="zeta-mini-description">현재 대화는 미니 창에서 진행 중이에요.</p>
        <button type="button">미니 채팅 종료 및 돌아가기</button>
        <a href="https://zeta-ai.io/ko" target="_blank" rel="noopener noreferrer">다른 캐릭터 탐색하기</a>
    `;
    shadow.append(style, dialog);
    document.body.appendChild(host);

    const closePip = () => pipWindow.close();
    dialog.querySelector('button')!.addEventListener('click', closePip);
    dialog.addEventListener('cancel', (event) => {
        event.preventDefault();
        closePip();
    });

    try {
        dialog.showModal();
    } catch (error) {
        host.remove();
        throw error;
    }

    return () => {
        if (dialog.open) dialog.close();
        host.remove();
    };
}
