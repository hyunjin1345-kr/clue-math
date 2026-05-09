export type MinigameKind =
  | "tap"        // 움직이는 대상 잡기
  | "rapid"      // 한 버튼 빠르게 누르기
  | "drag"       // 끌어서 바구니에 넣기
  | "timing"     // 초록 영역에서 멈추기
  | "avoid"      // 장애물 피하기 (탭으로 이동)
  | "memory"     // 순서 기억해서 따라 누르기
  | "whack"      // 두더지 잡기 (정해진 칸에 나타나는 대상 탭)
  | "match"      // 같은 색/모양 짝 맞추기
  | "trace"      // 길 따라 끊기지 않게 드래그
  | "balloon";   // 풍선 빠르게 터뜨리기 (랜덤 위치 연속 등장)

export type Minigame = {
  id: string;
  kind: MinigameKind;
  title: string;
  desc: string;
  emoji: string;
  target?: number;
  duration?: number;
  speed?: number;
  size?: number;
  color?: string;
  // memory: 시퀀스 길이
  sequence?: number;
  // whack/match: 격자 크기
  grid?: number;
};

// 다양성 확보: 10개 카테고리 × 2개 변형 = 20개
export const MINIGAMES: Minigame[] = [
  // TAP — 움직이는 대상
  { id: "tap-1", kind: "tap", title: "반딧불이 잡기", desc: "반딧불이 10마리를 잡아요!", emoji: "🪲", target: 10, duration: 20, speed: 60, size: 64 },
  { id: "tap-2", kind: "tap", title: "별똥별 잡기", desc: "별똥별 12개를 빠르게!", emoji: "⭐", target: 12, duration: 18, speed: 130, size: 56 },

  // RAPID — 한 버튼 마구 누르기
  { id: "rapid-1", kind: "rapid", title: "두근두근 펌프", desc: "5초 동안 25번!", emoji: "💪", target: 25, duration: 5 },
  { id: "rapid-2", kind: "rapid", title: "북 두드리기", desc: "6초 동안 35번!", emoji: "🥁", target: 35, duration: 6 },

  // DRAG — 바구니로 끌기
  { id: "drag-1", kind: "drag", title: "사과 바구니", desc: "사과 6개를 바구니로!", emoji: "🍎", target: 6, duration: 30 },
  { id: "drag-2", kind: "drag", title: "별 모으기", desc: "별 8개를 상자에!", emoji: "⭐", target: 8, duration: 35 },

  // TIMING — 정중앙 맞추기 (활쏘기는 2D 과녁, 로켓은 풍선 펌프)
  { id: "timing-1", kind: "timing", title: "타이밍 활쏘기", desc: "과녁 정중앙에 4번!", emoji: "🏹", target: 4, size: 36 },
  { id: "timing-2", kind: "timing", title: "로켓 발사!", desc: "바람을 알맞게 6번!", emoji: "🚀", target: 6, size: 26 },

  // AVOID — 장애물 피하기
  { id: "avoid-1", kind: "avoid", title: "운석 피하기", desc: "20초간 살아남아요!", emoji: "🪨", target: 20, duration: 20, speed: 120 },
  { id: "avoid-2", kind: "avoid", title: "비 피하기", desc: "15초간 안 맞기!", emoji: "💧", target: 15, duration: 15, speed: 160 },

  // MEMORY — 순서 따라 누르기
  { id: "memory-1", kind: "memory", title: "마법 주문 외우기", desc: "색 4칸 순서를 기억!", emoji: "✨", sequence: 4, grid: 4 },
  { id: "memory-2", kind: "memory", title: "별빛 따라가기", desc: "별 6칸 긴 순서!", emoji: "🌟", sequence: 6, grid: 6 },

  // WHACK — 두더지 잡기
  { id: "whack-1", kind: "whack", title: "두더지 잡기", desc: "두더지 12마리!", emoji: "🐹", target: 12, duration: 20, grid: 9 },
  { id: "whack-2", kind: "whack", title: "개구리 잡기", desc: "재빠른 개구리 15마리!", emoji: "🐸", target: 15, duration: 20, grid: 9 },

  // MATCH — 짝 맞추기
  { id: "match-1", kind: "match", title: "과일 짝 맞추기", desc: "같은 과일 4쌍!", emoji: "🍓", target: 4, grid: 8 },
  { id: "match-2", kind: "match", title: "동물 짝 맞추기", desc: "같은 동물 6쌍!", emoji: "🐰", target: 6, grid: 12 },

  // TRACE — 길 따라 드래그
  { id: "trace-1", kind: "trace", title: "미로 따라가기", desc: "선을 따라 끝까지!", emoji: "🐝", duration: 30 },
  { id: "trace-2", kind: "trace", title: "별빛 길 잇기", desc: "길게 이어요!", emoji: "💫", duration: 30 },

  // BALLOON — 풍선 빠르게 터뜨리기
  { id: "balloon-1", kind: "balloon", title: "풍선 터뜨리기", desc: "풍선 15개 펑!", emoji: "🎈", target: 15, duration: 15, speed: 90 },
  { id: "balloon-2", kind: "balloon", title: "거품 터뜨리기", desc: "거품 20개 톡톡!", emoji: "🫧", target: 20, duration: 18, speed: 110 },
];
