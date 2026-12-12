# Kodeveloper Slack Bot 에이전트 가이드라인 (`AGENTS.md`)

이 문서는 본 저장소(`kodev-bot`)에서 작업하는 모든 AI 코딩 에이전트가 준수해야 할 기본 원칙과 개발 규칙을 정의합니다.

## 1. 언어 원칙 (한국어 기준)

- 소스 코드 주석(JSDoc 포함), 마크다운 문서(`README.md`, `docs/**`, `.agents/**`), Git 커밋 메시지, GitHub 이슈 및 Pull Request 본문 등 **저장소에 기록되는 모든 텍스트는 한국어(한글)를 기준으로 작성**합니다.
- 코드 식별자, 패키지 이름, CLI 명령어 등 기술 고유명사는 원문 표기를 유지합니다.

## 2. 브랜치 및 커밋 규칙

- **`master` / `main` 직접 작업 금지**: 기본 브랜치(`master` / `main`)에 직접 커밋하거나 원격 저장소로 직접 Push하지 않습니다. 항상 작업 목적에 맞는 브랜치(예: `feat/...`, `fix/...`, `docs/...`, `chore/...`)를 생성하여 작업하고 Pull Request를 통해 병합합니다.
- **커밋 메시지 형식**: [`commitlint.config.mjs`](./commitlint.config.mjs)에 정의된 Conventional Commits 규칙을 따릅니다.
  - 형식: `<prefix>: <한국어 변경 요약>` (브랜치명에 이슈 번호가 있으면 끝에 `(#<ISSUE_ID>)` 부여)
  - 허용 Prefix: `feat`, `fix`, `style`, `chore`, `docs`, `refactor`, `test`, `ci`
- **자동 커밋 스킬**: 커밋 수행 시 [`.agents/skills/auto-commit/SKILL.md`](./.agents/skills/auto-commit/SKILL.md)의 원자적(Atomic) 분할 및 순차 실행 절차를 따릅니다.
- **의존성 동기화**: `package.json` 변경 시 반드시 `package-lock.json`을 함께 갱신하여 동일 커밋에 포함합니다.

## 3. 코딩 및 보안 규칙

- **JSDoc 필수 작성**: `src/` 디렉터리 하위 공개 함수, 인터페이스, 타입 별칭, 메서드에는 [`eslint.config.mjs`](./eslint.config.mjs) 규칙에 따라 한국어 설명과 `@param`, `@returns` 태그를 포함한 JSDoc을 작성합니다.
- **환경 변수 보호**: 실제 `.env` 및 `.env.*` 비밀 파일은 절대 읽거나 수정하거나 커밋하지 않습니다. 환경 변수 항목이 변경되면 [`.env.example`](./.env.example), [`src/config/env.ts`](./src/config/env.ts), [`docs/setup.md`](./docs/setup.md)를 함께 갱신합니다.
- **기능 확장 구조**: 새로운 슬랙 이벤트나 명령어 기능은 `BotFeature` 인터페이스([`src/types/feature.ts`](./src/types/feature.ts))를 구현하여 `src/features/` 하위에 모듈 단위로 추가하고 단위 테스트(`tests/`)를 작성합니다.

## 4. 품질 검증 명령어

작업 완료 전 및 Push 전에 아래 검증이 모두 통과하는지 확인합니다. (`.husky/pre-commit`, `.husky/commit-msg`, `.husky/pre-push` 훅 및 GitHub Actions CI에서도 동일하게 검증됩니다.)

```bash
npm run lint          # ESLint 및 한국어 JSDoc 규칙 검사
npm run lint:md       # Markdown 문서 린트 검사 (markdownlint)
npm run format:check  # Prettier 코드·문서 포맷 검사
npm run typecheck     # TypeScript 엄격 타입 검사 (tsc --noEmit)
npm test              # Vitest 단위 테스트 실행
npm run build         # 프로덕션 빌드 검증 (dist/)
```
