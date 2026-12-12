import { defineConfig } from 'vitest/config';

/**
 * Vitest 단위 테스트 실행 환경 설정입니다.
 */
export default defineConfig({
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    clearMocks: true,
    restoreMocks: true,
  },
});
