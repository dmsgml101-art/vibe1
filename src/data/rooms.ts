import heroLabImg from '../assets/images/hero_research_lab_1798007476058.jpg';
import roomBinaryImg from '../assets/images/room_binary_vault_1798007477423.jpg';
import roomAsciiImg from '../assets/images/room_ascii_terminal_1798007476268.jpg';
import roomPixelImg from '../assets/images/room_pixel_studio_1798007477847.jpg';
import roomCompressionImg from '../assets/images/room_compression_archive_1798007477083.jpg';
import roomCipherImg from '../assets/images/room_cipher_chamber_1798007479279.jpg';
import type { RoomDefinition, RoomId } from '../types/game';

export const HERO_LAB_IMAGE = heroLabImg;
export const TEACHER_PASSCODE = '2025';
export const MAX_HINTS = 3;

export const ROOMS: RoomDefinition[] = [
  {
    id: 1,
    code: '01',
    title: '제1연구실 · 진법 변환실',
    shortTitle: '진법 변환',
    topic: '이진수 · 십진수 · 16진수 표현',
    standardCode: '[10정02-01]',
    standardText: '다양한 유형의 디지털 데이터를 이진수·십진수·16진수로 변환하고 표현 원리를 이해한다.',
    image: roomBinaryImg,
    imageAlt: '중앙 정보연구소 진법 변환실의 8비트 스위치 제어 패널',
    storyBrief:
      '연구소 중앙 전원이 차단되면서 첫 번째 격벽이 봉쇄되었습니다. 전력 제어 로그에 남은 3개 채널의 2진수·16진수 기록을 10진수로 변환해 비상 해제 코드를 입력하세요.',
    missionSummary: '채널 A, B, C의 디지털 기록을 모두 10진수로 변환해 입력하면 1구역 격벽이 열립니다.',
    hint: '8비트 자리값은 왼쪽부터 128, 64, 32, 16, 8, 4, 2, 1입니다. 채널 A(00101010)와 채널 B(01000001)는 1인 스위치를 켜서 합계를 읽어보세요. 채널 C의 16진수 1F에서 F는 15이므로 (1 × 16) + 15로 계산합니다.',
    conceptTitle: '디지털 수 표현과 자리값의 원리',
    conceptSummary:
      '컴퓨터는 전기 신호의 켜짐(1)과 꺼짐(0)으로 모든 수를 표현합니다. 8비트는 2의 거듭제곱(128~1)의 합으로 0부터 255까지 나타낼 수 있으며, 4비트씩 묶으면 16진수 한 자리(0~F)로 간결하게 표기됩니다.',
    teacherAnswer: '채널 A: 42 / 채널 B: 65 / 채널 C: 31',
    teacherExplanation: [
      '채널 A (00101010₂): 32 + 8 + 2 = 42',
      '채널 B (01000001₂): 64 + 1 = 65',
      '채널 C (1F₁₆): (1 × 16) + 15 = 31 (이진수로는 00011111₂)',
      '지도 팁: 학생들이 8비트 스위치를 직접 조작해 2진수↔10진수↔16진수 변환 관계를 눈으로 확인하도록 안내하세요.',
    ],
  },
  {
    id: 2,
    code: '02',
    title: '제2연구실 · 문자 부호화실',
    shortTitle: '문자 부호화',
    topic: '아스키코드(ASCII) · 유니코드(UTF-8)',
    standardCode: '[10정02-01]',
    standardText: '문자가 숫자 코드로 부호화되는 원리와 아스키코드·유니코드의 저장 크기 차이를 이해한다.',
    image: roomAsciiImg,
    imageAlt: '중앙 정보연구소 문자 부호화실의 통신 단말기 작업대',
    storyBrief:
      '통신 단말기에 4바이트 이진 패킷과 한글이 포함된 파일명이 남아 있습니다. 이진 패킷을 아스키(ASCII) 문자로 해독하고, 파일명의 UTF-8 저장 용량을 계산해 단말기 잠금을 푸세요.',
    missionSummary: '4바이트 이진 패킷에서 얻은 영문 4글자 키워드와 문자열 "정보A"의 UTF-8 바이트 크기를 입력하세요.',
    hint: '아스키코드에서 A는 65(01000001₂)입니다. 01000100₂는 64+4=68이므로 D가 되고, 01010100₂는 64+16+4=84이므로 T입니다. UTF-8에서 한글 1글자는 3바이트, 영문 1글자는 1바이트를 차지합니다.',
    conceptTitle: '문자 인코딩: ASCII와 UTF-8 유니코드',
    conceptSummary:
      '영문 알파벳과 숫자는 7비트(1바이트) 체계인 아스키코드로 표현할 수 있지만, 한글을 비롯한 전 세계 문자를 모두 담기 위해 유니코드가 도입되었습니다. UTF-8에서는 영문 1바이트, 한글 3바이트로 가변 저장됩니다.',
    teacherAnswer: '키워드: DATA / UTF-8 크기: 7 바이트',
    teacherExplanation: [
      '패킷 1 (01000100₂ = 68) → D',
      '패킷 2 (01000001₂ = 65) → A',
      '패킷 3 (01010100₂ = 84) → T',
      '패킷 4 (01000001₂ = 65) → A → 키워드: DATA',
      '문자열 "정보A"의 UTF-8 크기: 정(3) + 보(3) + A(1) = 7바이트',
    ],
  },
  {
    id: 3,
    code: '03',
    title: '제3연구실 · 이미지 복원실',
    shortTitle: '이미지·RGB',
    topic: '비트맵 · 픽셀 · RGB 색상 모델',
    standardCode: '[10정02-01]',
    standardText: '이미지가 픽셀 단위의 이진 데이터와 RGB 색상 조합으로 디지털화되는 과정을 이해한다.',
    image: roomPixelImg,
    imageAlt: '중앙 정보연구소 이미지 복원실의 광학 픽셀 격자와 RGB 프리즘',
    storyBrief:
      '광학 인증 패널의 5×5 흑백 비트맵 표식과 RGB 경보등 설정이 초기화되었습니다. 행별 이진 코드대로 픽셀을 켜서 숨겨진 숫자를 찾고, 지정된 RGB 빛 혼합의 16진수 코드를 입력해 인증을 완료하세요.',
    missionSummary: '5×5 비트맵 격자에서 복원된 한 자리 숫자와 RGB(255, 255, 0)의 16진수 색상 코드를 입력하세요.',
    hint: '격자에서 1은 밝게 켠 픽셀, 0은 끈 픽셀입니다. 다섯 줄의 코드를 그대로 클릭하면 숫자 하나가 나타납니다. RGB 각 채널의 255는 16진수로 FF, 0은 00이므로 R=255, G=255, B=0을 이어 쓰면 됩니다.',
    conceptTitle: '픽셀 해상도와 빛의 삼원색(RGB) 가산 혼합',
    conceptSummary:
      '비트맵 이미지는 이미지를 작은 점(픽셀) 격자로 나누어 각 칸의 밝기나 색상을 숫자로 기록합니다. 컬러 디스플레이는 빨강(R)·초록(G)·파랑(B)을 각각 0~255(1바이트, 16진수 00~FF)로 조합해 총 24비트 트루컬러를 구현합니다.',
    teacherAnswer: '복원 숫자: 3 / 색상 코드: #FFFF00 (노랑)',
    teacherExplanation: [
      '5×5 비트맵 행 코드(11111 / 00001 / 11111 / 00001 / 11111)를 켜면 숫자 3 모양이 완성됩니다.',
      '빛의 가산 혼합에서 빨강(255) + 초록(255) + 파랑(0)은 노란색(Yellow)이 됩니다.',
      '10진수 255 = FF₁₆, 0 = 00₁₆이므로 16진수 색상 코드는 #FFFF00입니다.',
    ],
  },
  {
    id: 4,
    code: '04',
    title: '제4연구실 · 데이터 압축실',
    shortTitle: '데이터 압축',
    topic: '무손실 압축 · 런길이 부호화(RLE)',
    standardCode: '[10정02-02]',
    standardText: '데이터 압축의 필요성을 알고 런길이 부호화(RLE) 같은 무손실 압축 원리를 적용한다.',
    image: roomCompressionImg,
    imageAlt: '중앙 정보연구소 데이터 압축실의 대용량 모듈형 저장고',
    storyBrief:
      '백업 저장소의 전송 대역폭을 확보하기 위해 신호가 런길이 부호화(RLE)로 압축되어 있습니다. 압축 패킷의 원래 길이를 복원하고, 새 보안 신호를 직접 RLE 방식으로 압축해 저장고 문을 여세요.',
    missionSummary: '압축 문자열 W4B2W3B1의 원본 길이(숫자)와 문자열 AAAAABBCCCC의 RLE 압축 결과를 입력하세요.',
    hint: '런길이 부호화(RLE)는 연속된 같은 문자를 "문자+반복횟수"로 줄여 기록합니다. W4B2W3B1은 W 4개, B 2개, W 3개, B 1개이므로 숫자를 모두 더하면 원본 길이가 됩니다. AAAAABBCCCC도 같은 규칙으로 묶어보세요.',
    conceptTitle: '무손실 압축과 런길이 부호화(RLE)',
    conceptSummary:
      '무손실 압축은 원래 데이터를 단 1비트도 잃지 않고 저장 크기를 줄여 완벽하게 복원할 수 있는 기법입니다. 런길이 부호화(RLE)는 같은 값이 길게 반복되는 이미지나 텍스트에서 높은 압축 효율을 발휘합니다.',
    teacherAnswer: '원본 길이: 10 / RLE 압축 결과: A5B2C4',
    teacherExplanation: [
      'W4B2W3B1 복원 → WWWWBBWWWB → 총 4 + 2 + 3 + 1 = 10글자',
      'AAAAABBCCCC 압축 → A(5개) + B(2개) + C(4개) → A5B2C4 (11글자 → 6글자, 약 45.5% 절감)',
      '지도 팁: 반복이 거의 없는 문자열(예: ABCDEF)을 시뮬레이터에 넣어 RLE가 오히려 길어지는 경우도 비교해 보세요.',
    ],
  },
  {
    id: 5,
    code: '05',
    title: '제5연구실 · 암호 보안실',
    shortTitle: '암호화',
    topic: '대칭키 치환 암호(카이사르) · 공개키 원리',
    standardCode: '[10정02-02]',
    standardText: '정보 보호를 위한 암호화의 역할을 이해하고 대칭키와 공개키 암호화 방식을 구분한다.',
    image: roomCipherImg,
    imageAlt: '중앙 정보연구소 최종 암호 보안실의 동심원 금속 암호 원판',
    storyBrief:
      '연구소 정문 탈출 게이트에 도착했습니다. 최종 해제 명령어 "HVFDSH"가 카이사르 치환 암호(+3칸 이동)로 암호화되어 있습니다. 암호 원판을 돌려 평문을 복호화하고 공개키 보안 검증을 완료하세요.',
    missionSummary: '카이사르 암호문 HVFDSH를 복호화한 6글자 영문 명령어와 올바른 암호화 방식을 선택하세요.',
    hint: '암호화할 때 알파벳을 뒤로 3칸 밀었으므로(A→D), 원판의 이동 키를 3으로 맞추고 바깥 암호문 HVFDSH에 대응하는 안쪽 평문 글자를 차례대로 읽어보세요. 서로 다른 두 키를 쓰는 방식은 공개키(비대칭키) 암호화입니다.',
    conceptTitle: '대칭키 암호화와 공개키 암호화의 차이',
    conceptSummary:
      '카이사르 암호처럼 암호화와 복호화에 같은 키를 쓰는 대칭키 방식은 속도가 빠르지만 키 전달 과정의 보안이 중요합니다. 공개키(비대칭키) 방식은 공개키와 개인키를 분리해 안전한 키 교환과 전자서명을 가능하게 합니다.',
    teacherAnswer: '복호화 명령어: ESCAPE / 보안 검증: 공개키 암호화 (비대칭키 방식)',
    teacherExplanation: [
      '암호문 HVFDSH에서 각 글자를 알파벳 앞으로 3칸 되돌리면: H→E, V→S, F→C, D→A, S→P, H→E → ESCAPE',
      '공개키 암호화(비대칭키 방식)는 암호화용 공개키와 복호화용 개인키가 서로 달라 안전한 통신에 널리 쓰입니다.',
      '수업 정리 팁: 탈출 완료 후 인증서를 PNG로 저장해 학급 패들릿·클래스룸 등에 제출하게 하면 모둠 활동 정리가 깔끔합니다.',
    ],
  },
];

export function getRoomById(id: RoomId): RoomDefinition {
  return ROOMS.find((room) => room.id === id) ?? ROOMS[0];
}
