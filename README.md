# Zeta Mini

제타 웹 채팅을 다른 작업과 함께 사용할 수 있도록 준비 중인 Chrome 확장 프로그램입니다. 현재 WXT, React, TypeScript 기반의 초기 설정 단계이며 제타 연동과 Document Picture-in-Picture 기능은 아직 구현되지 않았습니다.

## 개발

Node.js와 npm이 필요합니다.

```sh
npm install
npm run dev
```

타입 검사와 Chrome 확장 프로그램 빌드:

```sh
npm run compile
npm run build
```

빌드 결과는 `.output/chrome-mv3`에 생성됩니다. Chrome의 `chrome://extensions`에서 개발자 모드를 켜고 **압축해제된 확장 프로그램을 로드합니다**를 선택하여 해당 폴더를 불러올 수 있습니다.

기획과 PoC 기록은 [Notion 프로젝트 문서](https://app.notion.com/p/429c1529a8e18172bb43e3ba1c7e15b0?pvs=204)에서 관리합니다.
