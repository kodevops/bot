# 설정 가이드

`Kodeveloper Slack Bot` 실행을 위한 Slack App 생성, 권한 명세, 환경 변수(`.env`), 환영 인사 템플릿 설정 방법을 안내합니다.

---

## 목차

1. [Slack App 초기 설정 방법](#1-slack-app-초기-설정-방법)
2. [필요 권한(Scopes) 및 구독 이벤트](#2-필요-권한scopes-및-구독-이벤트)
3. [환경 변수(`.env`) 설정](#3-환경-변수env-설정)
4. [환영 인사 문구·채널·스태프 설정](#4-환영-인사-문구채널스태프-설정)

---

## 1. Slack App 초기 설정 방법

저장소 루트의 [`manifest.json`](../manifest.json)을 사용하면 권한과 이벤트 구독이 사전 구성된 Slack App을 바로 생성할 수 있습니다.

### 1단계: `manifest.json`으로 Slack App 생성

1. [Slack API 관리 페이지](https://api.slack.com/apps)에 접속하여 **Create New App**을 클릭합니다.
2. **From a manifest**를 선택하고, 봇을 설치할 슬랙 워크스페이스를 선택한 뒤 **Next**를 누릅니다.
3. **JSON** 탭을 선택하고 기존 내용을 지운 뒤 [`manifest.json`](../manifest.json) 파일 내용을 그대로 붙여넣습니다.
4. **Next** → **Create**를 클릭하여 앱 생성을 완료합니다.

### 2단계: Socket Mode용 App-Level Token (`xapp-...`) 발급 및 아이콘 등록

`manifest.json`으로 Socket Mode는 활성화되지만, 연결용 토큰과 앱 아이콘은 **Settings > Basic Information** 화면에서 직접 설정해야 합니다.

1. 좌측 메뉴에서 **Settings > Basic Information**으로 이동합니다.
2. **App-Level Tokens** 섹션에서 **Generate Token and Scopes** 버튼을 클릭합니다.
3. Token Name(예: `socket-mode-token`)을 입력하고 **Add Scope**에서 **`connections:write`** 권한을 추가한 뒤 **Generate**를 클릭합니다.
4. 발급된 `xapp-...` 토큰을 복사합니다. (`.env`의 `SLACK_APP_TOKEN`에 설정)
5. 같은 페이지 하단의 **Display Information > App Icon & Preview**에서 [`docs/assets/bot-icon.png`](./assets/bot-icon.png)(`1024×1024px`) 파일을 업로드하고 **Save Changes**를 클릭합니다.

### 3단계: 워크스페이스 설치 및 Bot User OAuth Token (`xoxb-...`) 발급

1. 좌측 메뉴에서 **Settings > Install App** (또는 **Features > OAuth & Permissions**)으로 이동합니다.
2. **Install to Workspace** 버튼을 클릭하고 권한 요청 화면에서 **Allow**를 클릭합니다.
3. 발급된 `xoxb-...` 형태의 **Bot User OAuth Token**을 복사합니다. (`.env`의 `SLACK_BOT_TOKEN`에 설정)

### 4단계: 대상 슬랙 채널에 봇 초대하기 (필수)

봇이 참여하지 않은 채널에서는 입장 이벤트를 수신하거나 메시지를 보낼 수 없습니다.
환영 인사를 보낼 채널(예: `#hello_자기소개`, `#bot_테스트`)의 메시지 입력창에서 아래 명령어로 봇을 초대합니다.

```text
/invite @kodev-bot
```

> **참고**: 채널 이름을 클릭해 상세 정보 모달을 열면 하단에서 `C...`로 시작하는 **채널 ID**를 확인할 수 있습니다.

---

## 2. 필요 권한(Scopes) 및 구독 이벤트

최소 권한 원칙(Principle of Least Privilege)에 따라 **채널 입장 감지**와 **환영 메시지 발송**에 필요한 최소 권한만 사용합니다.

### App-Level Token 권한

| 권한 (Scope)        | 용도                                                                                              |
| :------------------ | :------------------------------------------------------------------------------------------------ |
| `connections:write` | 공인 HTTP 엔드포인트 노출 없이 아웃바운드 WebSocket 연결(Socket Mode)로 슬랙 이벤트를 수신합니다. |

### Bot Token 권한 (`oauth_config.scopes.bot`)

| 권한 (Scope)    | 용도                                                                            |
| :-------------- | :------------------------------------------------------------------------------ |
| `channels:read` | 공개 채널(예: `#hello_자기소개`)의 `member_joined_channel` 이벤트를 수신합니다. |
| `chat:write`    | 신규 참여자에게 환영 인사 메시지를 전송(`chat.postMessage`)합니다.              |

> **참고**: 비공개(프라이빗) 채널에서도 입장 이벤트를 감지해야 하는 경우에만 `groups:read` 권한을 추가합니다.

### 구독 이벤트 (`settings.event_subscriptions.bot_events`)

| 이벤트 이름             | 역할                                           |
| :---------------------- | :--------------------------------------------- |
| `member_joined_channel` | 채널에 신규 멤버가 참여하는 시점을 감지합니다. |

---

## 3. 환경 변수(`.env`) 설정

루트 디렉터리의 [`.env.example`](../.env.example)을 복사하여 `.env` 파일을 생성하고 발급받은 토큰을 입력합니다.
애플리케이션 시작 시 루트에 `.env` 파일이 존재하면 Node.js 내장 `process.loadEnvFile`([`src/config/env.ts`](../src/config/env.ts))을 통해 자동으로 로드 및 검증됩니다.

```bash
cp .env.example .env
```

| 환경 변수             | 필수 여부 | 기본값                | 설명                                              |
| :-------------------- | :-------: | :-------------------- | :------------------------------------------------ |
| `SLACK_BOT_TOKEN`     |   필수    | -                     | `xoxb-`로 시작하는 Bot User OAuth Token           |
| `SLACK_APP_TOKEN`     |   필수    | -                     | `xapp-`로 시작하는 Socket Mode용 App-Level Token  |
| `WELCOME_CHANNEL_IDS` |   선택    | `C18KD2QLT,C50HHUNKX` | 환영 인사를 보낼 슬랙 채널 ID 목록 (쉼표로 구분)  |
| `LOG_LEVEL`           |   선택    | `info`                | 로그 출력 레벨 (`debug`, `info`, `warn`, `error`) |

---

## 4. 환영 인사 문구·채널·스태프 설정

가이드라인 링크, 소모임 채널 목록, 운영진(스태프) 명단을 변경할 때는 비즈니스 로직 수정 없이 [`src/config/welcomeMessage.ts`](../src/config/welcomeMessage.ts)의 `DEFAULT_WELCOME_TEMPLATE` 상수만 편집합니다.

```typescript
export const DEFAULT_WELCOME_TEMPLATE: WelcomeTemplateConfig = {
  guidelineUrl: 'https://github.com/kodevops/guideline/blob/master/README.md',
  channels: [
    { label: '지름신', channel: '#지름신' },
    { label: '서비스개발', channel: '#launch_서비스개발' },
    // 소모임·주요 채널 추가 및 수정
  ],
  staffMembers: [
    '@sangjun',
    '@daebum-lee',
    // 운영진(스태프) 명단 추가 및 수정
  ],
};
```
