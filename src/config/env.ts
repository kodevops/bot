import { existsSync } from 'node:fs';
import { LogLevel } from '@slack/bolt';

/**
 * 환경 변수가 별도로 지정되지 않았을 때 사용하는 기본 환영 인사 대상 채널 ID 목록입니다.
 * - C18KD2QLT: #hello_자기소개
 * - C50HHUNKX: #bot_테스트
 */
export const DEFAULT_WELCOME_CHANNEL_IDS = ['C18KD2QLT', 'C50HHUNKX'] as const;

/**
 * 검증이 완료된 슬랙 봇 애플리케이션의 환경 설정 인터페이스입니다.
 */
export interface AppConfig {
  /** Slack Bot User OAuth Token (xoxb- 접두사 필수) */
  readonly slackBotToken: string;
  /** Socket Mode 연결을 위한 Slack App-Level Token (xapp- 접두사 필수) */
  readonly slackAppToken: string;
  /** 신규 멤버 입장 시 환영 메시지를 발송할 대상 채널 ID 목록 */
  readonly welcomeChannelIds: readonly string[];
  /** Slack Bolt 애플리케이션 로그 레벨 */
  readonly logLevel: LogLevel;
}

/**
 * 문자열로 전달된 로그 레벨 환경 변수를 Slack Bolt의 LogLevel 열거형으로 변환합니다.
 *
 * @param rawLevel - 환경 변수에서 읽어온 로그 레벨 문자열
 * @returns 변환된 Slack Bolt LogLevel 값
 */
export function parseLogLevel(rawLevel?: string): LogLevel {
  const normalized = rawLevel?.trim().toLowerCase();
  if (!normalized) {
    return LogLevel.INFO;
  }

  switch (normalized) {
    case 'debug':
      return LogLevel.DEBUG;
    case 'info':
      return LogLevel.INFO;
    case 'warn':
      return LogLevel.WARN;
    case 'error':
      return LogLevel.ERROR;
    default:
      throw new Error(
        `유효하지 않은 LOG_LEVEL 값입니다: "${rawLevel ?? ''}". (허용값: debug, info, warn, error)`,
      );
  }
}

/**
 * 쉼표(,)로 구분된 채널 ID 문자열을 파싱하여 공백이 제거된 채널 ID 배열로 반환합니다.
 * 값이 비어 있거나 지정되지 않은 경우 기본 환영 채널 ID 목록을 반환합니다.
 *
 * @param rawIds - 쉼표로 구분된 채널 ID 환경 변수 문자열
 * @returns 대상 슬랙 채널 ID 배열
 */
export function parseChannelIds(rawIds?: string): readonly string[] {
  if (!rawIds?.trim()) {
    return [...DEFAULT_WELCOME_CHANNEL_IDS];
  }

  const parsed = rawIds
    .split(',')
    .map((id) => id.trim())
    .filter((id) => id.length > 0);

  return parsed.length > 0 ? parsed : [...DEFAULT_WELCOME_CHANNEL_IDS];
}

/**
 * 로컬 실행 환경에서 `.env` 파일이 존재할 경우 Node.js 내장 로더로 환경 변수를 불러옵니다.
 *
 * @param envFilePath - 불러올 환경 변수 파일 경로 (기본값: `.env`)
 */
export function loadDotEnvIfExists(envFilePath = '.env'): void {
  if (existsSync(envFilePath)) {
    process.loadEnvFile(envFilePath);
  }
}

/**
 * 프로세스 환경 변수를 검증하고 타입 안전성이 보장된 애플리케이션 설정 객체를 생성합니다.
 * 필수 토큰이 누락되었거나 형식이 올바르지 않으면 즉시 예외를 발생시킵니다.
 *
 * @param env - 검증 대상 환경 변수 객체 (기본값: `process.env`)
 * @returns 검증이 완료된 불변 AppConfig 설정 객체
 */
export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  const slackBotToken = env.SLACK_BOT_TOKEN?.trim();
  if (!slackBotToken) {
    throw new Error('필수 환경 변수 SLACK_BOT_TOKEN이 설정되지 않았습니다.');
  }
  if (!slackBotToken.startsWith('xoxb-')) {
    throw new Error('SLACK_BOT_TOKEN은 "xoxb-"로 시작하는 Bot User OAuth Token이어야 합니다.');
  }

  const slackAppToken = env.SLACK_APP_TOKEN?.trim();
  if (!slackAppToken) {
    throw new Error('필수 환경 변수 SLACK_APP_TOKEN이 설정되지 않았습니다.');
  }
  if (!slackAppToken.startsWith('xapp-')) {
    throw new Error('SLACK_APP_TOKEN은 "xapp-"로 시작하는 App-Level Token이어야 합니다.');
  }

  const welcomeChannelIds = parseChannelIds(env.WELCOME_CHANNEL_IDS);
  const logLevel = parseLogLevel(env.LOG_LEVEL);

  return Object.freeze({
    slackBotToken,
    slackAppToken,
    welcomeChannelIds,
    logLevel,
  });
}
