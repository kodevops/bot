import { LogLevel, type App } from '@slack/bolt';
import { describe, expect, it, vi } from 'vitest';
import type { AppConfig } from '../../src/config/env.js';
import { registerFeatures } from '../../src/features/index.js';
import type { BotFeature } from '../../src/types/feature.js';

describe('Feature 플러그인 레지스트리 (registerFeatures)', () => {
  it('전달된 모든 Feature 모듈의 register 메서드를 호출하고 등록 로그를 남긴다', () => {
    const infoLogger = vi.fn();
    const mockApp = {
      logger: {
        info: infoLogger,
      },
    } as unknown as App;

    const config: AppConfig = {
      slackBotToken: 'xoxb-test',
      slackAppToken: 'xapp-test',
      welcomeChannelIds: ['C18KD2QLT'],
      logLevel: LogLevel.INFO,
    };

    const registerA = vi.fn();
    const registerB = vi.fn();
    const featureA: BotFeature = {
      name: 'sample-a',
      description: '샘플 기능 A',
      register: registerA,
    };
    const featureB: BotFeature = {
      name: 'sample-b',
      description: '샘플 기능 B',
      register: registerB,
    };

    registerFeatures(mockApp, config, [featureA, featureB]);

    expect(registerA).toHaveBeenCalledWith(mockApp, config);
    expect(registerB).toHaveBeenCalledWith(mockApp, config);
    expect(infoLogger).toHaveBeenCalledTimes(2);
  });
});
