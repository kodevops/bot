import type { App } from '@slack/bolt';
import type { AppConfig } from '../config/env.js';
import type { BotFeature } from '../types/feature.js';
import { welcomeFeature } from './welcome/index.js';

/**
 * 애플리케이션 시작 시 기본으로 활성화되는 모든 기능(Feature) 플러그인 목록입니다.
 * 새로운 기능을 추가할 때는 `BotFeature`를 구현한 뒤 이 배열에 추가합니다.
 */
export const defaultFeatures: readonly BotFeature[] = [welcomeFeature];

/**
 * 전달받은 기능 모듈 목록을 순회하며 Slack Bolt 애플리케이션에 일괄 등록합니다.
 *
 * @param app - 기능을 등록할 Slack Bolt App 인스턴스
 * @param config - 검증된 애플리케이션 환경 설정 객체
 * @param features - 등록할 기능 모듈 배열 (기본값: `defaultFeatures`)
 */
export function registerFeatures(
  app: App,
  config: AppConfig,
  features: readonly BotFeature[] = defaultFeatures,
): void {
  for (const feature of features) {
    feature.register(app, config);
    app.logger.info(`[Feature 등록 완료] ${feature.name}: ${feature.description}`);
  }
}
