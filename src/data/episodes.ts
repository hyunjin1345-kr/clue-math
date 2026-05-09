import suspect1 from "@/assets/suspect-1.png";
import suspect2 from "@/assets/suspect-2.png";
import suspect3 from "@/assets/suspect-3.png";
import suspect4 from "@/assets/suspect-4.png";

export type Suspect = {
  id: string;
  name: string;
  img: string;
  traits: { glasses: boolean; stripes: boolean; hat: "none" | "wizard" | "cap"; color: string; smile: boolean };
};

export type Episode = {
  id: string;
  number: number;
  title: string;
  scene: string;
  mission: string;
  suspects: Suspect[];
  culpritId: string;
  clues: { icon: string; text: string }[];
};

const SUSPECTS: Suspect[] = [
  { id: "s1", name: "또또", img: suspect1, traits: { glasses: true,  stripes: true,  hat: "none",   color: "빨강", smile: true } },
  { id: "s2", name: "삐삐", img: suspect2, traits: { glasses: false, stripes: false, hat: "none",   color: "노랑", smile: true } },
  { id: "s3", name: "위지", img: suspect3, traits: { glasses: true,  stripes: true,  hat: "wizard", color: "파랑", smile: true } },
  { id: "s4", name: "콩이", img: suspect4, traits: { glasses: false, stripes: false, hat: "cap",    color: "주황", smile: false } },
];

export const EPISODES: Episode[] = [
  {
    id: "ep1", number: 1, title: "사라진 무지개 사탕",
    scene: "마을 빵집의 무지개 사탕이 모두 사라졌어요!",
    mission: "단서를 모아 사탕 도둑을 찾아주세요!",
    culpritId: "s1", suspects: SUSPECTS,
    clues: [
      { icon: "👓", text: "범인은 동그란 안경을 쓰고 있어요!" },
      { icon: "👕", text: "범인은 줄무늬 옷을 입었어요!" },
      { icon: "🎩", text: "범인은 뾰족한 모자를 쓰지 않았어요!" },
      { icon: "🎨", text: "범인의 옷은 빨간색이에요!" },
      { icon: "😊", text: "범인은 웃고 있어요!" },
      { icon: "🍬", text: "주머니에 사탕 부스러기가 있었어요!" },
      { icon: "👟", text: "갈색 바지를 입고 있었어요!" },
      { icon: "🏃", text: "빵집 뒷문으로 도망쳤어요!" },
      { icon: "🤫", text: "키가 크지 않아요!" },
      { icon: "👃", text: "달콤한 냄새가 났어요!" },
    ],
  },
  {
    id: "ep2", number: 2, title: "사라진 마법 모자",
    scene: "마법사의 뾰족 모자가 감쪽같이 사라졌어요!",
    mission: "모자 도둑을 찾아내요!",
    culpritId: "s3", suspects: SUSPECTS,
    clues: [
      { icon: "🎩", text: "범인은 뾰족한 모자를 쓰고 있어요!" },
      { icon: "👓", text: "범인은 안경을 쓰고 있어요!" },
      { icon: "👕", text: "범인의 옷은 파란색이에요!" },
      { icon: "✨", text: "마법 가루가 떨어져 있었어요!" },
      { icon: "📚", text: "마법책을 들고 있었어요!" },
      { icon: "😊", text: "범인은 웃고 있어요!" },
      { icon: "👞", text: "갈색 신발을 신었어요!" },
      { icon: "🌙", text: "밤에 움직였어요!" },
      { icon: "🪄", text: "지팡이를 가지고 다녀요!" },
      { icon: "🧥", text: "후드를 입고 있었어요!" },
    ],
  },
  {
    id: "ep3", number: 3, title: "도서관의 비밀 발자국",
    scene: "조용한 도서관에 진흙 발자국이 가득해요!",
    mission: "발자국의 주인을 찾아라!",
    culpritId: "s4", suspects: SUSPECTS,
    clues: [
      { icon: "👟", text: "운동화를 신었어요!" },
      { icon: "🧢", text: "야구 모자를 썼어요!" },
      { icon: "🎨", text: "옷이 주황색이에요!" },
      { icon: "😐", text: "거의 웃지 않아요!" },
      { icon: "👓", text: "안경은 쓰지 않았어요!" },
      { icon: "📕", text: "책을 한 권 가지고 갔어요!" },
      { icon: "💧", text: "비를 맞고 들어왔어요!" },
      { icon: "🐾", text: "발자국이 작아요!" },
      { icon: "🤫", text: "조용히 다녔어요!" },
      { icon: "🌳", text: "나무 사이로 사라졌어요!" },
    ],
  },
  {
    id: "ep4", number: 4, title: "꽃밭의 노란 흔적",
    scene: "공원의 노란 튤립이 한 송이만 사라졌어요!",
    mission: "꽃을 가져간 친구를 찾아요!",
    culpritId: "s2", suspects: SUSPECTS,
    clues: [
      { icon: "🎨", text: "옷이 노란색이에요!" },
      { icon: "👓", text: "안경은 쓰지 않았어요!" },
      { icon: "🎩", text: "모자는 쓰지 않았어요!" },
      { icon: "👕", text: "줄무늬가 없어요!" },
      { icon: "😊", text: "환하게 웃고 있어요!" },
      { icon: "🌼", text: "주머니에 꽃잎이 있었어요!" },
      { icon: "🦋", text: "나비를 따라 갔어요!" },
      { icon: "🎵", text: "콧노래를 불렀어요!" },
      { icon: "👧", text: "긴 머리예요!" },
      { icon: "🌞", text: "햇살을 좋아해요!" },
    ],
  },
  {
    id: "ep5", number: 5, title: "박물관의 사라진 보석",
    scene: "마을 박물관의 파란 보석이 사라졌어요!",
    mission: "보석 도둑을 추리해요!",
    culpritId: "s3", suspects: SUSPECTS,
    clues: [
      { icon: "🎨", text: "옷이 파란색이에요!" },
      { icon: "👓", text: "안경을 썼어요!" },
      { icon: "🎩", text: "뾰족한 모자를 썼어요!" },
      { icon: "👕", text: "줄무늬 옷이에요!" },
      { icon: "💎", text: "반짝이를 흘렸어요!" },
      { icon: "🌙", text: "밤에 침입했어요!" },
      { icon: "🦉", text: "부엉이가 봤어요!" },
      { icon: "🪄", text: "지팡이 자국이 있어요!" },
      { icon: "✨", text: "마법 가루가 묻어 있어요!" },
      { icon: "😊", text: "웃고 있어요!" },
    ],
  },
  {
    id: "ep6", number: 6, title: "분실된 강아지 인형",
    scene: "놀이터에서 좋아하는 강아지 인형이 없어졌어요!",
    mission: "인형을 가져간 사람을 찾아요!",
    culpritId: "s4", suspects: SUSPECTS,
    clues: [
      { icon: "🧢", text: "야구 모자를 썼어요!" },
      { icon: "🎨", text: "옷이 주황색이에요!" },
      { icon: "👓", text: "안경은 쓰지 않았어요!" },
      { icon: "👕", text: "줄무늬가 없어요!" },
      { icon: "😐", text: "웃지 않아요!" },
      { icon: "🐶", text: "강아지를 좋아해요!" },
      { icon: "🏃", text: "달리기가 빨라요!" },
      { icon: "🥤", text: "쥬스 자국이 있어요!" },
      { icon: "🎒", text: "큰 가방을 메고 있어요!" },
      { icon: "🌳", text: "큰 나무 뒤로 숨었어요!" },
    ],
  },
  {
    id: "ep7", number: 7, title: "빵집의 빈 진열대",
    scene: "갓 구운 빵 5개가 사라졌어요!",
    mission: "빵을 가져간 친구를 찾아요!",
    culpritId: "s1", suspects: SUSPECTS,
    clues: [
      { icon: "👕", text: "줄무늬 옷이에요!" },
      { icon: "🎨", text: "옷이 빨간색이에요!" },
      { icon: "👓", text: "안경을 썼어요!" },
      { icon: "🎩", text: "뾰족 모자를 안 썼어요!" },
      { icon: "🍞", text: "빵 부스러기가 있어요!" },
      { icon: "😊", text: "웃고 있어요!" },
      { icon: "👟", text: "갈색 바지예요!" },
      { icon: "🤚", text: "손에 밀가루가 묻었어요!" },
      { icon: "🚪", text: "뒷문으로 나갔어요!" },
      { icon: "🤫", text: "키가 작아요!" },
    ],
  },
  {
    id: "ep8", number: 8, title: "별빛 호수의 비밀",
    scene: "호수 위의 별빛 등불이 모두 꺼졌어요!",
    mission: "등불을 끈 사람을 찾아요!",
    culpritId: "s2", suspects: SUSPECTS,
    clues: [
      { icon: "🎨", text: "옷이 노란색이에요!" },
      { icon: "🎩", text: "모자는 쓰지 않았어요!" },
      { icon: "👓", text: "안경 없어요!" },
      { icon: "👕", text: "줄무늬 없어요!" },
      { icon: "💧", text: "신발이 젖어 있어요!" },
      { icon: "🎵", text: "노래를 흥얼거렸어요!" },
      { icon: "🦆", text: "오리들이 따라갔어요!" },
      { icon: "🌬️", text: "바람을 좋아해요!" },
      { icon: "😊", text: "환하게 웃어요!" },
      { icon: "👧", text: "긴 머리예요!" },
    ],
  },
  {
    id: "ep9", number: 9, title: "학교 종이 사라진 날",
    scene: "수업 시작 종이 사라졌어요!",
    mission: "종을 숨긴 범인을 찾아요!",
    culpritId: "s3", suspects: SUSPECTS,
    clues: [
      { icon: "🎩", text: "뾰족한 모자를 썼어요!" },
      { icon: "🎨", text: "옷이 파란색이에요!" },
      { icon: "👓", text: "안경을 썼어요!" },
      { icon: "👕", text: "줄무늬 옷이에요!" },
      { icon: "✨", text: "마법 가루가 있어요!" },
      { icon: "🛎️", text: "종이 한 번 울렸어요!" },
      { icon: "📚", text: "두꺼운 책을 들었어요!" },
      { icon: "🪄", text: "지팡이 흔적이에요!" },
      { icon: "😊", text: "장난스럽게 웃어요!" },
      { icon: "🌙", text: "어둠을 좋아해요!" },
    ],
  },
  {
    id: "ep10", number: 10, title: "최후의 사건: 황금 열쇠",
    scene: "마을 회관의 황금 열쇠가 사라졌어요!",
    mission: "최고의 탐정이 되어 마지막 범인을 잡아요!",
    culpritId: "s1", suspects: SUSPECTS,
    clues: [
      { icon: "🎨", text: "옷이 빨간색이에요!" },
      { icon: "👕", text: "줄무늬 옷이에요!" },
      { icon: "👓", text: "안경을 썼어요!" },
      { icon: "🎩", text: "뾰족 모자는 안 썼어요!" },
      { icon: "🔑", text: "열쇠 모양 자국이 있어요!" },
      { icon: "😊", text: "웃고 있어요!" },
      { icon: "🌟", text: "황금색을 좋아해요!" },
      { icon: "🤫", text: "키가 크지 않아요!" },
      { icon: "🏃", text: "재빠르게 도망쳤어요!" },
      { icon: "🍬", text: "주머니에 사탕이 있어요!" },
    ],
  },
];
