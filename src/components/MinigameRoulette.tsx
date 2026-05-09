import { useEffect, useRef, useState } from "react";
import { MINIGAMES, type Minigame } from "@/data/minigames";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";

type Props = {
  onPick: (game: Minigame) => void;
  onClose: () => void;
};

/**
 * 룰렛: 시작 버튼을 누르면 미니게임 카드가 빠르게 회전하다가
 * 점점 느려지며 한 칸에 멈춘다. 이후 onPick으로 전달.
 */
export const MinigameRoulette = ({ onPick, onClose }: Props) => {
  const [idx, setIdx] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [picked, setPicked] = useState<Minigame | null>(null);
  const rafRef = useRef<number | null>(null);

  const spin = () => {
    if (spinning || picked) return;
    setSpinning(true);
    const startedAt = performance.now();
    const totalDuration = 2600 + Math.random() * 600;
    let last = startedAt;
    const tick = (now: number) => {
      const elapsed = now - startedAt;
      const t = Math.min(1, elapsed / totalDuration);
      // ease-out: 빠르게 시작 → 천천히
      const interval = 60 + Math.pow(t, 2.5) * 360; // 60ms → 420ms
      if (now - last >= interval) {
        setIdx((i) => (i + 1) % MINIGAMES.length);
        last = now;
      }
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setSpinning(false);
        setIdx((finalIdx) => {
          const game = MINIGAMES[finalIdx];
          setPicked(game);
          return finalIdx;
        });
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, []);

  const current = MINIGAMES[idx];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-label="미니게임 룰렛">
      <button className="absolute inset-0 bg-foreground/50 backdrop-blur-sm" onClick={onClose} aria-label="닫기" />
      <div className="relative w-full max-w-lg rounded-3xl bg-card p-6 shadow-soft animate-bounce-in">
        <div className="mb-4 flex items-center justify-between">
          <p className="font-display text-2xl font-bold text-foreground">🎰 미니게임 룰렛!</p>
          {!spinning && (
            <button onClick={onClose} className="rounded-full bg-muted p-2 text-muted-foreground" aria-label="닫기">
              <X size={18} />
            </button>
          )}
        </div>

        <p className="mb-4 text-center text-sm text-muted-foreground">
          시작 버튼을 누르면 미니게임이 랜덤으로 정해져요!
        </p>

        {/* 룰렛 카드 */}
        <div className="relative mx-auto mb-5 h-60 w-full overflow-hidden rounded-3xl bg-gradient-mint">
          {/* 위/아래 페이드 */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-card/90 to-transparent" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-card/90 to-transparent" />
          {/* 가운데 강조 라인 */}
          <div className="pointer-events-none absolute inset-x-3 top-1/2 -translate-y-1/2 h-44 rounded-2xl border-4 border-primary/70" />
          <div
            key={idx}
            className={`flex h-full flex-col items-center justify-center px-10 text-center ${spinning ? "" : picked ? "animate-bounce-in" : ""}`}
          >
            <div className="text-7xl drop-shadow">{current.emoji}</div>
            <p className="mt-2 font-display text-xl font-bold text-foreground leading-tight">{current.title}</p>
            <p className="mt-1 text-xs text-muted-foreground leading-tight">{current.desc}</p>
          </div>
          {/* 양옆 화살표 */}
          <div className="absolute left-2 top-1/2 -translate-y-1/2 text-2xl">▶</div>
          <div className="absolute right-2 top-1/2 -translate-y-1/2 text-2xl">◀</div>
        </div>

        {!picked && (
          <Button
            onClick={spin}
            disabled={spinning}
            className="h-14 w-full rounded-2xl bg-primary font-display text-2xl font-bold text-primary-foreground shadow-pop hover:bg-primary active:translate-y-1 active:shadow-none disabled:opacity-80"
          >
            {spinning ? "돌리는 중..." : "🎲 시작!"}
          </Button>
        )}

        {picked && (
          <Button
            onClick={() => onPick(picked)}
            className="h-14 w-full rounded-2xl bg-accent font-display text-2xl font-bold text-accent-foreground shadow-pop hover:bg-accent active:translate-y-1 active:shadow-none"
          >
            게임 시작 ▶
          </Button>
        )}
      </div>
    </div>
  );
};
