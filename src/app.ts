import { App } from '@slack/bolt';
import type { AppConfig } from './config/env.js';
import { defaultFeatures, registerFeatures } from './features/index.js';
import type { BotFeature } from './types/feature.js';

/**
 * 환경 설정을 바탕으로 Socket Mode 기반의 Slack Bolt 애플리케이션 인스턴스를 생성하고 모든 기능을 등록합니다.
 *
 * @param config - 검증이 완료된 애플리케이션 설정 객체
 * @param features - 앱에 등록할 기능 플러그인 목록 (기본값: `defaultFeatures`)
 * @returns 기능 등록이 완료된 Slack Bolt App 인스턴스
 */
export function createApp(
  config: AppConfig,
  features: readonly BotFeature[] = defaultFeatures,
): App {
  const app = new App({
    token: config.slackBotToken,
    appToken: config.slackAppToken,
    socketMode: true,
    logLevel: config.logLevel,
  });

  registerFeatures(app, config, features);
  return app;
}
