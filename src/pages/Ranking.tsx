import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { MINIGAMES } from "@/data/minigames";
import { Home, Trophy } from "lucide-react";

type Row = { user_id: string; nickname: string | null; character_id: string | null; score: number };

const Ranking = () => {
  const nav = useNavigate();
  const [tab, setTab] = useState<"overall" | string>("overall");
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      // Get top scores; per-game = top score per user; overall = sum of per-user best per game
      const { data: scores } = await supabase
        .from("minigame_scores")
        .select("user_id, game_id, score")
        .order("score", { ascending: false })
        .limit(2000);
      const list = scores ?? [];
      // best per user per game
      const bestMap = new Map<string, number>(); // key=user|game
      for (const s of list) {
        const k = `${s.user_id}|${s.game_id}`;
        if (!bestMap.has(k) || (bestMap.get(k) ?? 0) < s.score) bestMap.set(k, s.score);
      }

      let perUser: { user_id: string; score: number }[] = [];
      if (tab === "overall") {
        const totals = new Map<string, number>();
        for (const [k, v] of bestMap) {
          const uid = k.split("|")[0];
          totals.set(uid, (totals.get(uid) ?? 0) + v);
        }
        perUser = [...totals.entries()].map(([user_id, score]) => ({ user_id, score }));
      } else {
        for (const [k, v] of bestMap) {
          const [uid, gid] = k.split("|");
          if (gid === tab) perUser.push({ user_id: uid, score: v });
        }
      }
      perUser.sort((a, b) => b.score - a.score);
      perUser = perUser.slice(0, 10);

      const ids = perUser.map((p) => p.user_id);
      let profiles: Record<string, { nickname: string | null; character_id: string | null }> = {};
      if (ids.length) {
        const { data: profs } = await supabase.from("profiles").select("id, nickname, character_id").in("id", ids);
        for (const p of profs ?? []) profiles[p.id] = { nickname: p.nickname, character_id: p.character_id };
      }
      setRows(perUser.map((p) => ({
        user_id: p.user_id,
        score: p.score,
        nickname: profiles[p.user_id]?.nickname ?? null,
        character_id: profiles[p.user_id]?.character_id ?? null,
      })));
      setLoading(false);
    };
    load();
  }, [tab]);

  return (
    <div className="min-h-screen w-full bg-gradient-sky px-5 py-6">
      <div className="mx-auto max-w-2xl">
        <div className="mb-3 flex items-center justify-between">
          <button onClick={() => nav("/")} className="flex items-center gap-1.5 rounded-full bg-card/85 px-3 py-1.5 text-xs font-bold text-foreground shadow-soft">
            <Home size={14} /> 마을로
          </button>
        </div>

        <h1 className="mb-3 text-center font-display text-3xl font-bold text-foreground">🏆 미니게임 랭킹</h1>

        <div className="mb-4 flex flex-wrap gap-2">
          <button onClick={() => setTab("overall")} className={`rounded-full px-3 py-1.5 text-sm font-bold shadow-soft ${tab === "overall" ? "bg-primary text-primary-foreground" : "bg-card/85 text-foreground"}`}>전체 종합</button>
          {MINIGAMES.map((g) => (
            <button key={g.id} onClick={() => setTab(g.id)} className={`rounded-full px-3 py-1.5 text-xs font-bold shadow-soft ${tab === g.id ? "bg-primary text-primary-foreground" : "bg-card/85 text-foreground"}`}>
              {g.emoji} {g.title}
            </button>
          ))}
        </div>

        <section className="rounded-3xl bg-card/95 p-3 shadow-soft">
          {loading && <p className="p-4 text-center text-sm text-muted-foreground">불러오는 중…</p>}
          {!loading && rows.length === 0 && <p className="p-4 text-center text-sm text-muted-foreground">아직 기록이 없어요. 첫 1등이 되어보세요!</p>}
          <ul className="divide-y divide-border">
            {rows.map((r, i) => (
              <li key={r.user_id} className="flex items-center gap-3 px-2 py-2">
                <div className={`flex h-8 w-8 items-center justify-center rounded-full font-display text-sm font-bold ${i === 0 ? "bg-sun text-sun-foreground" : i < 3 ? "bg-accent text-accent-foreground" : "bg-muted text-foreground"}`}>
                  {i + 1}
                </div>
                <div className="flex-1">
                  <p className="font-display text-base font-bold text-foreground">{r.nickname ?? "이름없음"}</p>
                </div>
                <div className="flex items-center gap-1 font-display text-base font-bold text-foreground">
                  <Trophy size={14} /> {r.score}
                </div>
              </li>
            ))}
          </ul>
        </section>

        <p className="mt-3 text-center text-xs text-muted-foreground">로그인한 친구들의 기록만 랭킹에 등록돼요</p>
      </div>
    </div>
  );
};

export default Ranking;
