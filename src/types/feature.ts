import type { App } from '@slack/bolt';
import type { AppConfig } from '../config/env.js';

/**
 * 슬랙 봇에 등록 가능한 단위 기능(Feature) 플러그인 인터페이스입니다.
 * 향후 새로운 슬래시 커맨드, 이벤트 리스너, 모달 등의 기능을 확장할 때 이 인터페이스를 구현합니다.
 */
export interface BotFeature {
  /** 기능의 고유 식별 이름 */
  readonly name: string;
  /** 기능의 역할과 동작에 대한 요약 설명 */
  readonly description: string;
  /**
   * Slack Bolt 애플리케이션 인스턴스에 이벤트 및 메시지 리스너를 등록합니다.
   *
   * @param app - 리스너를 등록할 Slack Bolt App 인스턴스
   * @param config - 검증이 완료된 애플리케이션 환경 설정 객체
   */
  register(app: App, config: AppConfig): void;
}
