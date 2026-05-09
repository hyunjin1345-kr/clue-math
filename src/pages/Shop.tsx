import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useProfile } from "@/hooks/useProfile";
import { CHARACTERS, type CharacterKind } from "@/data/characters";
import { useGameState } from "@/hooks/useGameState";
import { SHOP_ITEMS, HUMAN_CATEGORIES, ANIMAL_CATEGORIES, itemById, type ShopCategory } from "@/data/shop";
import { Home, Coins, Check, ShoppingBag, Sparkles, Eraser } from "lucide-react";
import { toast } from "sonner";
import { CharacterAvatar } from "@/components/CharacterAvatar";

const Shop = () => {
  const nav = useNavigate();
  const { profile } = useProfile();
  const character = CHARACTERS.find((c) => c.id === profile?.character_id) ?? CHARACTERS[0];
  const kind: CharacterKind = character.kind;
  const cats = kind === "human" ? HUMAN_CATEGORIES : ANIMAL_CATEGORIES;
  const [cat, setCat] = useState<ShopCategory>(cats[0].key);
  const { state, buyItem, toggleEquip, grantAllItemsTest, unequipAllTest } = useGameState();

  const items = useMemo(() => SHOP_ITEMS.filter((i) => i.for === kind && i.category === cat), [kind, cat]);
  const equippedItems = state.equipped.map(itemById).filter(Boolean);

  // 현재 카테고리에서 보유한 아이템들 (테스트용 단계별 검증)
  const ownedInCat = items.filter((i) => state.inventory.includes(i.id));
  const equippedInCat = ownedInCat.find((i) => state.equipped.includes(i.id));

  const onBuy = async (id: string, price: number, category: ShopCategory) => {
    const r = await buyItem(id, price);
    if (r.ok) {
      toast.success("구매 완료! 자동으로 착용했어요 ✨");
      await toggleEquip(id, category);
    } else {
      toast.error(r.reason ?? "구매 실패");
    }
  };

  const onGrantAll = async () => {
    await grantAllItemsTest();
    toast.success("전체 아이템 지급 완료! 카테고리별로 하나씩 검증해보세요 🧪");
  };

  const onUnequipAll = async () => {
    await unequipAllTest();
    toast.success("모든 착용을 해제했어요");
  };

  // 카테고리 안에서 다음 아이템으로 순환 착용 (검증용)
  const cycleNextInCat = async () => {
    if (ownedInCat.length === 0) {
      toast.error("이 카테고리에 보유한 아이템이 없어요. 먼저 '전체 지급'을 눌러주세요.");
      return;
    }
    const idx = equippedInCat ? ownedInCat.findIndex((i) => i.id === equippedInCat.id) : -1;
    const next = ownedInCat[(idx + 1) % ownedInCat.length];
    // 현재 착용된 같은 카테고리 아이템이 있으면 toggleEquip이 자동 교체해줌
    if (equippedInCat && equippedInCat.id === next.id) {
      // 같은 것을 다시 착용하려는 경우 한 번 더 진행
      const after = ownedInCat[(idx + 2) % ownedInCat.length];
      await toggleEquip(after.id, cat);
      toast.message(`▶︎ ${after.emoji} ${after.name}`);
    } else {
      await toggleEquip(next.id, cat);
      toast.message(`▶︎ ${next.emoji} ${next.name}`);
    }
  };

  return (
    <div className="min-h-screen w-full bg-gradient-mint px-5 py-6">
      <div className="mx-auto max-w-2xl">
        <div className="mb-3 flex items-center justify-between">
          <button onClick={() => nav("/")} className="flex items-center gap-1.5 rounded-full bg-card/85 px-3 py-1.5 text-xs font-bold text-foreground shadow-soft">
            <Home size={14} /> 마을로
          </button>
          <div className="flex items-center gap-1.5 rounded-full bg-sun px-3 py-1.5 text-sm font-bold text-sun-foreground shadow-soft">
            <Coins size={16} /> {state.coins}
          </div>
        </div>

        <h1 className="mb-1 text-center font-display text-3xl font-bold text-foreground">🛍️ 꾸미기 상점</h1>
        <p className="mb-4 text-center text-sm text-muted-foreground">{character.name}을 멋지게 꾸며봐요!</p>

        {/* Preview */}
        <section className="mb-4 rounded-3xl bg-card/95 p-4 shadow-soft">
          <div className="flex items-center gap-4">
            <div className="relative">
              <CharacterAvatar src={character.img} alt={character.name} kind={kind} characterId={character.id} equipped={state.equipped} size={96} />
            </div>
            <div className="flex-1">
              <p className="font-display text-lg font-bold text-foreground">착용중</p>
              {equippedItems.length === 0 ? (
                <p className="text-xs text-muted-foreground">아직 착용한 아이템이 없어요</p>
              ) : (
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {equippedItems.map((i) => (
                    <span key={i!.id} className="rounded-full bg-accent/40 px-2 py-1 text-xs font-bold text-foreground">
                      {i!.emoji} {i!.name}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 🧪 테스트 패널 */}
        <section className="mb-4 rounded-3xl border-2 border-dashed border-primary/40 bg-card/70 p-3">
          <p className="mb-2 flex items-center gap-1.5 font-display text-sm font-bold text-foreground">
            🧪 테스트 모드
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={onGrantAll}
              className="flex items-center gap-1 rounded-full bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground shadow-pop active:translate-y-0.5"
            >
              <Sparkles size={12} /> 전체 아이템 지급
            </button>
            <button
              onClick={cycleNextInCat}
              className="flex items-center gap-1 rounded-full bg-accent px-3 py-1.5 text-xs font-bold text-accent-foreground shadow-pop active:translate-y-0.5"
            >
              ▶︎ 다음 {cats.find((c) => c.key === cat)?.label} 착용
            </button>
            <button
              onClick={onUnequipAll}
              className="flex items-center gap-1 rounded-full bg-muted px-3 py-1.5 text-xs font-bold text-foreground shadow-pop active:translate-y-0.5"
            >
              <Eraser size={12} /> 전체 해제
            </button>
          </div>
          <p className="mt-2 text-[11px] text-muted-foreground">
            전체 지급 → 카테고리 탭 선택 → '다음 …착용' 버튼을 누르면 같은 카테고리의 아이템이 하나씩 순환되며 미리보기에 반영돼요.
          </p>
        </section>

        {/* Category tabs */}
        <div className="mb-3 flex flex-wrap gap-2">
          {cats.map((c) => (
            <button
              key={c.key}
              onClick={() => setCat(c.key)}
              className={`rounded-full px-3 py-1.5 text-sm font-bold shadow-soft ${cat === c.key ? "bg-primary text-primary-foreground" : "bg-card/85 text-foreground"}`}
            >
              {c.label}
            </button>
          ))}
        </div>

        {/* Items grid */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {items.map((it) => {
            const owned = state.inventory.includes(it.id);
            const equipped = state.equipped.includes(it.id);
            return (
              <div key={it.id} className="flex flex-col items-center rounded-2xl bg-card/95 p-3 shadow-pop">
                <div className="text-4xl">{it.emoji}</div>
                <p className="mt-1 text-center font-display text-sm font-bold text-foreground leading-tight">{it.name}</p>
                {!owned ? (
                  <button
                    onClick={() => onBuy(it.id, it.price, it.category)}
                    className="mt-2 flex items-center gap-1 rounded-full bg-sun px-3 py-1 text-xs font-bold text-sun-foreground shadow-soft active:translate-y-0.5"
                  >
                    <Coins size={12} /> {it.price}
                  </button>
                ) : (
                  <button
                    onClick={() => toggleEquip(it.id, it.category)}
                    className={`mt-2 flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold shadow-soft active:translate-y-0.5 ${equipped ? "bg-accent text-accent-foreground" : "bg-muted text-foreground"}`}
                  >
                    {equipped ? <><Check size={12} /> 착용중</> : <><ShoppingBag size={12} /> 착용하기</>}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default Shop;
