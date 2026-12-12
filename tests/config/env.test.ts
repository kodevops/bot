import { LogLevel } from '@slack/bolt';
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_WELCOME_CHANNEL_IDS,
  loadConfig,
  parseChannelIds,
  parseLogLevel,
} from '../../src/config/env.js';

describe('환경 변수 설정 로더 (env)', () => {
  it('필수 토큰만 주어졌을 때 기본 채널 목록과 기본 로그 레벨(INFO)을 반환한다', () => {
    const config = loadConfig({
      SLACK_BOT_TOKEN: 'xoxb-valid-bot-token',
      SLACK_APP_TOKEN: 'xapp-valid-app-token',
    });

    expect(config.slackBotToken).toBe('xoxb-valid-bot-token');
    expect(config.slackAppToken).toBe('xapp-valid-app-token');
    expect(config.welcomeChannelIds).toEqual(DEFAULT_WELCOME_CHANNEL_IDS);
    expect(config.logLevel).toBe(LogLevel.INFO);
  });

  it('쉼표로 구분된 WELCOME_CHANNEL_IDS와 대소문자 혼합 LOG_LEVEL을 올바르게 파싱한다', () => {
    const config = loadConfig({
      SLACK_BOT_TOKEN: 'xoxb-token',
      SLACK_APP_TOKEN: 'xapp-token',
      WELCOME_CHANNEL_IDS: ' C11111111 , C22222222 , ',
      LOG_LEVEL: 'DEBUG',
    });

    expect(config.welcomeChannelIds).toEqual(['C11111111', 'C22222222']);
    expect(config.logLevel).toBe(LogLevel.DEBUG);
  });

  it('SLACK_BOT_TOKEN이 누락되었거나 xoxb-로 시작하지 않으면 예외를 발생시킨다', () => {
    expect(() =>
      loadConfig({
        SLACK_APP_TOKEN: 'xapp-token',
      }),
    ).toThrow(/SLACK_BOT_TOKEN/);

    expect(() =>
      loadConfig({
        SLACK_BOT_TOKEN: 'invalid-token',
        SLACK_APP_TOKEN: 'xapp-token',
      }),
    ).toThrow(/xoxb-/);
  });

  it('SLACK_APP_TOKEN이 누락되었거나 xapp-로 시작하지 않으면 예외를 발생시킨다', () => {
    expect(() =>
      loadConfig({
        SLACK_BOT_TOKEN: 'xoxb-token',
      }),
    ).toThrow(/SLACK_APP_TOKEN/);

    expect(() =>
      loadConfig({
        SLACK_BOT_TOKEN: 'xoxb-token',
        SLACK_APP_TOKEN: 'invalid-app-token',
      }),
    ).toThrow(/xapp-/);
  });

  it('유효하지 않은 LOG_LEVEL이 전달되면 예외를 발생시킨다', () => {
    expect(() => parseLogLevel('verbose')).toThrow(/LOG_LEVEL/);
  });

  it('WELCOME_CHANNEL_IDS가 공백이나 구분자만 있을 경우 기본 채널 목록으로 대체한다', () => {
    expect(parseChannelIds(' ,  , ')).toEqual(DEFAULT_WELCOME_CHANNEL_IDS);
  });
});
