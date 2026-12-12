import type { App } from '@slack/bolt';
import type { AppConfig } from '../../config/env.js';
import { buildWelcomeMessage } from '../../config/welcomeMessage.js';
import type { BotFeature } from '../../types/feature.js';

/**
 * 특정 슬랙 채널에 메시지를 게시하는 함수 타입입니다.
 */
export type ChannelMessagePoster = (params: {
  readonly channel: string;
  readonly text: string;
}) => Promise<unknown>;

/**
 * 채널 참여(`member_joined_channel`) 이벤트 처리를 위한 입력 파라미터 인터페이스입니다.
 */
export interface HandleMemberJoinedParams {
  /** 채널에 새로 참여한 사용자의 슬랙 ID */
  readonly userId: string;
  /** 사용자가 참여한 슬랙 채널 ID */
  readonly channelId: string;
  /** 현재 실행 중인 봇 자신의 슬랙 사용자 ID (봇 본인 입장 시 무시하기 위해 사용) */
  readonly botUserId?: string | undefined;
  /** 환영 인사를 전송할 대상 채널 ID 목록 */
  readonly welcomeChannelIds: readonly string[];
  /** 채널에 메시지를 전송하는 콜백 함수 */
  readonly postMessage: ChannelMessagePoster;
}

/**
 * 사용자의 채널 참여 이벤트를 검사하여 지정된 환영 채널인 경우 안내 메시지를 전송합니다.
 * 봇 자신이 채널에 초대되어 발생한 이벤트이거나 대상 외 채널인 경우에는 아무 동작도 하지 않습니다.
 *
 * @param params - 입장 사용자·채널 정보 및 메시지 전송 함수를 포함하는 파라미터 객체
 * @returns 환영 메시지를 전송했으면 `true`, 조건 불일치로 건너뛰었으면 `false`를 담은 Promise
 */
export async function handleMemberJoinedChannel(
  params: HandleMemberJoinedParams,
): Promise<boolean> {
  const { userId, channelId, botUserId, welcomeChannelIds, postMessage } = params;

  if (!userId || userId === botUserId) {
    return false;
  }

  if (!welcomeChannelIds.includes(channelId)) {
    return false;
  }

  const text = buildWelcomeMessage(userId);
  await postMessage({
    channel: channelId,
    text,
  });

  return true;
}

/**
 * 지정된 채널(`#hello_자기소개` 등)에 신규 멤버가 참여했을 때 자기소개 양식과 커뮤니티 가이드를 안내하는 기능 모듈입니다.
 */
export const welcomeFeature: BotFeature = {
  name: 'welcome',
  description:
    '지정된 채널에 새 멤버가 입장하면 자기소개 양식 및 커뮤니티 안내 메시지를 발송합니다.',
  /**
   * Slack Bolt 앱에 채널 멤버 참여(`member_joined_channel`) 이벤트 리스너를 등록합니다.
   *
   * @param app - 리스너를 등록할 Slack Bolt App 인스턴스
   * @param config - 환영 채널 ID 목록을 포함한 환경 설정 객체
   */
  register(app: App, config: AppConfig): void {
    app.event('member_joined_channel', async ({ event, client, context, logger }) => {
      try {
        await handleMemberJoinedChannel({
          userId: event.user,
          channelId: event.channel,
          botUserId: context.botUserId,
          welcomeChannelIds: config.welcomeChannelIds,
          postMessage: async ({ channel, text }) => client.chat.postMessage({ channel, text }),
        });
      } catch (error) {
        logger.error('채널 입장 환영 메시지 발송 중 오류가 발생했습니다.', error);
      }
    });
  },
};
