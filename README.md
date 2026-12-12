# Kodeveloper Slack Bot

`Kodeveloper` 슬랙 커뮤니티에서 신규 멤버 채널 입장 환영 인사를 담당하는 슬랙 봇입니다.
Node.js 26 LTS, TypeScript 6, `@slack/bolt` v5(Socket Mode) 기반으로 동작합니다.

---

## 주요 기능

각 기능은 독립적인 플러그인(`BotFeature`) 모듈로 구성되어 있습니다.

- **채널 입장 환영 인사 (`src/features/welcome/`)**
  - **동작 조건**: 지정된 채널(`WELCOME_CHANNEL_IDS`, 기본값: `#hello_자기소개` / `#bot_테스트`)에 신규 멤버가 참여했을 때 (`member_joined_channel`)
  - **응답 내용**: 신규 멤버를 멘션(`<@사용자ID>`)하며 자기소개 양식, 커뮤니티 가이드라인 링크, 소모임 채널 목록, 운영진(스태프) 명단을 안내합니다. (봇 자신이 채널에 초대될 때는 응답하지 않음)

---

## 기술 스택

| 분류        | 구성                                                                                                |
| :---------- | :-------------------------------------------------------------------------------------------------- |
| 런타임      | Node.js 26 LTS (`>=26.0.0`, ESM)                                                                    |
| 언어        | TypeScript 6 (`strict` 모드)                                                                        |
| 프레임워크  | `@slack/bolt` v5 (Socket Mode)                                                                      |
| 테스트      | Vitest 5                                                                                            |
| 코드 품질   | ESLint 10 (`typescript-eslint`, `eslint-plugin-jsdoc`), Prettier 3, markdownlint, commitlint, Husky |
| 컨테이너/CI | Docker (`node:26-alpine` 멀티 스테이지), Docker Compose, GitHub Actions                             |

---

## 프로젝트 구조

```text
.
├── .agents/skills/
│   └── auto-commit/SKILL.md    # 한국어 원자적 자동 커밋 에이전트 스킬
├── .github/workflows/
│   └── workflow.yml            # GitHub Actions CI 파이프라인
├── .husky/                     # Git 훅 (pre-commit, commit-msg, pre-push)
├── docs/
│   ├── assets/
│   │   └── bot-icon.png        # Slack App 등록용 정사각형 아이콘 (1024x1024)
│   └── setup.md                # Slack App·권한·환경 변수·환영 메시지 설정 가이드
├── AGENTS.md                   # AI 코딩 에이전트용 한국어 개발 가이드라인
├── Dockerfile                  # Node.js 26 LTS 기반 멀티 스테이지(dev / runner) 이미지 정의
├── docker-compose.yml          # 로컬 개발 및 검증용 Docker Compose 설정
├── manifest.json               # Slack App 생성용 App Manifest 파일
├── mise.toml                   # mise 런타임 버전 고정 (Node.js 26)
├── .env.example                # 환경 변수 설정 예시 파일
├── .markdownlint.json          # Markdown 문서 린트 규칙 설정
├── commitlint.config.mjs       # 한국어 Conventional Commits 검증 설정
├── eslint.config.mjs           # TypeScript 엄격 검사 및 JSDoc 규칙(ESLint Flat Config)
├── tsconfig.json               # 개발·타입 검사용 TypeScript 설정
├── tsconfig.build.json         # 프로덕션 빌드(`dist/`)용 TypeScript 설정
├── vitest.config.ts            # Vitest 테스트 설정
├── src/
│   ├── index.ts                # 애플리케이션 진입점 및 시그널(SIGINT/SIGTERM) 안전 종료 처리
│   ├── app.ts                  # Socket Mode 기반 Slack Bolt App 팩토리
│   ├── types/
│   │   └── feature.ts          # 기능 모듈(BotFeature) 공통 인터페이스
│   ├── config/
│   │   ├── env.ts              # 환경 변수 로드(`process.loadEnvFile`) 및 유효성 검증
│   │   └── welcomeMessage.ts   # 환영 인사 템플릿, 소모임 채널 목록, 스태프 명단 관리
│   └── features/
│       ├── index.ts            # 활성화된 Feature 플러그인 레지스트리 및 일괄 등록기
│       └── welcome/index.ts    # 채널 참여 환영 인사 기능
└── tests/                      # Vitest 단위 테스트 모음
    ├── config/
    └── features/
```

---

## 설정 가이드

Slack App 초기 생성, 권한(Scopes)·이벤트 구독 명세, 환경 변수(`.env`), 환영 인사 템플릿(채널·스태프 명단) 설정 방법은 [`docs/setup.md`](./docs/setup.md)에 정리되어 있습니다.

---

## 로컬 개발 및 실행 방법

실행 전 [설정 가이드](./docs/setup.md)를 참고하여 `.env` 파일을 준비합니다.

```bash
cp .env.example .env
```

### 1. Docker Compose로 실행하기 (권장)

호스트 머신에 Node.js를 별도로 설치하지 않아도 Docker Compose로 개발 서버 실행, 정적 분석, 단위 테스트를 모두 수행할 수 있습니다.

```bash
# 컨테이너 이미지 빌드 및 개발 모드 실행 (파일 수정 시 자동 재시작)
docker compose up --build

# 백그라운드 모드로 실행
docker compose up -d --build

# 실행 로그 확인
docker compose logs -f bot

# 컨테이너 종료
docker compose down
```

컨테이너 환경에서 코드 품질 검사 및 단위 테스트 일괄 실행:

```bash
docker compose run --rm --no-deps bot sh -c "npm run lint && npm run lint:md && npm run format:check && npm run typecheck && npm test"
```

프로덕션 배포용 경량 이미지(`runner` 스테이지) 빌드 및 실행:

```bash
docker build --target runner -t kodev-bot:prod .
docker run --rm --env-file .env kodev-bot:prod
```

---

### 2. 로컬 Node.js 환경에서 직접 실행하기

**Node.js 26 LTS 이상**이 필요합니다. [`mise`](https://mise.jdx.dev/) 사용 시 저장소 루트의 [`mise.toml`](./mise.toml)로 Node.js 버전이 자동 고정되며, `nvm` / `fnm` 사용 시에는 `.nvmrc` / `.node-version`이 인식됩니다.

> **주의**: `package-lock.json`은 CI와 동일한 Node.js 26(npm) 환경에서 갱신해야 합니다. 다른 버전의 npm으로 갱신하면 CI의 `npm ci`가 락파일 불일치로 실패할 수 있습니다.

```bash
# mise로 Node.js 26 설치 및 활성화 (최초 1회)
mise trust && mise install
```

```bash
# 의존성 패키지 설치
npm install

# 개발 모드 실행 (tsx watch)
npm run dev
```

| 명령어                 | 설명                                                            |
| :--------------------- | :-------------------------------------------------------------- |
| `npm run dev`          | 소스 변경 감지(watch) 모드로 로컬에서 봇을 실행합니다.          |
| `npm run build`        | TypeScript 코드를 `dist/` 디렉터리로 컴파일합니다.              |
| `npm start`            | 컴파일된 프로덕션 빌드(`dist/index.js`)를 실행합니다.           |
| `npm run lint`         | ESLint(TypeScript 엄격 규칙 및 JSDoc 문서화 규칙)를 검사합니다. |
| `npm run lint:fix`     | 자동 수정 가능한 ESLint 문제를 수정합니다.                      |
| `npm run lint:md`      | Markdown 문서(`README.md`, `docs/` 등) 린트 규칙을 검사합니다.  |
| `npm run lint:md:fix`  | 자동 수정 가능한 Markdown 린트 문제를 수정합니다.               |
| `npm run format`       | Prettier로 전체 파일 포맷을 정리합니다.                         |
| `npm run format:check` | Prettier 포맷 준수 여부를 검사합니다.                           |
| `npm run typecheck`    | TypeScript 컴파일러(`tsc --noEmit`)로 타입 오류를 검사합니다.   |
| `npm test`             | Vitest 단위 테스트를 1회 실행합니다.                            |
| `npm run test:watch`   | Vitest 워치 모드로 테스트를 실행합니다.                         |

---

## 새로운 기능(Feature) 확장 가이드

새로운 슬래시 커맨드나 이벤트 핸들러를 추가하려면 `BotFeature` 인터페이스를 구현한 뒤 레지스트리에 등록합니다.

1. `src/features/<기능이름>/index.ts` 파일을 생성하고 `BotFeature`를 구현합니다. (`src/` 하위 공개 심볼에는 한국어 JSDoc 주석이 필수입니다.)

   ```typescript
   import type { App } from '@slack/bolt';
   import type { BotFeature } from '../../types/feature.js';

   /**
    * 봇 멘션으로 ping을 보내면 pong으로 응답하는 기능 모듈입니다.
    */
   export const pingFeature: BotFeature = {
     name: 'ping',
     description: '봇 멘션으로 ping을 보내면 pong으로 응답합니다.',
     /**
      * Slack Bolt 앱에 `app_mention` 이벤트 리스너를 등록합니다.
      *
      * @param app - 리스너를 등록할 Slack Bolt App 인스턴스
      */
     register(app: App): void {
       app.event('app_mention', async ({ event, say }) => {
         if (event.text.includes('ping')) {
           await say('pong!');
         }
       });
     },
   };
   ```

2. [`src/features/index.ts`](./src/features/index.ts)의 `defaultFeatures` 배열에 모듈을 추가합니다. (새 이벤트나 권한이 필요한 경우 [`manifest.json`](./manifest.json)에도 함께 반영합니다.)

   ```typescript
   export const defaultFeatures: readonly BotFeature[] = [welcomeFeature, pingFeature];
   ```

---

## CI 파이프라인

[`workflow.yml`](./.github/workflows/workflow.yml)을 통해 `master` / `main` 브랜치 Push 및 Pull Request 발생 시 Node.js 26 LTS 환경에서 아래 검증이 자동 실행됩니다.

- `npm audit --audit-level=high` (의존성 보안 취약점 검사)
- `npm run lint` (ESLint 및 JSDoc 검사)
- `npm run lint:md` (Markdown 문서 린트 검사)
- `npm run format:check` (Prettier 포맷 검사)
- `npm run typecheck` (TypeScript 타입 검사)
- `npm test` (Vitest 단위 테스트)
- `npm run build` (프로덕션 빌드 검증)
