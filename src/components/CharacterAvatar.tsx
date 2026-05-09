import { useGameState } from "@/hooks/useGameState";
import type { CharacterKind } from "@/data/characters";
import { buildOverlays } from "@/data/itemImages";

type Props = {
  src: string;
  alt: string;
  kind: CharacterKind;
  /** 캐릭터 id — 착용 오버레이 룩업에 사용 */
  characterId?: string;
  /**
   * 착용 중인 아이템 id 배열. 명시적으로 넘기면 이걸 사용.
   * (parent에서 toggleEquip 후 즉시 리렌더되도록 prop으로 받음)
   */
  equipped?: string[];
  size?: number; // px
  className?: string;
  /** 착용중인 아이템의 오버레이를 합성할지 여부 */
  showEquipped?: boolean;
};

export const CharacterAvatar = ({
  src,
  alt,
  kind,
  characterId,
  equipped,
  size = 96,
  className = "",
  showEquipped = true,
}: Props) => {
  const fallback = useGameState();
  const effectiveEquipped = equipped ?? fallback.state.equipped;

  const overlays =
    showEquipped && characterId
      ? buildOverlays(characterId, kind, effectiveEquipped)
      : [];

  return (
    <div
      className={`relative inline-block ${className}`}
      style={{ width: size, height: size }}
    >
      <img
        src={src}
        alt={alt}
        className="absolute inset-0 h-full w-full object-contain"
      />
      {overlays.map((o) => (
        <img
          key={o.category}
          src={o.src}
          alt=""
          aria-hidden
          className="absolute object-contain pointer-events-none"
          style={{
            top: o.box.top,
            left: o.box.left,
            width: o.box.width,
            height: o.box.height,
            zIndex: o.z,
          }}
        />
      ))}
    </div>
  );
};
