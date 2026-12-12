import { createApp } from './app.js';
import { loadConfig, loadDotEnvIfExists } from './config/env.js';

/**
 * 슬랙 봇 애플리케이션을 초기화하고 Socket Mode 연결을 시작합니다.
 * 종료 시그널(`SIGINT`, `SIGTERM`) 수신 시 안전하게 연결을 종료하는 핸들러를 함께 등록합니다.
 *
 * @returns 봇 시작 완료를 나타내는 Promise
 */
export async function startBot(): Promise<void> {
  loadDotEnvIfExists();
  const config = loadConfig();
  const app = createApp(config);

  const shutdown = async (signal: NodeJS.Signals): Promise<void> => {
    app.logger.info(`${signal} 시그널을 수신하여 슬랙 봇을 안전하게 종료합니다...`);
    await app.stop();
    process.exit(0);
  };

  process.once('SIGINT', () => {
    void shutdown('SIGINT');
  });
  process.once('SIGTERM', () => {
    void shutdown('SIGTERM');
  });

  await app.start();
  app.logger.info('⚡️ kodevops 슬랙 봇이 Socket Mode로 정상 실행되었습니다!');
}

void startBot().catch((error: unknown) => {
  console.error('슬랙 봇 시작 중 치명적인 오류가 발생했습니다:', error);
  process.exit(1);
});
