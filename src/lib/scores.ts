import { supabase } from "@/integrations/supabase/client";
import { updateGuestState } from "@/lib/localState";

export const submitScore = async (gameId: string, score: number, opts: { userId?: string; guest?: boolean }) => {
  if (opts.userId) {
    await supabase.from("minigame_scores").insert({ user_id: opts.userId, game_id: gameId, score });
  } else if (opts.guest) {
    updateGuestState((s) => ({ ...s, scores: [...s.scores, { gameId, score, at: Date.now() }].slice(-200) }));
  }
};
