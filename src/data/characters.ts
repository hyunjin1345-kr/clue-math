import char1 from "@/assets/char-1.png";
import char2 from "@/assets/char-2.png";
import char3 from "@/assets/char-3.png";
import char4 from "@/assets/char-4.png";
import char5 from "@/assets/char-5.png";
import char6 from "@/assets/char-6.png";

export type CharacterKind = "human" | "animal";

export type Character = {
  id: string;
  name: string;
  desc: string;
  img: string;
  kind: CharacterKind;
};

export const CHARACTERS: Character[] = [
  { id: "leo",   name: "탐정 레오",     desc: "용감한 꼬마 탐정",  img: char1, kind: "human" },
  { id: "mira",  name: "수첩 미라",     desc: "꼼꼼한 기록 담당",  img: char2, kind: "human" },
  { id: "nyao",  name: "고양이 냐오",   desc: "조용한 추적자",     img: char3, kind: "animal" },
  { id: "coco",  name: "코기 코코",     desc: "냄새 잘 맡는 친구", img: char4, kind: "animal" },
  { id: "wizzy", name: "마법사 위지",   desc: "단서를 빛내요",     img: char5, kind: "human" },
  { id: "foxy",  name: "여우 폭시",     desc: "지혜로운 동료",     img: char6, kind: "animal" },
];
