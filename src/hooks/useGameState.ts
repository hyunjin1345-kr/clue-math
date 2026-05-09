import { useCallback, useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import { readGuestState, updateGuestState, type GuestState } from "@/lib/localState";

export type GameState = {
  coins: number;
  cleared: string[];
  inventory: string[];
  equipped: string[];
};

const empty: GameState = { coins: 0, cleared: [], inventory: [], equipped: [] };

export const useGameState = () => {
  const { user, guest } = useAuth();
  const [state, setState] = useState<GameState>(empty);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    setLoading(true);
    if (user) {
      const [{ data: prof }, { data: progress }, { data: inv }] = await Promise.all([
        supabase.from("profiles").select("coins").eq("id", user.id).maybeSingle(),
        supabase.from("episode_progress").select("episode_id, cleared").eq("user_id", user.id),
        supabase.from("inventory").select("item_id, equipped").eq("user_id", user.id),
      ]);
      setState({
        coins: prof?.coins ?? 0,
        cleared: (progress ?? []).filter((p) => p.cleared).map((p) => p.episode_id),
        inventory: (inv ?? []).map((i) => i.item_id),
        equipped: (inv ?? []).filter((i) => i.equipped).map((i) => i.item_id),
      });
    } else if (guest) {
      const g = readGuestState();
      setState({ coins: g.coins, cleared: g.cleared, inventory: g.inventory, equipped: g.equipped });
    } else {
      setState(empty);
    }
    setLoading(false);
  }, [user, guest]);

  useEffect(() => { reload(); }, [reload]);

  const addCoins = useCallback(async (amount: number) => {
    if (user) {
      const next = state.coins + amount;
      await supabase.from("profiles").update({ coins: next, updated_at: new Date().toISOString() }).eq("id", user.id);
      setState((s) => ({ ...s, coins: next }));
      return next;
    }
    if (guest) {
      const next = updateGuestState((s) => ({ ...s, coins: s.coins + amount }));
      setState((s) => ({ ...s, coins: next.coins }));
      return next.coins;
    }
    return 0;
  }, [user, guest, state.coins]);

  const recordEpisodeClear = useCallback(async (episodeId: string, difficulty: number, correct: number) => {
    if (user) {
      await supabase.from("episode_progress").upsert({
        user_id: user.id, episode_id: episodeId, cleared: true,
        best_correct: correct, difficulty, cleared_at: new Date().toISOString(),
      }, { onConflict: "user_id,episode_id" });
      setState((s) => s.cleared.includes(episodeId) ? s : { ...s, cleared: [...s.cleared, episodeId] });
    } else if (guest) {
      const next = updateGuestState((s) => s.cleared.includes(episodeId) ? s : { ...s, cleared: [...s.cleared, episodeId] });
      setState((s) => ({ ...s, cleared: next.cleared }));
    }
  }, [user, guest]);

  const buyItem = useCallback(async (itemId: string, price: number) => {
    if (state.coins < price) return { ok: false, reason: "코인이 부족해요!" };
    if (state.inventory.includes(itemId)) return { ok: false, reason: "이미 보유중이에요!" };
    if (user) {
      const newCoins = state.coins - price;
      const { error: e1 } = await supabase.from("profiles").update({ coins: newCoins, updated_at: new Date().toISOString() }).eq("id", user.id);
      if (e1) return { ok: false, reason: e1.message };
      const { error: e2 } = await supabase.from("inventory").insert({ user_id: user.id, item_id: itemId, equipped: false });
      if (e2) return { ok: false, reason: e2.message };
      setState((s) => ({ ...s, coins: newCoins, inventory: [...s.inventory, itemId] }));
      return { ok: true };
    }
    if (guest) {
      const next = updateGuestState((s) => ({ ...s, coins: s.coins - price, inventory: [...s.inventory, itemId] }));
      setState((s) => ({ ...s, coins: next.coins, inventory: next.inventory }));
      return { ok: true };
    }
    return { ok: false, reason: "로그인이 필요해요" };
  }, [user, guest, state.coins, state.inventory]);

  const toggleEquip = useCallback(async (itemId: string, category: string) => {
    if (!state.inventory.includes(itemId)) return;
    const isEquipped = state.equipped.includes(itemId);
    // Find currently-equipped items in same category (using shop lookup)
    const { itemById } = await import("@/data/shop");
    const sameCatEquipped = state.equipped.filter((id) => {
      const it = itemById(id);
      return it && it.category === category && id !== itemId;
    });

    if (user) {
      if (isEquipped) {
        await supabase.from("inventory").update({ equipped: false }).eq("user_id", user.id).eq("item_id", itemId);
        setState((s) => ({ ...s, equipped: s.equipped.filter((i) => i !== itemId) }));
      } else {
        // Unequip same-category items, equip this one
        if (sameCatEquipped.length) {
          await supabase.from("inventory").update({ equipped: false }).eq("user_id", user.id).in("item_id", sameCatEquipped);
        }
        await supabase.from("inventory").update({ equipped: true }).eq("user_id", user.id).eq("item_id", itemId);
        setState((s) => ({ ...s, equipped: [...s.equipped.filter((i) => !sameCatEquipped.includes(i) && i !== itemId), itemId] }));
      }
    } else if (guest) {
      const next = updateGuestState((s) => ({
        ...s,
        equipped: isEquipped
          ? s.equipped.filter((i) => i !== itemId)
          : [...s.equipped.filter((i) => !sameCatEquipped.includes(i) && i !== itemId), itemId],
      }));
      setState((s) => ({ ...s, equipped: next.equipped }));
    }
  }, [user, guest, state.equipped, state.inventory]);

  // 테스트용: 모든 아이템을 인벤토리에 채우고 코인 +9999 (DB/게스트 모두 지원)
  const grantAllItemsTest = useCallback(async () => {
    const { SHOP_ITEMS } = await import("@/data/shop");
    const allIds = SHOP_ITEMS.map((i) => i.id);
    if (user) {
      const missing = allIds.filter((id) => !state.inventory.includes(id));
      if (missing.length) {
        await supabase.from("inventory").insert(
          missing.map((item_id) => ({ user_id: user.id, item_id, equipped: false }))
        );
      }
      const newCoins = state.coins + 9999;
      await supabase.from("profiles").update({ coins: newCoins, updated_at: new Date().toISOString() }).eq("id", user.id);
      setState((s) => ({ ...s, coins: newCoins, inventory: Array.from(new Set([...s.inventory, ...allIds])) }));
    } else if (guest) {
      const next = updateGuestState((s) => ({
        ...s,
        coins: s.coins + 9999,
        inventory: Array.from(new Set([...s.inventory, ...allIds])),
      }));
      setState((s) => ({ ...s, coins: next.coins, inventory: next.inventory }));
    }
  }, [user, guest, state.inventory, state.coins]);

  // 테스트용: 모든 착용 해제
  const unequipAllTest = useCallback(async () => {
    if (user) {
      await supabase.from("inventory").update({ equipped: false }).eq("user_id", user.id);
      setState((s) => ({ ...s, equipped: [] }));
    } else if (guest) {
      const next = updateGuestState((s) => ({ ...s, equipped: [] }));
      setState((s) => ({ ...s, equipped: next.equipped }));
    }
  }, [user, guest]);

  return { state, loading, reload, addCoins, recordEpisodeClear, buyItem, toggleEquip, grantAllItemsTest, unequipAllTest };
};
