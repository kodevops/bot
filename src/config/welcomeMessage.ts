/**
 * 커뮤니티 내 소모임 또는 주요 채널 안내 항목을 나타내는 인터페이스입니다.
 */
export interface CommunityChannel {
  /** 채널의 주제 또는 표시 이름 (예: 디아블로, 낚시) */
  readonly label: string;
  /** 슬랙 채널 표기 문자열 (예: #diablo) */
  readonly channel: string;
}

/**
 * 채널 입장 환영 인사 메시지를 구성하기 위한 템플릿 데이터 인터페이스입니다.
 * 운영진이나 소모임 채널 목록이 변경될 때 비즈니스 로직 수정 없이 데이터만 갱신할 수 있습니다.
 */
export interface WelcomeTemplateConfig {
  /** 커뮤니티 공식 가이드라인 문서 URL */
  readonly guidelineUrl: string;
  /** 소개할 커뮤니티 소모임 및 주요 채널 목록 */
  readonly channels: readonly CommunityChannel[];
  /** 문의 및 건의 사항을 안내받을 운영진(스태프) 목록 */
  readonly staffMembers: readonly string[];
}

/**
 * kodevops 커뮤니티의 기본 환영 메시지 구성 데이터입니다.
 * 스태프 명단이나 소모임 채널을 추가·수정할 때 이 상수를 편집합니다.
 */
export const DEFAULT_WELCOME_TEMPLATE: WelcomeTemplateConfig = {
  guidelineUrl: 'https://github.com/kodevops/guideline/blob/master/README.md',
  channels: [
    { label: '지름신', channel: '#지름신' },
    { label: 'AI', channel: '#ai_인공지능' },
    { label: '서비스개발', channel: '#launch_서비스개발' },
    { label: 'GeekNews', channel: '#tech_geeknews' },
    { label: '맛집', channel: '#gourmet_맛집' },
    { label: '생활팁', channel: '#lifehack_생활팁' },
    { label: '번개모임', channel: '#party_번개모임' },
    { label: '노동요', channel: '#bgm_노동요' },
    { label: '육아', channel: '#육아' },
    { label: '식생활', channel: '#식생활' },
    { label: '맛집', channel: '#gourmet_맛집' },
    { label: '질문답변', channel: '#qna_질문답변' },
    { label: '운동', channel: '#workout-운동' },
    { label: '부업', channel: '#부업' },
  ],
  staffMembers: ['@sangjun', '@daebum-lee', '@김범녕(kim bumnyeong)', '@Eunsu Jang'],
};

/**
 * 신규 입장한 사용자의 슬랙 ID와 템플릿 설정을 받아 완성된 환영 인사 메시지를 생성합니다.
 * 호출될 때마다 새로운 문자열을 반환하므로 여러 사용자가 연속 입장해도 메시지가 누적·오염되지 않습니다.
 *
 * @param userId - 채널에 새로 참여하여 멘션할 사용자의 슬랙 ID
 * @param template - 메시지에 반영할 가이드라인·채널·스태프 설정 객체
 * @returns 슬랙 멘션이 포함된 최종 환영 인사 메시지 문자열
 */
export function buildWelcomeMessage(
  userId: string,
  template: WelcomeTemplateConfig = DEFAULT_WELCOME_TEMPLATE,
): string {
  const channelLines = template.channels
    .map((item) => `- ${item.label} ${item.channel}`)
    .join('\n');
  const staffLines = template.staffMembers.map((staff) => `- ${staff}`).join('\n');

  return `<@${userId}>
어서오세요. 반갑습니다!

아래의 양식에 맞춰서
\`\`\`
예)
1. 거주지
2. 겐바(+옵션: 회사명)
3. 하시는 일(+옵션: 가벼운 농담)
4. 들어오시게 된 계기(소개, 페이스북, 구글 검색 등등..)
5. 하고 싶은 말
\`\`\`

*자기소개* 및 *프로필 변경* 해주시면 감사드려요 :slightly_smiling_face:
아래 링크는 저희 커뮤니티의 \`가이드라인\` 입니다.

참고해 주세요 ~~!
${template.guidelineUrl}

서로 정보교환, 상담, 교류를 통해서, 같이 성장했으면 좋겠습니다.
잘 부탁 드리겠습니다.:man-bowing:

--------------------------------------------------------

채널 리스트
\`\`\`
${channelLines}
\`\`\`



--------------------------------------------------------

기타 문의 사항 및 건의 사항이 있으시면 아래의 스태프에게 연락을 주세요.
\`\`\`
${staffLines}
\`\`\``;
}
