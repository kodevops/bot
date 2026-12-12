import { describe, expect, it } from 'vitest';
import { DEFAULT_WELCOME_TEMPLATE, buildWelcomeMessage } from '../../src/config/welcomeMessage.js';

describe('환영 인사 메시지 빌더 (welcomeMessage)', () => {
  it('사용자 멘션, 가이드라인 링크, 채널 목록, 스태프 목록을 모두 포함한 메시지를 생성한다', () => {
    const message = buildWelcomeMessage('U12345ABC');

    expect(message.startsWith('<@U12345ABC>\n어서오세요. 반갑습니다!')).toBe(true);
    expect(message).toContain(DEFAULT_WELCOME_TEMPLATE.guidelineUrl);
    for (const item of DEFAULT_WELCOME_TEMPLATE.channels) {
      expect(message).toContain(`- ${item.label} ${item.channel}`);
    }
    for (const staff of DEFAULT_WELCOME_TEMPLATE.staffMembers) {
      expect(message).toContain(`- ${staff}`);
    }
  });

  it('여러 사용자가 연속으로 입장해도 이전 사용자의 멘션이 누적되지 않는다 (레거시 버그 회귀 방지)', () => {
    const firstMessage = buildWelcomeMessage('UFIRST001');
    const secondMessage = buildWelcomeMessage('USECOND02');

    expect(firstMessage).toContain('<@UFIRST001>');
    expect(secondMessage.startsWith('<@USECOND02>\n어서오세요.')).toBe(true);
    expect(secondMessage).not.toContain('UFIRST001');
  });

  it('커스텀 템플릿 설정을 주입하면 해당 데이터로 메시지를 구성한다', () => {
    const customMessage = buildWelcomeMessage('UTEST999', {
      guidelineUrl: 'https://example.com/guide',
      channels: [{ label: '스터디', channel: '#study' }],
      staffMembers: ['admin-user'],
    });

    expect(customMessage).toContain('https://example.com/guide');
    expect(customMessage).toContain('- 스터디 #study');
    expect(customMessage).toContain('- admin-user');
  });
});
