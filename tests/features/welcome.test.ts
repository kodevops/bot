import type { App } from '@slack/bolt';
import { describe, expect, it, vi } from 'vitest';
import { handleMemberJoinedChannel, welcomeFeature } from '../../src/features/welcome/index.js';

describe('채널 입장 환영 인사 기능 모듈 (welcomeFeature)', () => {
  const welcomeChannelIds = ['C18KD2QLT', 'C50HHUNKX'];

  it('지정된 환영 채널에 일반 사용자가 입장하면 환영 메시지를 게시한다', async () => {
    const postMessage = vi.fn().mockResolvedValue(undefined);

    const handled = await handleMemberJoinedChannel({
      userId: 'UNEWMEMBER',
      channelId: 'C18KD2QLT',
      botUserId: 'UBOTSELF',
      welcomeChannelIds,
      postMessage,
    });

    expect(handled).toBe(true);
    expect(postMessage).toHaveBeenCalledTimes(1);
    expect(postMessage).toHaveBeenCalledWith({
      channel: 'C18KD2QLT',
      text: expect.stringContaining('<@UNEWMEMBER>\n어서오세요. 반갑습니다!') as string,
    });
  });

  it('대상 외 채널에 사용자가 입장하면 메시지를 보내지 않는다', async () => {
    const postMessage = vi.fn().mockResolvedValue(undefined);

    const handled = await handleMemberJoinedChannel({
      userId: 'UNEWMEMBER',
      channelId: 'COTHER999',
      botUserId: 'UBOTSELF',
      welcomeChannelIds,
      postMessage,
    });

    expect(handled).toBe(false);
    expect(postMessage).not.toHaveBeenCalled();
  });

  it('봇 자신이 환영 채널에 초대되어 입장한 경우에는 스스로에게 인사하지 않는다', async () => {
    const postMessage = vi.fn().mockResolvedValue(undefined);

    const handled = await handleMemberJoinedChannel({
      userId: 'UBOTSELF',
      channelId: 'C18KD2QLT',
      botUserId: 'UBOTSELF',
      welcomeChannelIds,
      postMessage,
    });

    expect(handled).toBe(false);
    expect(postMessage).not.toHaveBeenCalled();
  });

  it('Bolt App에 member_joined_channel 이벤트 리스너를 정상 등록한다', () => {
    const eventSpy = vi.fn();
    const mockApp = {
      event: eventSpy,
    } as unknown as App;

    welcomeFeature.register(mockApp, {
      slackBotToken: 'xoxb-test',
      slackAppToken: 'xapp-test',
      welcomeChannelIds,
      logLevel: 'info' as never,
    });

    expect(eventSpy).toHaveBeenCalledWith('member_joined_channel', expect.any(Function));
  });
});
