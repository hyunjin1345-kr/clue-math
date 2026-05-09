// 레이어 합성 방식: 카테고리별 투명 PNG 오버레이를 캐릭터 위에 겹쳐 그림.
// 모든 조합이 즉시 반영됨 (이미지 폭발 없음, 카테고리당 1장만 필요).

// === LEO 파일럿 오버레이 ===
import leoTop1 from "@/assets/generated/overlay-leo-h-top-1.png";
import leoPants1 from "@/assets/generated/overlay-leo-h-pants-1.png";
import leoShoes1 from "@/assets/generated/overlay-leo-h-shoes-1.png";
import leoHat1 from "@/assets/generated/overlay-leo-h-hat-1.png";
import leoSun1 from "@/assets/generated/overlay-leo-h-sun-1.png";

export type OverlayCategory =
  | "hat"
  | "sunglasses"
  | "top"
  | "pants"
  | "shoes"
  | "outfit"
  | "item";

export const itemCategory = (itemId: string): OverlayCategory | "unknown" => {
  if (itemId.startsWith("h-top-")) return "top";
  if (itemId.startsWith("h-pants-")) return "pants";
  if (itemId.startsWith("h-shoes-")) return "shoes";
  if (itemId.startsWith("h-hat-") || itemId.startsWith("a-hat-")) return "hat";
  if (itemId.startsWith("h-sun-") || itemId.startsWith("a-sun-")) return "sunglasses";
  if (itemId.startsWith("a-out-")) return "outfit";
  if (itemId.startsWith("a-item-")) return "item";
  return "unknown";
};

// 카테고리 렌더링 z-index 순서 (작은 값이 뒤)
const CATEGORY_Z: Record<OverlayCategory, number> = {
  outfit: 1,
  top: 2,
  pants: 2,
  shoes: 3,
  item: 4,
  hat: 5,
  sunglasses: 6,
};

// 캐릭터 위에서 카테고리별 위치/크기 (% 기준, 컨테이너 box 대비)
type Box = { top: string; left: string; width: string; height: string };
// 새 베이스(나시+반바지 T-포즈) 기준 — 오버레이가 베이스 의상을 덮도록 약간 크게
const HUMAN_PLACEMENT: Record<OverlayCategory, Box> = {
  hat:        { top: "1%",   left: "31%", width: "38%", height: "19%" },
  sunglasses: { top: "18%",  left: "35%", width: "30%", height: "8%"  },
  top:        { top: "25%",  left: "27%", width: "46%", height: "35%" },
  pants:      { top: "50%",  left: "21%", width: "58%", height: "47%" },
  shoes:      { top: "86%",  left: "31%", width: "38%", height: "13%" },
  outfit:     { top: "28%",  left: "28%", width: "44%", height: "62%" },
  item:       { top: "52%",  left: "66%", width: "26%", height: "24%" },
};
const ANIMAL_PLACEMENT: Record<OverlayCategory, Box> = {
  hat:        { top: "-4%",  left: "22%", width: "56%", height: "30%" },
  sunglasses: { top: "22%",  left: "26%", width: "48%", height: "14%" },
  top:        { top: "40%",  left: "20%", width: "60%", height: "30%" },
  pants:      { top: "60%",  left: "26%", width: "48%", height: "26%" },
  shoes:      { top: "84%",  left: "22%", width: "56%", height: "14%" },
  outfit:     { top: "34%",  left: "16%", width: "68%", height: "46%" },
  item:       { top: "55%",  left: "60%", width: "35%", height: "30%" },
};

// (characterId, itemId) → 투명 오버레이 이미지
const OVERLAY_MAP: Record<string, string> = {
  "leo__h-top-1": leoTop1,
  "leo__h-pants-1": leoPants1,
  "leo__h-shoes-1": leoShoes1,
  "leo__h-hat-1": leoHat1,
  "leo__h-sun-1": leoSun1,
};

export type Overlay = {
  src: string;
  category: OverlayCategory;
  z: number;
  box: Box;
};

/**
 * 착용 중인 모든 아이템에 대해, 등록된 오버레이 이미지를 z-index 순으로 반환.
 * 카테고리별로 마지막에 착용한 아이템 1개만 표시.
 */
export const buildOverlays = (
  characterId: string,
  characterKind: "human" | "animal",
  equippedIds: string[],
): Overlay[] => {
  const placement = characterKind === "animal" ? ANIMAL_PLACEMENT : HUMAN_PLACEMENT;

  // 카테고리당 마지막 아이템만
  const latestByCategory: Partial<Record<OverlayCategory, string>> = {};
  for (const id of equippedIds) {
    const cat = itemCategory(id);
    if (cat === "unknown") continue;
    latestByCategory[cat] = id;
  }

  const overlays: Overlay[] = [];
  (Object.keys(latestByCategory) as OverlayCategory[]).forEach((cat) => {
    const itemId = latestByCategory[cat]!;
    const src = OVERLAY_MAP[`${characterId}__${itemId}`];
    if (!src) return; // 아직 생성 안 된 오버레이는 스킵
    overlays.push({ src, category: cat, z: CATEGORY_Z[cat], box: placement[cat] });
  });

  overlays.sort((a, b) => a.z - b.z);
  return overlays;
};
