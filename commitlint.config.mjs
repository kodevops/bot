/**
 * 한국어 Conventional Commits 규칙을 검증하기 위한 commitlint 설정입니다.
 */
const Configuration = {
  // 기본 Conventional Commits 규칙 세트를 상속합니다.
  extends: ['@commitlint/config-conventional'],

  // 각 규칙의 적용 수준을 정의합니다.
  rules: {
    // 허용할 커밋 타입(Prefix) 목록을 제한합니다.
    'type-enum': [2, 'always', ['feat', 'fix', 'style', 'chore', 'docs', 'refactor', 'test', 'ci']],

    // 한국어 커밋 제목 작성을 위해 영문 대소문자 케이스 검사를 비활성화합니다.
    'subject-case': [0],
  },
};

export default Configuration;
