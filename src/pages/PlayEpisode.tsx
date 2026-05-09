import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { EPISODES } from "@/data/episodes";
import { CHARACTERS } from "@/data/characters";
import { useProfile } from "@/hooks/useProfile";
import { Delete, Check, X, Home } from "lucide-react";
import bgMeadow from "@/assets/bg-meadow.jpg";
import { MinigameModal } from "@/components/MinigamePlayer";
import { MinigameRoulette } from "@/components/MinigameRoulette";
import type { Minigame } from "@/data/minigames";
import { getDifficulty, makeProblem, type Problem } from "@/lib/difficulty";
import { useGameState } from "@/hooks/useGameState";
import { rewardForEpisode } from "@/lib/rewards";
import { Coins } from "lucide-react";
import { CharacterAvatar } from "@/components/CharacterAvatar";

const ROUND_SIZE = 5;
const TOTAL = ROUND_SIZE * 2; // 10 problems across 2 rounds

type Phase = "round1" | "minigame" | "round2" | "accuse" | "result";

const PlayEpisode = () => {
  const { id } = useParams();
  const nav = useNavigate();
  const ep = EPISODES.find((e) => e.id === id) ?? EPISODES[0];
  const { profile } = useProfile();
  const character = CHARACTERS.find((c) => c.id === profile?.character_id) ?? CHARACTERS[0];

  const level = useMemo(() => getDifficulty(), []);
  const [phase, setPhase] = useState<Phase>("round1");
  const [problem, setProblem] = useState<Problem>(() => makeProblem(level));
  const [input, setInput] = useState("");
  const [answered, setAnswered] = useState(0); // total problems progressed (correct or wrong)
  const [correctCount, setCorrectCount] = useState(0); // number of clues revealed
  const [feedback, setFeedback] = useState<"idle" | "correct" | "wrong">("idle");
  const [padOpen, setPadOpen] = useState(false);
  const [accusedId, setAccusedId] = useState<string | null>(null);
  const [confirmExit, setConfirmExit] = useState(false);
  const [minigame, setMinigame] = useState<Minigame | null>(null);

  const revealedClues = useMemo(() => ep.clues.slice(0, correctCount), [correctCount, ep]);

  useEffect(() => {
    if (feedback === "idle") return;
    const t = setTimeout(() => {
      const wasCorrect = feedback === "correct";
      setFeedback("idle");
      setInput("");
      setPadOpen(false);
      const nextAnswered = answered + 1;
      const nextCorrect = wasCorrect ? correctCount + 1 : correctCount;
      setAnswered(nextAnswered);
      setCorrectCount(nextCorrect);

      if (nextAnswered === ROUND_SIZE) {
        setPhase("minigame");
      } else if (nextAnswered >= TOTAL) {
        setPhase("accuse");
      } else {
        setProblem(makeProblem(level));
      }
    }, feedback === "correct" ? 950 : 900);
    return () => clearTimeout(t);
  }, [feedback, answered, correctCount, level]);

  const press = (n: string) => {
    if (feedback !== "idle") return;
    if (n === "del") return setInput((p) => p.slice(0, -1));
    if (n === "ok") {
      if (input === "") return;
      setFeedback(parseInt(input, 10) === problem.answer ? "correct" : "wrong");
      return;
    }
    if (input.length >= 3) return;
    setInput((p) => p + n);
  };

  if (phase === "result") {
    const won = accusedId === ep.culpritId;
    const culprit = ep.suspects.find((s) => s.id === ep.culpritId)!;
    return <Result won={won} culprit={culprit} ep={ep} correct={correctCount} total={TOTAL} difficulty={level} onAgain={() => nav("/")} />;
  }

  if (phase === "accuse") {
    return (
      <div className="relative min-h-screen w-full overflow-hidden bg-gradient-warm">
        <div className="relative z-10 mx-auto flex min-h-screen max-w-xl flex-col px-5 pb-6 pt-6">
          <div className="mb-3 flex items-center justify-between">
            <button
              onClick={() => nav("/")}
              className="flex items-center gap-1.5 rounded-full bg-card/85 px-3 py-1.5 text-xs font-bold text-foreground shadow-soft"
            >
              <Home size={14} /> 마을로
            </button>
          </div>
          <h1 className="mb-2 text-center font-display text-3xl font-bold text-foreground">🔍 범인 지목!</h1>
          <p className="mb-4 text-center text-sm text-muted-foreground">단서를 다시 보고 범인을 골라요</p>

          <div className="mb-4 rounded-3xl bg-card/90 p-3 shadow-soft">
            <ul className="grid grid-cols-1 gap-1.5">
              {revealedClues.length === 0 && (
                <li className="text-center text-sm text-muted-foreground">모은 단서가 없어요. 그래도 한번 골라보세요!</li>
              )}
              {revealedClues.map((c) => (
                <li key={c.text} className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <span>{c.icon}</span><span>{c.text}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {ep.suspects.map((s) => (
              <button
                key={s.id}
                onClick={() => { setAccusedId(s.id); setTimeout(() => setPhase("result"), 600); }}
                className="flex flex-col items-center rounded-3xl bg-card/95 p-3 shadow-pop active:translate-y-1 active:shadow-none"
              >
                <img src={s.img} alt={s.name} width={256} height={320} loading="lazy" className="h-32 w-auto object-contain" />
                <p className="mt-1 font-display text-lg font-bold text-foreground">{s.name}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const opSymbol = problem.op;

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-gradient-sky">
      <img src={bgMeadow} alt="" className="absolute inset-0 h-full w-full object-cover opacity-90" width={1536} height={1024} />
      <div className="absolute inset-0 bg-gradient-to-b from-background/30 via-background/10 to-background/60" />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-xl flex-col px-5 pb-6 pt-6">
        <header className="mb-4 flex items-center justify-between gap-2">
          <button
            onClick={() => setConfirmExit(true)}
            className="flex items-center gap-1.5 rounded-full bg-card/85 px-3 py-1.5 text-xs font-bold text-foreground shadow-soft"
            aria-label="마을로 돌아가기"
          >
            <Home size={14} /> 마을
          </button>
          <div className="flex items-center gap-2">
            <CharacterAvatar src={character.img} alt={character.name} kind={character.kind} characterId={character.id} size={40} className="animate-float" />
            <div className="rounded-full bg-card/80 px-3 py-1.5 text-sm font-bold text-foreground shadow-soft backdrop-blur">
              {answered} / {TOTAL} · ⭐ {correctCount}
            </div>
          </div>
        </header>

        <div className="mb-5 flex gap-1.5">
          {Array.from({ length: TOTAL }).map((_, i) => (
            <div key={i} className={`h-2.5 flex-1 rounded-full transition-all ${i < correctCount ? "bg-accent" : i < answered ? "bg-destructive/40" : "bg-card/60"} ${i === ROUND_SIZE - 1 ? "border-r-2 border-foreground/30" : ""}`} />
          ))}
        </div>

        {/* Problem card */}
        <section className={`mb-5 rounded-3xl bg-card/95 p-6 text-center shadow-soft backdrop-blur ${feedback === "wrong" ? "animate-wiggle" : ""}`}>
          <p className="mb-2 text-sm font-bold text-muted-foreground">{phase === "round1" ? "1라운드" : "2라운드"} · 난이도 {level}단계</p>
          <div className="font-display text-5xl font-bold text-foreground sm:text-6xl">
            {problem.a} <span className="text-primary">{opSymbol}</span> {problem.b} <span className="text-muted-foreground">=</span>{" "}
            <button
              onClick={() => setPadOpen(true)}
              className={`inline-block min-w-[1.4em] rounded-2xl px-3 transition-all ${
                feedback === "correct" ? "bg-accent text-accent-foreground" :
                feedback === "wrong" ? "bg-destructive/30" :
                "bg-secondary/60 hover:bg-secondary"
              }`}
              aria-label="정답 입력하기"
            >
              {input || "?"}
            </button>
          </div>
          {feedback === "correct" && <p className="mt-3 animate-bounce-in font-display text-2xl font-bold text-accent-foreground">정답이에요! 🎉</p>}
          {feedback === "wrong" && <p className="mt-3 font-display text-xl font-bold text-destructive">아쉬워요! 정답은 {problem.answer} 😅</p>}
          {feedback === "idle" && (
            <button onClick={() => setPadOpen(true)} className="mt-3 rounded-full bg-primary px-5 py-2 text-sm font-bold text-primary-foreground shadow-pop active:translate-y-1 active:shadow-none">
              ⌨️ 숫자 입력하기
            </button>
          )}
        </section>

        {/* Clues */}
        <section className="rounded-3xl bg-clue/60 p-4 shadow-soft backdrop-blur">
          <div className="mb-2 flex items-center gap-2">
            <span className="text-xl">🔍</span>
            <h2 className="font-display text-lg font-bold text-clue-foreground">수집한 단서</h2>
          </div>
          <ul className="grid grid-cols-1 gap-1.5">
            {Array.from({ length: TOTAL }).map((_, i) => {
              const clue = revealedClues[i];
              return (
                <li key={i} className={`flex items-center gap-3 rounded-2xl px-3 py-1.5 text-sm font-semibold ${clue ? "animate-bounce-in bg-card text-foreground" : "bg-card/40 text-muted-foreground"}`}>
                  <span className="text-lg">{clue ? clue.icon : "❓"}</span>
                  <span>{clue ? clue.text : "아직 모르는 단서..."}</span>
                </li>
              );
            })}
          </ul>
        </section>
      </div>

      {/* Number pad modal — shows the problem above the keypad */}
      {padOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center" role="dialog" aria-label="숫자 키패드">
          <button className="absolute inset-0 bg-foreground/40 backdrop-blur-sm" onClick={() => setPadOpen(false)} aria-label="닫기" />
          <div className="relative w-full max-w-md rounded-t-[2rem] bg-card p-5 shadow-soft animate-bounce-in">
            <div className="mb-3 flex items-center justify-between">
              <p className="font-display text-lg font-bold text-foreground">정답을 입력해요</p>
              <button onClick={() => setPadOpen(false)} className="rounded-full bg-muted p-2 text-muted-foreground" aria-label="닫기">
                <X size={18} />
              </button>
            </div>

            {/* Problem preview inside the modal so it's never hidden */}
            <div className="mb-3 rounded-2xl bg-secondary/40 px-4 py-3 text-center font-display text-3xl font-bold text-foreground">
              {problem.a} <span className="text-primary">{opSymbol}</span> {problem.b} <span className="text-muted-foreground">=</span>{" "}
              <span className={`rounded-xl px-2 ${
                feedback === "correct" ? "bg-accent text-accent-foreground" :
                feedback === "wrong" ? "bg-destructive/30" :
                "bg-card"
              }`}>{input || "?"}</span>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {["1","2","3","4","5","6","7","8","9"].map((n) => (
                <PadKey key={n} onClick={() => press(n)}>{n}</PadKey>
              ))}
              <PadKey variant="warn" onClick={() => press("del")}><Delete size={26} /></PadKey>
              <PadKey onClick={() => press("0")}>0</PadKey>
              <PadKey variant="ok" onClick={() => press("ok")}><Check size={28} /></PadKey>
            </div>
          </div>
        </div>
      )}

      {phase === "minigame" && !minigame && (
        <MinigameRoulette
          onPick={(g) => setMinigame(g)}
          onClose={() => { setPhase("round2"); setProblem(makeProblem(level)); }}
        />
      )}

      {phase === "minigame" && minigame && (
        <MinigameModal
          game={minigame}
          onClose={() => { setMinigame(null); setPhase("round2"); setProblem(makeProblem(level)); }}
          onDone={() => { setMinigame(null); setPhase("round2"); setProblem(makeProblem(level)); }}
        />
      )}

      {confirmExit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-6" role="dialog">
          <button className="absolute inset-0 bg-foreground/50 backdrop-blur-sm" onClick={() => setConfirmExit(false)} aria-label="닫기" />
          <div className="relative w-full max-w-sm rounded-3xl bg-card p-5 shadow-soft animate-bounce-in">
            <p className="mb-1 font-display text-xl font-bold text-foreground">마을로 돌아갈까요?</p>
            <p className="mb-4 text-sm text-muted-foreground">진행 중인 사건은 저장되지 않아요.</p>
            <div className="flex gap-2">
              <Button onClick={() => setConfirmExit(false)} className="h-12 flex-1 rounded-2xl bg-muted font-display text-base font-bold text-foreground hover:bg-muted">
                계속하기
              </Button>
              <Button onClick={() => nav("/")} className="h-12 flex-1 rounded-2xl bg-destructive font-display text-base font-bold text-destructive-foreground hover:bg-destructive">
                나가기
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const PadKey = ({ children, onClick, variant }: { children: React.ReactNode; onClick: () => void; variant?: "ok" | "warn" }) => {
  const base = "h-14 rounded-2xl font-display text-3xl font-bold shadow-pop active:translate-y-1 active:shadow-none transition-all flex items-center justify-center";
  const cls = variant === "ok" ? `${base} bg-accent text-accent-foreground` :
              variant === "warn" ? `${base} bg-secondary text-secondary-foreground` :
              `${base} bg-sun text-sun-foreground hover:brightness-105`;
  return <button onClick={onClick} className={cls}>{children}</button>;
};

const Result = ({ won, culprit, ep, correct, total, difficulty, onAgain }: {
  won: boolean;
  culprit: typeof EPISODES[number]["suspects"][number];
  ep: typeof EPISODES[number];
  correct: number;
  total: number;
  difficulty: 1 | 2 | 3;
  onAgain: () => void;
}) => {
  const { addCoins, recordEpisodeClear } = useGameState();
  const [reward] = useState(() => rewardForEpisode(correct, total, difficulty, won));
  const [granted, setGranted] = useState(false);

  useEffect(() => {
    if (granted) return;
    setGranted(true);
    (async () => {
      await addCoins(reward);
      if (won) await recordEpisodeClear(ep.id, difficulty, correct);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className={`relative min-h-screen w-full overflow-hidden ${won ? "bg-gradient-warm" : "bg-gradient-sky"}`}>
      <div className="relative z-10 mx-auto flex min-h-screen max-w-xl flex-col items-center justify-center px-6 py-10 text-center">
        <p className="mb-2 font-display text-xl font-bold text-foreground">{won ? "🎉 사건 해결! 🎉" : "🤔 아쉬워요!"}</p>
        <h1 className="mb-4 font-display text-4xl font-bold text-foreground sm:text-5xl">
          {won ? "범인을 잡았어요!" : "범인은 따로 있었어요!"}
        </h1>
        <div className="relative mb-4 rounded-[2rem] bg-card/90 p-6 shadow-soft">
          <div className="absolute -left-3 -top-3 rotate-[-8deg] rounded-full bg-destructive px-3 py-1 font-display text-sm font-bold text-destructive-foreground shadow-soft">진짜 범인</div>
          <img src={culprit.img} alt={culprit.name} width={384} height={480} loading="lazy" className="mx-auto h-56 w-auto animate-bounce-in" />
          <p className="mt-2 font-display text-lg font-bold text-foreground">{culprit.name}</p>
        </div>

        <div className="mb-6 flex items-center gap-2 rounded-full bg-sun px-4 py-2 font-display text-xl font-bold text-sun-foreground shadow-pop animate-bounce-in">
          <Coins size={20} /> +{reward} 코인 획득!
        </div>

        <Button onClick={onAgain} className="h-14 rounded-2xl bg-accent px-8 font-display text-2xl font-bold text-accent-foreground shadow-pop hover:bg-accent active:translate-y-1 active:shadow-none">
          마을로 돌아가기 🏡
        </Button>
      </div>
    </div>
  );
};

export default PlayEpisode;
