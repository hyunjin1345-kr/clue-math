import type { CharacterKind } from "@/data/characters";

export type ShopCategoryHuman = "top" | "pants" | "shoes" | "hat" | "sunglasses";
export type ShopCategoryAnimal = "outfit" | "item" | "hat" | "sunglasses";
export type ShopCategory = ShopCategoryHuman | ShopCategoryAnimal;

export type ShopItem = {
  id: string;
  name: string;
  emoji: string;
  category: ShopCategory;
  for: CharacterKind;
  price: number;
};

// 카테고리별 3개씩으로 축소 (이미지 조합 폭발 방지).
// 캐릭터 × 아이템 합성 이미지를 각 캐릭터별로 미리 만든다.
const HUMAN: ShopItem[] = [
  // top (3)
  { id: "h-top-1", name: "줄무늬 티셔츠", emoji: "👕", category: "top", for: "human", price: 60 },
  { id: "h-top-2", name: "후드 점퍼", emoji: "🧥", category: "top", for: "human", price: 90 },
  { id: "h-top-4", name: "탐정 코트", emoji: "🕵️", category: "top", for: "human", price: 150 },
  // pants (3)
  { id: "h-pants-1", name: "청바지", emoji: "👖", category: "pants", for: "human", price: 70 },
  { id: "h-pants-2", name: "반바지", emoji: "🩳", category: "pants", for: "human", price: 60 },
  { id: "h-pants-4", name: "탐정 바지", emoji: "🟫", category: "pants", for: "human", price: 130 },
  // shoes (3)
  { id: "h-shoes-1", name: "운동화", emoji: "👟", category: "shoes", for: "human", price: 60 },
  { id: "h-shoes-2", name: "장화", emoji: "🥾", category: "shoes", for: "human", price: 90 },
  { id: "h-shoes-3", name: "구두", emoji: "👞", category: "shoes", for: "human", price: 110 },
  // hat (3)
  { id: "h-hat-1", name: "야구 모자", emoji: "🧢", category: "hat", for: "human", price: 70 },
  { id: "h-hat-2", name: "탐정 모자", emoji: "🕵️", category: "hat", for: "human", price: 130 },
  { id: "h-hat-4", name: "왕관", emoji: "👑", category: "hat", for: "human", price: 160 },
  // sunglasses (3)
  { id: "h-sun-1", name: "검은 선글라스", emoji: "🕶️", category: "sunglasses", for: "human", price: 80 },
  { id: "h-sun-2", name: "하트 안경", emoji: "💖", category: "sunglasses", for: "human", price: 100 },
  { id: "h-sun-4", name: "둥근 안경", emoji: "👓", category: "sunglasses", for: "human", price: 70 },
];

const ANIMAL: ShopItem[] = [
  // outfit (3)
  { id: "a-out-1", name: "조끼", emoji: "🦺", category: "outfit", for: "animal", price: 70 },
  { id: "a-out-2", name: "망토", emoji: "🦸", category: "outfit", for: "animal", price: 110 },
  { id: "a-out-5", name: "탐정 망토", emoji: "🕵️", category: "outfit", for: "animal", price: 150 },
  // item (3)
  { id: "a-item-1", name: "리본", emoji: "🎀", category: "item", for: "animal", price: 60 },
  { id: "a-item-3", name: "지팡이", emoji: "🪄", category: "item", for: "animal", price: 130 },
  { id: "a-item-4", name: "돋보기", emoji: "🔎", category: "item", for: "animal", price: 110 },
  // hat (3)
  { id: "a-hat-1", name: "야구 모자", emoji: "🧢", category: "hat", for: "animal", price: 70 },
  { id: "a-hat-2", name: "탐정 모자", emoji: "🕵️", category: "hat", for: "animal", price: 130 },
  { id: "a-hat-4", name: "왕관", emoji: "👑", category: "hat", for: "animal", price: 160 },
  // sunglasses (3)
  { id: "a-sun-1", name: "검은 선글라스", emoji: "🕶️", category: "sunglasses", for: "animal", price: 80 },
  { id: "a-sun-2", name: "하트 안경", emoji: "💖", category: "sunglasses", for: "animal", price: 100 },
  { id: "a-sun-4", name: "둥근 안경", emoji: "👓", category: "sunglasses", for: "animal", price: 70 },
];

export const SHOP_ITEMS: ShopItem[] = [...HUMAN, ...ANIMAL];

export const HUMAN_CATEGORIES: { key: ShopCategoryHuman; label: string }[] = [
  { key: "top", label: "상의" },
  { key: "pants", label: "바지" },
  { key: "shoes", label: "신발" },
  { key: "hat", label: "모자" },
  { key: "sunglasses", label: "선글라스" },
];

export const ANIMAL_CATEGORIES: { key: ShopCategoryAnimal; label: string }[] = [
  { key: "outfit", label: "의복" },
  { key: "item", label: "아이템" },
  { key: "hat", label: "모자" },
  { key: "sunglasses", label: "선글라스" },
];

export const itemById = (id: string) => SHOP_ITEMS.find((i) => i.id === id);
