# Zeta Mini

제타 웹 채팅을 다른 작업과 함께 사용할 수 있도록 준비 중인 Chrome 확장 프로그램입니다. 현재 WXT, React, TypeScript, Tailwind CSS 기반의 PoC 단계로, 제타 채팅 화면을 Document Picture-in-Picture에서 표시하는 방식을 검증하고 있습니다. 실시간 동기화와 채팅 기능의 안정성은 아직 검증 중입니다.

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

확장 프로그램 UI는 React와 Tailwind CSS로 구성하고 제타 페이지 및 PiP 문서에 Shadow DOM으로 격리해 표시합니다. `components/common`은 공통 UI, `components/features`는 기능별 UI, `components/pages`는 화면을 담습니다. `features/mini-chat`은 화면 구성과 상태·위치 관리를 담당하고, `controllers/`는 PiP 페이지 이동을 제어합니다. `entrypoints/`는 Content Script 등 확장 프로그램 진입점입니다.

탭과 프레임 사이의 메시지 타입과 수신 데이터 검사는 `types/messages.ts`에서 관리합니다.
확인된 제타 DOM 선택자와 채팅 iframe·이동 버튼 관련 함수는 `zeta/`에서 관리합니다.

채팅방의 미니 채팅 버튼으로 PiP를 열 수 있습니다. PiP에서는 취소 가능한 제타 페이지 이동을 감지하면 미니 채팅 종료 여부를 확인합니다. 이동하기를 선택하면 PiP를 닫고 원래 탭에서 이동하며, 계속 대화하기를 선택하면 PiP를 유지합니다. 외부 주소와 브라우저가 취소할 수 없는 이동은 이 흐름에서 처리하지 않습니다. 실제 제타 화면에서의 동작은 검증 중입니다.

채팅방 제목은 목적지 주소가 없는 버튼이므로 PiP에서 클릭을 먼저 차단합니다. 이동하기를 선택하면 원본 채팅방에서 플롯 프로필 버튼을 실행합니다.

기본 채팅 헤더의 뒤로가기만 이동 전에 확인하며, 대화 캡처 등 내부 화면의 뒤로가기는 제타에서 처리합니다.
현재 채팅방과 그 책갈피 경로 사이의 이동은 미니 채팅을 유지합니다.

다른 제타 탭에서 미니 채팅을 사용 중이면 새 미니 채팅을 열기 전에 기존 창 종료 여부를 확인합니다.

원본 채팅방을 새로고침하면 PiP는 닫힙니다. 같은 탭에서 새로고침 전에 사용하던 미니 채팅이 있다면 5초 동안 다시 열기 버튼을 표시하고, 시간이 지나면 복원 정보를 지웁니다. 이 복원 동작은 브라우저에서 검증 중입니다.

기획과 PoC 기록은 [Notion 프로젝트 문서](https://app.notion.com/p/429c1529a8e18172bb43e3ba1c7e15b0?pvs=204)에서 관리합니다.
