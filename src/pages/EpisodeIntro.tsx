import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { EPISODES } from "@/data/episodes";
import { CHARACTERS } from "@/data/characters";
import { Button } from "@/components/ui/button";
import { useProfile } from "@/hooks/useProfile";
import bg from "@/assets/bg-meadow.jpg";
import { Home } from "lucide-react";
import { CharacterAvatar } from "@/components/CharacterAvatar";

const STAGES = ["intro", "hero", "scene", "lineup", "ready"] as const;

const EpisodeIntro = () => {
  const { id } = useParams();
  const nav = useNavigate();
  const ep = EPISODES.find((e) => e.id === id) ?? EPISODES[0];
  const { profile } = useProfile();
  const character = CHARACTERS.find((c) => c.id === profile?.character_id) ?? CHARACTERS[0];

  const [stage, setStage] = useState(0);

  useEffect(() => {
    if (stage >= STAGES.length - 1) return;
    const t = setTimeout(() => setStage((s) => s + 1), stage === 3 ? 3200 : 2400);
    return () => clearTimeout(t);
  }, [stage]);

  return (
    <div className="relative min-h-screen w-full overflow-hidden">
      <img src={bg} alt="" className="absolute inset-0 h-full w-full object-cover" width={1536} height={1024} />
      <div className="absolute inset-0 bg-gradient-to-b from-background/30 via-background/50 to-background/80" />

      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 h-12 bg-foreground/80" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-12 bg-foreground/80" />

      <button
        onClick={() => nav("/")}
        className="absolute left-4 top-3 z-30 flex items-center gap-1.5 rounded-full bg-card/90 px-3 py-1.5 text-xs font-bold text-foreground shadow-soft"
        aria-label="마을로 돌아가기"
      >
        <Home size={14} /> 마을로
      </button>

      <div className="relative z-10 mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-6 text-center">
        {stage === 0 && (
          <div key="s0" className="animate-bounce-in">
            <p className="font-display text-2xl font-bold text-muted-foreground">에피소드 {ep.number}</p>
            <h1 className="mt-2 font-display text-5xl font-bold text-foreground text-stroke-white drop-shadow-md">{ep.title}</h1>
          </div>
        )}

        {stage === 1 && (
          <div key="s1" className="flex flex-col items-center">
            <CharacterAvatar src={character.img} alt={character.name} kind={character.kind} characterId={character.id} size={256} className="animate-bounce-in drop-shadow-xl" />
            <div className="mt-4 max-w-sm rounded-3xl bg-card/95 px-5 py-3 shadow-soft">
              <p className="font-display text-lg font-bold text-foreground">
                "안녕! 나는 <span className="text-primary">{character.name}</span>!
                <br />사건을 해결하러 가자, <span className="text-primary">{profile?.nickname ?? "친구"}</span>야!"
              </p>
            </div>
          </div>
        )}

        {stage === 2 && (
          <div key="s2" className="flex flex-col items-center">
            <div className="mb-3 text-6xl animate-wiggle">🚨</div>
            <p className="max-w-md rounded-3xl bg-clue/80 px-6 py-4 font-display text-xl font-bold text-clue-foreground shadow-soft animate-bounce-in">{ep.scene}</p>
          </div>
        )}

        {stage === 3 && (
          <div key="s3" className="flex w-full flex-col items-center">
            <p className="mb-2 font-display text-xl font-bold text-foreground text-stroke-white">🕵️ 용의자 {ep.suspects.length}명</p>
            <div className="grid w-full max-w-md grid-cols-4 gap-2">
              {ep.suspects.map((s, i) => (
                <div
                  key={s.id}
                  style={{ animationDelay: `${i * 150}ms`, animationFillMode: "backwards" }}
                  className="flex flex-col items-center rounded-2xl bg-card/90 p-2 shadow-soft animate-bounce-in"
                >
                  <img src={s.img} alt={s.name} width={256} height={320} loading="lazy" className="h-24 w-auto object-contain" />
                  <p className="font-display text-sm font-bold text-foreground">{s.name}</p>
                </div>
              ))}
            </div>
            <p className="mt-3 font-display text-base font-bold text-destructive text-stroke-white">누가 범인일까?</p>
          </div>
        )}

        {stage === 4 && (
          <div key="s4" className="flex flex-col items-center animate-bounce-in">
            <p className="mb-1 text-4xl">🎯</p>
            <h2 className="mb-3 font-display text-3xl font-bold text-foreground">미션</h2>
            <p className="mb-6 max-w-sm rounded-3xl bg-card/95 px-5 py-4 font-display text-lg font-bold text-foreground shadow-soft">{ep.mission}</p>
            <Button
              onClick={() => nav(`/play/${ep.id}`)}
              className="h-14 rounded-2xl bg-accent px-8 font-display text-2xl font-bold text-accent-foreground shadow-pop hover:bg-accent active:translate-y-1 active:shadow-none"
            >
              사건 시작! 🔍
            </Button>
          </div>
        )}

        <button
          onClick={() => setStage(STAGES.length - 1)}
          className="absolute bottom-16 right-6 z-30 rounded-full bg-card/80 px-3 py-1 text-xs font-bold text-foreground shadow-soft"
        >
          건너뛰기 ▶
        </button>
      </div>
    </div>
  );
};

export default EpisodeIntro;
