import { useNavigate } from "react-router-dom";
import { EPISODES } from "@/data/episodes";
import { MINIGAMES } from "@/data/minigames";
import { useProfile } from "@/hooks/useProfile";
import { CHARACTERS } from "@/data/characters";
import { useState } from "react";
import { MinigameModal } from "@/components/MinigamePlayer";
import villageMap from "@/assets/village-map.jpg";
import { useGameState } from "@/hooks/useGameState";
import { Coins, Lock, Trophy, ShoppingBag } from "lucide-react";
import { toast } from "sonner";
import { CharacterAvatar } from "@/components/CharacterAvatar";

const UNLOCK_COST = 80; // can pay coins to unlock the next episode early

const Hub = () => {
  const nav = useNavigate();
  const { profile } = useProfile();
  const character = CHARACTERS.find((c) => c.id === profile?.character_id) ?? CHARACTERS[0];
  const [view, setView] = useState<"map" | "episodes" | "minigames">("map");
  const [activeGame, setActiveGame] = useState<typeof MINIGAMES[number] | null>(null);
  const { state, addCoins, recordEpisodeClear } = useGameState();

  // Sequential unlock: episode N unlocked if all 1..N-1 cleared OR explicitly unlocked via cleared list
  const isUnlocked = (idx: number) => {
    if (idx === 0) return true;
    const prev = EPISODES[idx - 1];
    return state.cleared.includes(prev.id);
  };

  const tryUnlock = async (idx: number) => {
    if (state.coins < UNLOCK_COST) {
      toast.error(`코인이 부족해요 (필요: ${UNLOCK_COST})`);
      return;
    }
    await addCoins(-UNLOCK_COST);
    // mark previous as cleared so this one becomes accessible
    const prev = EPISODES[idx - 1];
    await recordEpisodeClear(prev.id, 1, 0);
    toast.success("에피소드를 열었어요! 🔓");
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden">
      <img src={villageMap} alt="" className="absolute inset-0 h-full w-full object-cover" width={1536} height={1024} />
      <div className="absolute inset-0 bg-gradient-to-b from-background/10 via-background/20 to-background/70" />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-xl flex-col px-5 pb-6 pt-6">
        <header className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 rounded-full bg-card/85 px-3 py-1.5 shadow-soft backdrop-blur">
            <CharacterAvatar src={character.img} alt={character.name} kind={character.kind} characterId={character.id} size={40} className="animate-float" />
            <div>
              <p className="font-display text-sm font-bold text-foreground leading-none">{profile?.nickname ?? "탐정"}</p>
              <p className="text-[10px] text-muted-foreground">{character.name}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 rounded-full bg-sun px-3 py-1.5 text-sm font-bold text-sun-foreground shadow-soft">
              <Coins size={14} /> {state.coins}
            </div>
            <button onClick={() => nav("/setup")} className="rounded-full bg-card/85 px-3 py-1.5 text-xs font-bold text-foreground shadow-soft">설정</button>
          </div>
        </header>

        {view === "map" && (
          <div className="flex flex-1 flex-col items-center justify-center gap-4">
            <h1 className="mb-1 font-display text-4xl font-bold text-foreground text-stroke-white drop-shadow">탐정 마을</h1>

            <button
              onClick={() => setView("episodes")}
              className="w-full max-w-sm rounded-3xl bg-card/95 p-5 text-left shadow-pop active:translate-y-1 active:shadow-none"
            >
              <div className="flex items-center gap-4">
                <div className="text-5xl">🔍</div>
                <div className="flex-1">
                  <p className="font-display text-2xl font-bold text-foreground">사건 해결</p>
                  <p className="text-xs text-muted-foreground">에피소드를 골라 범인을 추리해요</p>
                </div>
                <span className="text-2xl">›</span>
              </div>
            </button>

            <button
              onClick={() => setView("minigames")}
              className="w-full max-w-sm rounded-3xl bg-card/95 p-5 text-left shadow-pop active:translate-y-1 active:shadow-none"
            >
              <div className="flex items-center gap-4">
                <div className="text-5xl">🎮</div>
                <div className="flex-1">
                  <p className="font-display text-2xl font-bold text-foreground">미니게임</p>
                  <p className="text-xs text-muted-foreground">손가락 운동! {MINIGAMES.length}개의 게임</p>
                </div>
                <span className="text-2xl">›</span>
              </div>
            </button>

            <div className="grid w-full max-w-sm grid-cols-2 gap-3">
              <button onClick={() => nav("/shop")} className="rounded-3xl bg-card/95 p-4 text-left shadow-pop active:translate-y-1 active:shadow-none">
                <div className="flex items-center gap-3">
                  <ShoppingBag className="text-primary" />
                  <div>
                    <p className="font-display text-base font-bold text-foreground">상점</p>
                    <p className="text-[11px] text-muted-foreground">캐릭터 꾸미기</p>
                  </div>
                </div>
              </button>
              <button onClick={() => nav("/ranking")} className="rounded-3xl bg-card/95 p-4 text-left shadow-pop active:translate-y-1 active:shadow-none">
                <div className="flex items-center gap-3">
                  <Trophy className="text-primary" />
                  <div>
                    <p className="font-display text-base font-bold text-foreground">랭킹</p>
                    <p className="text-[11px] text-muted-foreground">미니게임 순위</p>
                  </div>
                </div>
              </button>
            </div>
          </div>
        )}

        {view === "episodes" && (
          <section className="animate-slide-in-up">
            <button onClick={() => setView("map")} className="mb-3 rounded-full bg-card/85 px-3 py-1 text-xs font-bold text-foreground">‹ 마을로</button>
            <h2 className="mb-3 font-display text-2xl font-bold text-foreground text-stroke-white">에피소드</h2>
            <div className="grid grid-cols-1 gap-3">
              {EPISODES.map((ep, i) => {
                const unlocked = isUnlocked(i);
                const cleared = state.cleared.includes(ep.id);
                return (
                  <div key={ep.id} className={`rounded-3xl p-4 shadow-pop ${unlocked ? "bg-card/95" : "bg-card/60"}`}>
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <p className="text-xs font-bold text-muted-foreground">에피소드 {ep.number} {cleared && "✅"}</p>
                        <p className={`font-display text-xl font-bold ${unlocked ? "text-foreground" : "text-muted-foreground"}`}>
                          {unlocked ? ep.title : "??? 잠긴 사건"}
                        </p>
                        <p className="mt-1 text-xs text-muted-foreground">{unlocked ? ep.scene : "이전 사건을 먼저 해결하세요"}</p>
                      </div>
                      {!unlocked && <Lock className="ml-2 text-muted-foreground" />}
                    </div>
                    <div className="mt-3 flex gap-2">
                      {unlocked ? (
                        <button onClick={() => nav(`/episode/${ep.id}`)} className="flex-1 rounded-2xl bg-primary py-2 font-display text-sm font-bold text-primary-foreground shadow-soft active:translate-y-0.5">
                          {cleared ? "다시 도전" : "수사 시작"} →
                        </button>
                      ) : (
                        <button onClick={() => tryUnlock(i)} className="flex-1 rounded-2xl bg-sun py-2 font-display text-sm font-bold text-sun-foreground shadow-soft active:translate-y-0.5 flex items-center justify-center gap-1">
                          <Coins size={14} /> {UNLOCK_COST} 코인으로 열기
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {view === "minigames" && (
          <section className="animate-slide-in-up">
            <button onClick={() => setView("map")} className="mb-3 rounded-full bg-card/85 px-3 py-1 text-xs font-bold text-foreground">‹ 마을로</button>
            <h2 className="mb-3 font-display text-2xl font-bold text-foreground text-stroke-white">미니게임</h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {MINIGAMES.map((g) => (
                <button
                  key={g.id}
                  onClick={() => setActiveGame(g)}
                  className="flex flex-col items-center gap-1 rounded-2xl bg-card/95 p-3 shadow-pop active:translate-y-1 active:shadow-none"
                >
                  <span className="text-3xl">{g.emoji}</span>
                  <span className="text-center font-display text-sm font-bold text-foreground leading-tight">{g.title}</span>
                  <span className="text-[10px] text-muted-foreground">{g.kind}</span>
                </button>
              ))}
            </div>
          </section>
        )}
      </div>

      {activeGame && (
        <MinigameModal game={activeGame} onClose={() => setActiveGame(null)} onDone={() => setActiveGame(null)} />
      )}
    </div>
  );
};

export default Hub;
