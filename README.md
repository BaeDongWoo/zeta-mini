<img src="public/icon/128.png" alt="Zeta Mini 아이콘" width="80" align="left"/>
# Zeta Mini

**작은 창, 끊김 없는 대화.**

Zeta Mini는 다른 작업을 하면서도 좋아하는 캐릭터와 대화를 이어갈 수 있도록 돕는 Chrome 확장 프로그램입니다.

Document Picture-in-Picture API를 활용해 제타의 채팅 화면을 독립적인 미니 창으로 제공합니다. 기존 제타 화면을 활용하기 때문에 브라우저 탭이나 다른 애플리케이션을 사용하면서도 익숙한 채팅 UI에서 대화할 수 있습니다.

![WXT](https://img.shields.io/badge/WXT-2b2b2b?style=flat-square)
![React](https://img.shields.io/badge/React-2b2b2b?style=flat-square)
![TypeScript](https://img.shields.io/badge/TypeScript-2b2b2b?style=flat-square)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-2b2b2b?style=flat-square)
![Manifest V3](https://img.shields.io/badge/Manifest_V3-2b2b2b?style=flat-square)

---

## 미리보기

<img width="1701" height="945" alt="image" src="https://github.com/user-attachments/assets/d3d602f5-7846-45a5-a5bf-9c737947732a" />

## 설치 및 실행

### Chrome 확장 프로그램 설치
[![ZIP 파일 다운로드](https://img.shields.io/badge/ZIP_파일_다운로드-6928EC?style=for-the-badge)](https://github.com/BaeDongWoo/zeta-mini/releases/download/v1.0.0/zeta-mini-0.0.0-chrome.zip)

설치용 ZIP 파일을 준비한 경우 다음 순서로 설치할 수 있습니다.

1. ZIP 파일을 다운로드하고 압축을 해제합니다.
2. Chrome 주소창에 `chrome://extensions`를 입력합니다.
3. 오른쪽 상단의 **개발자 모드**를 활성화합니다.
4. **압축해제된 확장 프로그램을 로드합니다** 버튼을 클릭합니다.
5. 압축을 해제한 폴더에서 `manifest.json`이 포함된 폴더를 선택합니다.
6. [제타](https://zeta-ai.io/ko)에 로그인하고 채팅방에 진입합니다.
7. 채팅방의 미니 채팅 아이콘을 클릭합니다.

<!-- 설치 과정 및 미니 채팅 아이콘 위치 이미지 삽입 -->

### 로컬 개발 환경

**필요한 환경:** Node.js, npm, Google Chrome

저장소를 복제하고 의존성을 설치합니다.

```bash
git clone https://github.com/BaeDongWoo/zeta-mini.git
cd zeta-mini
npm ci
```

개발 환경을 실행합니다.

```bash
npm run dev
```

개발용 Chrome이 실행되면 제타에 로그인하고 채팅방에서 미니 채팅 기능을 사용할 수 있습니다.

## 기술 스택

| 기술               | 활용 목적                                |
| ------------------ | ---------------------------------------- |
| WXT                | 브라우저 확장 프로그램 개발 환경 및 빌드 |
| React              | 확장 프로그램 UI 및 컴포넌트 구현        |
| TypeScript         | 타입 기반 기능 구현                      |
| Tailwind CSS       | UI 스타일링                              |
| Vite               | 개발 환경 및 번들링                      |
| Chrome Manifest V3 | Chrome 확장 프로그램 실행 환경           |

## 주요 구현 방식

### - 독립적인 미니 채팅창

Document Picture-in-Picture API로 제타 채팅 화면을 별도의 미니 창에 표시합니다. 채팅 UI를 직접 다시 구현하는 대신 제타 페이지를 iframe으로 불러와 기존 화면과 기능을 활용합니다.

### - 제타 화면과 확장 프로그램 연동

Content Script를 통해 제타 페이지에 미니 채팅 실행 버튼과 원본 화면 오버레이를 표시하고, 제타 화면과 확장 프로그램 간 동작을 연결합니다. 제타에 종속적인 DOM 접근 로직은 `zeta/`에서 관리합니다.

### - 미니 채팅 중 페이지 이동 처리

Navigation API로 미니 채팅 내부의 이동을 감지하고, 취소 가능한 이동에 대해 미니 채팅 종료 여부를 확인합니다. 채팅 헤더의 뒤로가기와 제목 클릭, 책갈피 등 일부 동작은 제타 화면의 실제 동작에 맞춰 별도로 처리합니다.

대화방 나가기 후 채팅 목록 이동이 감지되면 PiP를 종료하고 원본 탭을 이동합니다. 새 대화 시작 후 새 채팅방 이동이 감지되면 PiP를 종료하고 원본 탭을 새로고침합니다.

### - 미니 채팅 상태 관리

미니 채팅을 사용하는 동안 원본 화면에 오버레이를 표시해 동시 조작을 제한합니다. 다른 제타 탭에서 미니 채팅을 열려고 하면 기존 창을 종료할지 확인합니다.

원본 탭을 새로고침하면 PiP가 종료됩니다. 같은 탭에서 새로고침 전에 사용하던 미니 채팅이 있다면 5초 동안 다시 열기 안내를 표시합니다.

### - React 컴포넌트 구성

확장 프로그램 UI를 React와 Tailwind CSS로 작성하고, 제타 페이지 및 PiP 문서에 표시하는 UI는 Shadow DOM으로 스타일을 격리합니다. UI와 상태 관리는 `components/`, `features/`에서, PiP 페이지 이동 제어는 `controllers/`에서 담당합니다.

## zip파일 생성

ZIP 파일은 다음 명령으로 생성할 수 있습니다.

```bash
npm run zip
```

생성된 ZIP 파일은 압축 해제 후 Chrome의 개발자 모드에서 설치할 수 있습니다.

---
