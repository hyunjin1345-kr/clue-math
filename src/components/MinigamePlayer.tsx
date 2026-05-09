import { useEffect, useRef, useState } from "react";
import type { Minigame } from "@/data/minigames";
import { X } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { submitScore } from "@/lib/scores";

type Props = { game: Minigame; onDone: (cleared: boolean, score?: number) => void };

export const MinigamePlayer = ({ game, onDone }: Props) => {
  const [score, setScore] = useState(0);
  const [time, setTime] = useState(game.duration ?? 30);
  const [done, setDone] = useState<null | boolean>(null);
  const target = game.target ?? 10;

  const usesCountdown = ["tap", "rapid", "drag", "whack", "balloon", "avoid"].includes(game.kind);

  useEffect(() => {
    if (done !== null) return;
    if (!usesCountdown) return;
    const t = setInterval(() => {
      setTime((s) => {
        if (s <= 1) {
          clearInterval(t);
          if (game.kind === "avoid") setDone(true);
          else setDone(score >= target);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [done, game.kind, score, target, usesCountdown]);

  useEffect(() => {
    if (done !== null) {
      const finalScore = score;
      const t = setTimeout(() => onDone(done, finalScore), 1200);
      return () => clearTimeout(t);
    }
  }, [done, onDone, score]);

  const bump = () => {
    setScore((s) => {
      const n = s + 1;
      if (n >= target && game.kind !== "avoid") setDone(true);
      return n;
    });
  };

  const fail = () => setDone(false);
  const succeed = () => setDone(true);

  if (done !== null) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 py-10">
        <div className={`text-7xl ${done ? "animate-bounce-in" : "animate-wiggle"}`}>{done ? "🎉" : "💪"}</div>
        <p className="font-display text-2xl font-bold text-foreground">{done ? "성공!" : "다시 도전!"}</p>
      </div>
    );
  }

  const showHud = game.kind !== "memory" && game.kind !== "match" && game.kind !== "trace" && game.kind !== "timing";

  return (
    <div className="flex flex-col">
      {showHud && (
        <div className="mb-3 flex items-center justify-between">
          <p className="font-display text-lg font-bold text-foreground">
            {game.emoji} {game.kind === "avoid" ? `${time}s 생존` : `${score} / ${target}`}
          </p>
          {usesCountdown && (
            <p className="rounded-full bg-secondary/70 px-3 py-1 font-display text-sm font-bold text-secondary-foreground">⏱ {time}s</p>
          )}
        </div>
      )}
      {game.kind === "tap" && <TapStage game={game} onHit={bump} />}
      {game.kind === "rapid" && <RapidStage game={game} onHit={bump} score={score} target={target} />}
      {game.kind === "drag" && <DragStage game={game} onHit={bump} />}
      {game.kind === "timing" && <TimingStage game={game} onHit={bump} onMiss={fail} />}
      {game.kind === "avoid" && <AvoidStage game={game} onHit={fail} />}
      {game.kind === "memory" && <MemoryStage game={game} onWin={succeed} onFail={fail} />}
      {game.kind === "whack" && <WhackStage game={game} onHit={bump} />}
      {game.kind === "match" && <MatchStage game={game} onWin={succeed} />}
      {game.kind === "trace" && <TraceStage game={game} onWin={succeed} onFail={fail} />}
      {game.kind === "balloon" && <BalloonStage game={game} onHit={bump} />}
    </div>
  );
};

/* -------- Tap (잠자리채/손으로 잡기) -------- */
const TapStage = ({ game, onHit }: { game: Minigame; onHit: () => void }) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState({ x: 50, y: 50 });
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null);
  const [catches, setCatches] = useState<{ id: number; x: number; y: number }[]>([]);
  const idRef = useRef(0);

  const move = () => setPos({ x: 10 + Math.random() * 75, y: 10 + Math.random() * 70 });
  useEffect(() => {
    const ms = Math.max(450, 1400 - (game.speed ?? 80) * 6);
    const t = setInterval(move, ms);
    return () => clearInterval(t);
  }, [game.speed]);

  const onPointerMove = (e: React.PointerEvent) => {
    const rect = stageRef.current!.getBoundingClientRect();
    setCursor({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  };

  const tool = game.id === "tap-1" ? "🥅" : "🫳"; // 반딧불=잠자리채, 별똥별=손
  const handleHit = () => {
    onHit();
    const id = idRef.current++;
    setCatches((c) => [...c, { id, x: pos.x, y: pos.y }].slice(-5));
    setTimeout(() => setCatches((c) => c.filter((s) => s.id !== id)), 500);
    move();
  };

  return (
    <div
      ref={stageRef}
      className="relative h-72 w-full overflow-hidden rounded-3xl bg-gradient-mint touch-none"
      onPointerMove={onPointerMove}
      style={{ cursor: "none" }}
    >
      <button
        onClick={handleHit}
        style={{ left: `${pos.x}%`, top: `${pos.y}%`, width: game.size, height: game.size }}
        className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-card text-3xl shadow-pop transition-all active:scale-90 flex items-center justify-center"
        aria-label="대상 잡기"
      >
        {game.emoji}
      </button>
      {/* 잡힘 효과 */}
      {catches.map((c) => (
        <span
          key={c.id}
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-3xl animate-bounce-in"
          style={{ left: `${c.x}%`, top: `${c.y}%` }}
        >
          ✨
        </span>
      ))}
      {/* 커서를 따라오는 도구 */}
      {cursor && (
        <span
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-5xl drop-shadow"
          style={{ left: `${cursor.x}%`, top: `${cursor.y}%`, transform: "translate(-50%, -60%) rotate(-20deg)" }}
        >
          {tool}
        </span>
      )}
    </div>
  );
};

/* -------- Rapid (두근두근 펌프) -------- */
const RapidStage = ({ game, onHit, score, target }: { game: Minigame; onHit: () => void; score: number; target: number }) => {
  const [pressed, setPressed] = useState(false);
  const [puffs, setPuffs] = useState<{ id: number }[]>([]);
  const idRef = useRef(0);
  const isPump = game.id === "rapid-1";

  const handle = () => {
    onHit();
    setPressed(true);
    setTimeout(() => setPressed(false), 110);
    const id = idRef.current++;
    setPuffs((p) => [...p, { id }].slice(-6));
    setTimeout(() => setPuffs((p) => p.filter((x) => x.id !== id)), 700);
  };

  const fill = Math.min(100, (score / target) * 100);

  if (isPump) {
    return (
      <div className="relative flex h-72 flex-col items-center justify-end gap-3 overflow-hidden rounded-3xl bg-gradient-sky p-4">
        {/* 물방울 떠오르기 */}
        <div className="pointer-events-none absolute inset-0">
          {puffs.map((p) => (
            <span
              key={p.id}
              className="absolute left-1/2 bottom-40 -translate-x-1/2 text-2xl"
              style={{ animation: "floatUp 0.7s ease-out forwards" }}
            >
              💧
            </span>
          ))}
        </div>
        {/* 물통 */}
        <div className="relative mx-auto h-44 w-28 overflow-hidden rounded-b-2xl rounded-t-md border-4 border-foreground/70 bg-card/60 shadow-soft">
          {/* 물 */}
          <div
            className="absolute bottom-0 left-0 right-0 transition-all duration-150"
            style={{
              height: `${fill}%`,
              background: "linear-gradient(180deg, hsl(var(--primary) / 0.7), hsl(var(--primary)))",
            }}
          >
            {/* 물결 */}
            <div className="absolute -top-2 left-0 right-0 h-3 rounded-[50%] bg-primary/80" />
          </div>
          <span className="absolute right-1 top-1 rounded-full bg-card/80 px-1.5 py-0.5 text-[10px] font-bold text-foreground">{Math.round(fill)}%</span>
        </div>
        {/* 펌프 */}
        <button
          onPointerDown={handle}
          className="relative flex h-24 w-44 flex-col items-center justify-end"
          aria-label="펌프"
        >
          <div
            className="h-3 w-32 rounded-full bg-foreground shadow-pop"
            style={{ transform: pressed ? "translateY(14px)" : "translateY(0)", transition: "transform 0.1s" }}
          />
          <div
            className="-mt-1 h-12 w-2 bg-foreground"
            style={{ transform: pressed ? "translateY(14px)" : "translateY(0)", transition: "transform 0.1s" }}
          />
          <div className="h-10 w-28 rounded-b-2xl rounded-t-md bg-primary shadow-pop" />
        </button>
        <style>{`@keyframes floatUp { from { transform: translate(-50%, 0); opacity: 1; } to { transform: translate(-50%, -120px); opacity: 0; } }`}</style>
      </div>
    );
  }

  // 북 두드리기 — 가운데 정렬
  return (
    <div className="relative flex h-72 w-full flex-col items-center justify-center gap-4 overflow-hidden rounded-3xl bg-gradient-warm p-4">
      <div className="pointer-events-none absolute inset-0">
        {puffs.map((p) => (
          <span
            key={p.id}
            className="absolute left-1/2 top-1/2 -translate-x-1/2 text-3xl"
            style={{ animation: "floatUp 0.7s ease-out forwards" }}
          >
            🎵
          </span>
        ))}
      </div>
      {/* 진행 게이지 */}
      <div className="relative h-3 w-56 overflow-hidden rounded-full bg-card/60">
        <div className="h-full bg-accent transition-all duration-150" style={{ width: `${fill}%` }} />
      </div>
      {/* 북 + 북채 (중앙) */}
      <button
        onPointerDown={handle}
        className="relative flex h-40 w-40 items-center justify-center"
        aria-label="북 두드리기"
      >
        <div
          className="absolute inset-0 flex items-center justify-center rounded-full bg-sun shadow-pop text-7xl"
          style={{ transform: pressed ? "scale(0.94)" : "scale(1)", transition: "transform 0.1s" }}
        >
          {game.emoji}
        </div>
        <span
          className="absolute -top-2 right-2 text-5xl"
          style={{ transform: pressed ? "translate(6px, 14px) rotate(20deg)" : "translate(0,0) rotate(-15deg)", transition: "transform 0.1s" }}
        >
          🥢
        </span>
      </button>
      <style>{`@keyframes floatUp { from { transform: translate(-50%, 0); opacity: 1; } to { transform: translate(-50%, -120px); opacity: 0; } }`}</style>
    </div>
  );
};

/* -------- Drag (드래그 + 자취 + 바구니) -------- */
const DragStage = ({ game, onHit }: { game: Minigame; onHit: () => void }) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const [items, setItems] = useState(() => Array.from({ length: 4 }, (_, i) => ({ id: i, x: 10 + Math.random() * 75, y: 10 + Math.random() * 50 })));
  const [drag, setDrag] = useState<{ id: number; x: number; y: number } | null>(null);
  const [trail, setTrail] = useState<{ x: number; y: number }[]>([]);
  const [collected, setCollected] = useState<number[]>([]);
  const nextId = useRef(items.length);

  const respawn = (id: number) => {
    setItems((arr) => arr.filter((i) => i.id !== id).concat({ id: nextId.current++, x: 10 + Math.random() * 75, y: 10 + Math.random() * 45 }));
  };

  const onDown = (id: number, e: React.PointerEvent) => {
    const rect = stageRef.current!.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setDrag({ id, x, y });
    setTrail([{ x, y }]);
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onMove = (e: React.PointerEvent) => {
    if (!drag) return;
    const rect = stageRef.current!.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setDrag({ ...drag, x, y });
    setTrail((t) => [...t, { x, y }].slice(-30));
  };
  const onUp = () => {
    if (!drag) return;
    if (drag.y > 72 && drag.x > 32 && drag.x < 68) {
      onHit();
      setCollected((c) => [...c, Date.now()].slice(-8));
      respawn(drag.id);
    }
    setDrag(null);
    setTimeout(() => setTrail([]), 250);
  };

  const stackPositions = [
    { left: 42, bottom: 38 }, { left: 50, bottom: 38 }, { left: 58, bottom: 38 },
    { left: 46, bottom: 50 }, { left: 54, bottom: 50 }, { left: 50, bottom: 62 },
  ];

  const trailPath = trail.length > 1 ? trail.reduce((acc, p, i) => acc + (i === 0 ? `M ${p.x} ${p.y}` : ` L ${p.x} ${p.y}`), "") : "";

  return (
    <div
      ref={stageRef}
      className="relative h-72 w-full overflow-hidden rounded-3xl bg-gradient-sky touch-none"
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={() => { setDrag(null); setTrail([]); }}
    >
      {/* 자취 */}
      {trailPath && (
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full">
          <path d={trailPath} stroke="hsl(var(--accent))" strokeWidth="1.5" fill="none" strokeLinecap="round" opacity="0.8" strokeDasharray="2 2" />
        </svg>
      )}
      {items.map((it) => {
        const isDrag = drag?.id === it.id;
        const x = isDrag ? drag!.x : it.x;
        const y = isDrag ? drag!.y : it.y;
        return (
          <div
            key={it.id}
            onPointerDown={(e) => onDown(it.id, e)}
            style={{ left: `${x}%`, top: `${y}%`, transform: `translate(-50%, -50%) ${isDrag ? "scale(1.2)" : "scale(1)"}`, transition: isDrag ? "none" : "transform 0.15s" }}
            className="absolute cursor-grab text-4xl select-none drop-shadow"
          >
            {game.emoji}
          </div>
        );
      })}
      <div className="absolute bottom-0 left-1/2 h-24 w-40 -translate-x-1/2">
        {collected.slice(-6).map((id, i) => (
          <span
            key={id}
            className="absolute text-2xl animate-bounce-in"
            style={{ left: `${stackPositions[i].left - 26}%`, bottom: stackPositions[i].bottom }}
          >
            {game.emoji}
          </span>
        ))}
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 rounded-2xl bg-card/95 px-7 py-3 text-4xl shadow-soft">🧺</div>
      </div>
      <p className="absolute top-2 left-1/2 -translate-x-1/2 rounded-full bg-card/80 px-3 py-1 text-xs font-bold text-foreground">바구니로 끌어요!</p>
    </div>
  );
};

/* -------- Timing -------- */
const TimingStage = ({ game, onHit, onMiss }: { game: Minigame; onHit: () => void; onMiss: () => void }) => {
  if (game.id === "timing-1") return <ArcheryTiming game={game} onHit={onHit} onMiss={onMiss} />;
  return <RocketPumpTiming game={game} onHit={onHit} onMiss={onMiss} />;
};

/* 활쏘기: 가로/세로 십자선이 움직이고, 정중앙(target)에 가까울수록 성공 */
const ArcheryTiming = ({ game, onHit, onMiss }: { game: Minigame; onHit: () => void; onMiss: () => void }) => {
  const [score, setScore] = useState(0);
  const target = game.target ?? 4;
  const xRef = useRef(0); const yRef = useRef(0);
  const dxRef = useRef(1); const dyRef = useRef(1);
  const [tick, setTick] = useState(0);
  const [arrows, setArrows] = useState<{ id: number; x: number; y: number; ok: boolean }[]>([]);
  const idRef = useRef(0);
  const [flash, setFlash] = useState<"hit" | "miss" | null>(null);

  useEffect(() => {
    const t = setInterval(() => {
      xRef.current += dxRef.current * 1.1;
      yRef.current += dyRef.current * 0.8;
      if (xRef.current > 100) { xRef.current = 100; dxRef.current = -1; }
      if (xRef.current < 0) { xRef.current = 0; dxRef.current = 1; }
      if (yRef.current > 100) { yRef.current = 100; dyRef.current = -1; }
      if (yRef.current < 0) { yRef.current = 0; dyRef.current = 1; }
      setTick((n) => n + 1);
    }, 16);
    return () => clearInterval(t);
  }, []);

  const shoot = () => {
    const x = xRef.current, y = yRef.current;
    const dist = Math.hypot(x - 50, y - 50);
    const ok = dist < 14; // 정중앙 근처
    const id = idRef.current++;
    setArrows((a) => [...a, { id, x, y, ok }]);
    setTimeout(() => setArrows((a) => a.filter((p) => p.id !== id)), 900);
    if (ok) {
      setFlash("hit");
      setTimeout(() => setFlash(null), 200);
      const ns = score + 1;
      setScore(ns);
      if (ns >= target) onHit(); else onHit();
    } else {
      setFlash("miss");
      setTimeout(() => onMiss(), 300);
    }
  };

  return (
    <div className="flex flex-col items-center gap-3 rounded-3xl bg-gradient-warm p-4">
      <p className="font-display text-base font-bold text-foreground">🎯 정중앙에 맞춰요! ({score}/{target})</p>
      <div className="relative h-64 w-64 rounded-full bg-card shadow-soft overflow-hidden">
        {/* 과녁 동심원 */}
        <div className="absolute inset-2 rounded-full bg-secondary" />
        <div className="absolute inset-8 rounded-full bg-card" />
        <div className="absolute inset-16 rounded-full bg-destructive/70" />
        <div className="absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-foreground" />
        {/* 십자선 */}
        <div className="absolute top-0 h-full w-0.5 bg-primary/80" style={{ left: `${xRef.current}%` }} />
        <div className="absolute left-0 w-full h-0.5 bg-primary/80" style={{ top: `${yRef.current}%` }} />
        {/* 화살들 */}
        {arrows.map((a) => (
          <span key={a.id} className="absolute -translate-x-1/2 -translate-y-1/2 text-2xl animate-bounce-in"
            style={{ left: `${a.x}%`, top: `${a.y}%` }}>
            {a.ok ? "🏹" : "❌"}
          </span>
        ))}
        <span style={{ display: "none" }}>{tick}</span>
      </div>
      <button
        onClick={shoot}
        className={`h-14 rounded-2xl px-8 font-display text-xl font-bold shadow-pop active:translate-y-1 active:shadow-none ${
          flash === "hit" ? "bg-accent text-accent-foreground" :
          flash === "miss" ? "bg-destructive text-destructive-foreground" :
          "bg-primary text-primary-foreground"
        }`}
      >
        🏹 발사!
      </button>
    </div>
  );
};

/* 로켓 풍선 펌프: 풍선이 차오르고, 초록존에서 발사해야 OK */
const RocketPumpTiming = ({ game, onHit, onMiss }: { game: Minigame; onHit: () => void; onMiss: () => void }) => {
  const [score, setScore] = useState(0);
  const target = game.target ?? 6;
  const [fill, setFill] = useState(0); // 0..100
  const dirRef = useRef(1);
  const [pressed, setPressed] = useState(false);
  const [flash, setFlash] = useState<"hit" | "miss" | null>(null);
  const [launching, setLaunching] = useState(false);

  useEffect(() => {
    const t = setInterval(() => {
      setFill((f) => {
        let n = f + dirRef.current * 3.2;
        if (n >= 100) { n = 100; dirRef.current = -1; }
        if (n <= 0) { n = 0; dirRef.current = 1; }
        return n;
      });
    }, 16);
    return () => clearInterval(t);
  }, []);

  // 안전존 50~85%
  const SAFE_LO = 50, SAFE_HI = 85;

  const press = () => {
    setPressed(true);
    setTimeout(() => setPressed(false), 120);
    const ok = fill >= SAFE_LO && fill <= SAFE_HI;
    if (ok) {
      setFlash("hit");
      setLaunching(true);
      setTimeout(() => { setFlash(null); setLaunching(false); setFill(0); }, 600);
      const ns = score + 1;
      setScore(ns);
      if (ns >= target) onHit(); else onHit();
    } else {
      setFlash("miss");
      setTimeout(() => onMiss(), 400);
    }
  };

  return (
    <div className="flex flex-col items-center gap-3 rounded-3xl bg-gradient-sky p-4">
      <p className="font-display text-base font-bold text-foreground">💨 바람을 알맞게! ({score}/{target})</p>
      <div className="relative h-56 w-44">
        {/* 풍선/연료 게이지 */}
        <div className="absolute bottom-3 left-1/2 h-44 w-10 -translate-x-1/2 overflow-hidden rounded-full bg-card/80 shadow-soft">
          {/* 초록 안전존 50~85% */}
          <div className="absolute left-0 right-0 bg-accent/50" style={{ bottom: `${SAFE_LO}%`, height: `${SAFE_HI - SAFE_LO}%` }} />
          <div className="absolute bottom-0 left-0 right-0 bg-destructive/70" style={{ height: `${fill}%` }} />
        </div>
        {/* 로켓 */}
        <span
          className="absolute left-1/2 -translate-x-1/2 text-5xl"
          style={{
            bottom: launching ? "200px" : "44px",
            transition: launching ? "bottom 0.6s ease-out" : "none",
          }}
        >
          {game.emoji}
        </span>
      </div>
      <button
        onPointerDown={press}
        className={`h-14 rounded-2xl px-8 font-display text-xl font-bold shadow-pop active:translate-y-1 active:shadow-none transition-transform ${
          flash === "hit" ? "bg-accent text-accent-foreground" :
          flash === "miss" ? "bg-destructive text-destructive-foreground" :
          "bg-primary text-primary-foreground"
        }`}
        style={{ transform: pressed ? "translateY(6px)" : "translateY(0)" }}
      >
        💨 펌프!
      </button>
    </div>
  );
};

/* -------- Avoid -------- */
const AvoidStage = ({ game, onHit }: { game: Minigame; onHit: () => void }) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const playerXRef = useRef(50);
  const [playerX, setPlayerX] = useState(50);
  const itemsRef = useRef<{ id: number; x: number; y: number }[]>([]);
  const [, force] = useState(0);
  const idRef = useRef(0);
  const failedRef = useRef(false);

  useEffect(() => {
    const speedPerMs = ((game.speed ?? 120) / 1000);
    const spawnEvery = 650;
    let lastSpawn = performance.now();
    let lastFrame = performance.now();
    let raf = 0;
    const loop = (now: number) => {
      if (failedRef.current) return;
      const dt = now - lastFrame;
      lastFrame = now;
      if (now - lastSpawn > spawnEvery) {
        itemsRef.current.push({ id: idRef.current++, x: 5 + Math.random() * 90, y: -5 });
        lastSpawn = now;
      }
      const next: typeof itemsRef.current = [];
      const px = playerXRef.current;
      for (const it of itemsRef.current) {
        const ny = it.y + speedPerMs * dt;
        if (ny > 100) continue;
        if (ny > 80 && ny < 96 && Math.abs(it.x - px) < 9) {
          failedRef.current = true;
          onHit();
          itemsRef.current = [];
          force((n) => n + 1);
          return;
        }
        next.push({ ...it, y: ny });
      }
      itemsRef.current = next;
      force((n) => n + 1);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [game.speed, onHit]);

  const move = (e: React.PointerEvent) => {
    const rect = stageRef.current!.getBoundingClientRect();
    const x = Math.max(5, Math.min(95, ((e.clientX - rect.left) / rect.width) * 100));
    playerXRef.current = x;
    setPlayerX(x);
  };

  return (
    <div
      ref={stageRef}
      className="relative h-80 w-full overflow-hidden rounded-3xl bg-gradient-sky touch-none"
      onPointerMove={move}
      onPointerDown={move}
    >
      {itemsRef.current.map((it) => (
        <div key={it.id} className="absolute -translate-x-1/2 text-3xl drop-shadow" style={{ left: `${it.x}%`, top: `${it.y}%`, willChange: "transform" }}>
          {game.emoji}
        </div>
      ))}
      <div className="absolute bottom-2 -translate-x-1/2 text-4xl flex flex-col items-center leading-none" style={{ left: `${playerX}%`, willChange: "transform" }}>
        <span className="text-3xl -mb-2">{game.id === "avoid-1" ? "🛡️" : "☂️"}</span>
        <span>🧒</span>
      </div>
      <p className="absolute top-2 left-1/2 -translate-x-1/2 rounded-full bg-card/80 px-3 py-1 text-xs font-bold text-foreground">손가락으로 움직여요!</p>
    </div>
  );
};

/* -------- Memory -------- */
const MemoryStage = ({ game, onWin, onFail }: { game: Minigame; onWin: () => void; onFail: () => void }) => {
  const len = game.sequence ?? 4;
  const grid = game.grid ?? 4;
  const [seq] = useState(() => Array.from({ length: len }, () => Math.floor(Math.random() * grid)));
  const [showIdx, setShowIdx] = useState(-1);
  const [phase, setPhase] = useState<"show" | "input">("show");
  const [step, setStep] = useState(0);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    if (phase !== "show") return;
    let i = 0;
    setShowIdx(-1);
    const t = setInterval(() => {
      if (i >= seq.length) {
        clearInterval(t);
        setShowIdx(-1);
        setPhase("input");
        return;
      }
      setShowIdx(seq[i]);
      setTimeout(() => setShowIdx(-1), 400);
      i++;
    }, 700);
    return () => clearInterval(t);
  }, [phase, seq]);

  const press = (i: number) => {
    if (phase !== "input") return;
    setActive(i);
    setTimeout(() => setActive(null), 200);
    if (seq[step] !== i) return onFail();
    if (step + 1 >= seq.length) return onWin();
    setStep(step + 1);
  };

  const colors = ["bg-primary", "bg-accent", "bg-sun", "bg-clue", "bg-secondary", "bg-destructive"];
  const isStarMode = game.id === "memory-2";
  const starEmojis = ["⭐", "🌟", "✨", "💫", "🌠", "🌙"];

  return (
    <div className="flex flex-col items-center gap-3 rounded-3xl bg-gradient-mint p-4">
      <p className="font-display text-base font-bold text-foreground">
        {phase === "show" ? `${game.emoji} 순서를 잘 봐요!` : `따라 누르세요 (${step + 1}/${seq.length})`}
      </p>
      <div className={`grid w-full max-w-xs gap-2 ${grid === 4 ? "grid-cols-2" : "grid-cols-3"}`}>
        {Array.from({ length: grid }).map((_, i) => {
          const isOn = showIdx === i || active === i;
          if (isStarMode) {
            return (
              <button
                key={i}
                onClick={() => press(i)}
                className={`aspect-square rounded-2xl bg-card/80 shadow-pop transition-all flex items-center justify-center text-4xl ${isOn ? "scale-110 bg-sun/40 ring-4 ring-sun" : "opacity-80"}`}
                aria-label={`별 ${i + 1}`}
              >
                {starEmojis[i % starEmojis.length]}
              </button>
            );
          }
          return (
            <button
              key={i}
              onClick={() => press(i)}
              className={`aspect-square rounded-2xl ${colors[i % colors.length]} shadow-pop transition-all ${isOn ? "scale-110 brightness-125" : "opacity-70"}`}
              aria-label={`버튼 ${i + 1}`}
            />
          );
        })}
      </div>
    </div>
  );
};

/* -------- Whack (망치/뜰채 효과) -------- */
const WhackStage = ({ game, onHit }: { game: Minigame; onHit: () => void }) => {
  const grid = game.grid ?? 9;
  const [active, setActive] = useState(-1);
  const [hitFx, setHitFx] = useState<{ idx: number; id: number } | null>(null);
  const cols = Math.sqrt(grid) === Math.floor(Math.sqrt(grid)) ? Math.sqrt(grid) : 3;
  const isFrog = game.id === "whack-2";
  const tool = isFrog ? "🥢" : "🔨"; // 두더지=망치, 개구리=뜰채(국자대용)
  const toolEmoji = isFrog ? "🥍" : "🔨";

  useEffect(() => {
    const t = setInterval(() => {
      setActive(Math.floor(Math.random() * grid));
    }, 750);
    return () => clearInterval(t);
  }, [grid]);

  const tap = (i: number) => {
    if (i === active) {
      onHit();
      setHitFx({ idx: i, id: Date.now() });
      setActive(-1);
      setTimeout(() => setHitFx(null), 350);
    }
  };

  return (
    <div className="rounded-3xl bg-gradient-warm p-4">
      <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {Array.from({ length: grid }).map((_, i) => {
          const showFx = hitFx?.idx === i;
          return (
            <button
              key={i}
              onClick={() => tap(i)}
              className="relative aspect-square rounded-2xl bg-card/80 text-4xl shadow-pop active:scale-95 flex items-center justify-center overflow-hidden"
              aria-label="구멍"
            >
              {active === i ? game.emoji : (isFrog ? "🪷" : "🕳")}
              {showFx && (
                <>
                  <span
                    className="pointer-events-none absolute inset-0 flex items-center justify-center text-5xl"
                    style={{ animation: isFrog ? "scoopFx 0.35s ease-out" : "smashFx 0.3s ease-out" }}
                  >
                    {toolEmoji}
                  </span>
                  <span className="pointer-events-none absolute inset-0 flex items-center justify-center text-2xl animate-bounce-in">
                    💥
                  </span>
                </>
              )}
            </button>
          );
        })}
      </div>
      <p className="mt-2 text-center text-xs font-bold text-muted-foreground">{tool} {isFrog ? "뜰채로 떠요!" : "망치로 때려요!"}</p>
      <style>{`
        @keyframes smashFx { 0% { transform: translateY(-30px) rotate(-30deg); } 60% { transform: translateY(0) rotate(10deg); } 100% { transform: translateY(0) rotate(0deg); opacity: 0; } }
        @keyframes scoopFx { 0% { transform: translateY(20px) rotate(20deg); } 60% { transform: translateY(-10px) rotate(-10deg); } 100% { transform: translateY(-20px) rotate(0deg); opacity: 0; } }
      `}</style>
    </div>
  );
};

/* -------- Match -------- */
const MATCH_FRUIT = ["🍓", "🍌", "🍇", "🍉", "🍊", "🍑", "🥝", "🍒"];
const MATCH_ANIMAL = ["🐰", "🐶", "🐱", "🐼", "🦊", "🐻", "🐯", "🐵", "🐸", "🐷", "🐔", "🐮"];
const MatchStage = ({ game, onWin }: { game: Minigame; onWin: () => void }) => {
  const cardCount = game.grid ?? 8;
  const pairs = cardCount / 2;
  const pool = game.id === "match-2" ? MATCH_ANIMAL : MATCH_FRUIT;
  const [cards] = useState(() => {
    const picks = pool.slice(0, pairs);
    const arr = [...picks, ...picks].map((e, i) => ({ id: i, emoji: e }));
    return arr.sort(() => Math.random() - 0.5);
  });
  const [flipped, setFlipped] = useState<number[]>([]);
  const [matched, setMatched] = useState<Set<number>>(new Set());
  const lock = useRef(false);

  const flip = (i: number) => {
    if (lock.current || flipped.includes(i) || matched.has(i)) return;
    const next = [...flipped, i];
    setFlipped(next);
    if (next.length === 2) {
      lock.current = true;
      const [a, b] = next;
      if (cards[a].emoji === cards[b].emoji) {
        setTimeout(() => {
          setMatched((m) => {
            const nm = new Set(m); nm.add(a); nm.add(b);
            if (nm.size === cards.length) onWin();
            return nm;
          });
          setFlipped([]);
          lock.current = false;
        }, 400);
      } else {
        setTimeout(() => { setFlipped([]); lock.current = false; }, 700);
      }
    }
  };

  const cols = cardCount <= 8 ? 4 : 4;
  return (
    <div className="rounded-3xl bg-gradient-mint p-4">
      <p className="mb-2 text-center font-display text-sm font-bold text-foreground">{game.emoji} 같은 짝을 찾아요</p>
      <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
        {cards.map((c, i) => {
          const show = flipped.includes(i) || matched.has(i);
          return (
            <button
              key={c.id}
              onClick={() => flip(i)}
              className={`aspect-square rounded-2xl text-3xl shadow-pop active:scale-95 flex items-center justify-center transition-all ${show ? "bg-card" : "bg-primary"}`}
              aria-label="카드"
            >
              {show ? c.emoji : "❔"}
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* -------- Trace (난이도 ↑ : 더 굽은 곡선 + 좁은 허용 폭) -------- */
const TraceStage = ({ game, onWin, onFail }: { game: Minigame; onWin: () => void; onFail: () => void }) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState(false);
  const PAD = 6;
  const SPAN = 100 - PAD * 2;
  const isStar = game.id === "trace-2";
  // 진폭을 줄여 곡선이 50±amp 범위를 넘지 않게 (세로 경계 안전)
  const amp = isStar ? 14 : 12;
  const freq = isStar ? 2 : 1.5;
  const tolerance = isStar ? 13 : 14;

  const yAt = (xPct: number) => {
    const t = (xPct - PAD) / SPAN;
    return 50 + Math.sin(t * Math.PI * 2 * freq) * amp + Math.sin(t * Math.PI * 2 * (freq + 1)) * (amp / 4);
  };

  const onMove = (e: React.PointerEvent) => {
    if (!active) return;
    const rect = stageRef.current!.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    if (x < PAD - 2 || x > 100 - PAD + 2) return;
    if (Math.abs(y - yAt(x)) > tolerance) {
      setActive(false);
      onFail();
      return;
    }
    const p = Math.max(progress, Math.min(1, (x - PAD) / SPAN));
    setProgress(p);
    if (p >= 0.98) onWin();
  };

  const start = (e: React.PointerEvent) => {
    const rect = stageRef.current!.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    if (x >= 0 && x < PAD + 12) { setActive(true); setProgress(0); }
  };

  const d = (() => {
    let s = `M ${PAD} ${yAt(PAD)}`;
    for (let x = PAD; x <= 100 - PAD; x += 1) s += ` L ${x} ${yAt(x)}`;
    return s;
  })();

  const charX = PAD + progress * SPAN;
  return (
    <div
      ref={stageRef}
      className="relative h-72 w-full overflow-hidden rounded-3xl bg-gradient-sky touch-none"
      onPointerDown={start}
      onPointerMove={onMove}
      onPointerUp={() => setActive(false)}
      onPointerCancel={() => setActive(false)}
    >
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
        <path d={d} stroke="hsl(var(--card))" strokeWidth={tolerance * 1.2} fill="none" strokeLinecap="round" opacity="0.85" />
        <path d={d} stroke="hsl(var(--accent))" strokeWidth="2.5" fill="none" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - progress} />
      </svg>
      <div className="absolute -translate-x-1/2 -translate-y-1/2 text-3xl drop-shadow" style={{ left: `${PAD}%`, top: `${yAt(PAD)}%` }}>🚩</div>
      <div className="absolute -translate-x-1/2 -translate-y-1/2 text-3xl drop-shadow" style={{ left: `${100 - PAD}%`, top: `${yAt(100 - PAD)}%` }}>🏁</div>
      <div className="absolute -translate-x-1/2 -translate-y-1/2 text-3xl drop-shadow transition-transform" style={{ left: `${charX}%`, top: `${yAt(charX)}%` }}>{game.emoji}</div>
      <p className="absolute top-2 left-1/2 -translate-x-1/2 rounded-full bg-card/85 px-3 py-1 text-xs font-bold text-foreground">🚩에서 시작해 길을 따라가요!</p>
    </div>
  );
};

/* -------- Balloon (좌측 라인 버그 픽스) -------- */
const BalloonStage = ({ game, onHit }: { game: Minigame; onHit: () => void }) => {
  const [items, setItems] = useState<{ id: number; x: number; y: number }[]>([]);
  const [pops, setPops] = useState<{ id: number; x: number; y: number }[]>([]);
  const idRef = useRef(0);
  const popIdRef = useRef(0);
  useEffect(() => {
    const ms = Math.max(350, 1500 - (game.speed ?? 90) * 7);
    const t = setInterval(() => {
      setItems((arr) => [...arr, { id: idRef.current++, x: 8 + Math.random() * 84, y: 8 + Math.random() * 80 }].slice(-6));
    }, ms);
    return () => clearInterval(t);
  }, [game.speed]);
  const pop = (id: number, x: number, y: number) => {
    onHit();
    setItems((arr) => arr.filter((b) => b.id !== id));
    const pid = popIdRef.current++;
    setPops((p) => [...p, { id: pid, x, y }]);
    setTimeout(() => setPops((p) => p.filter((x) => x.id !== pid)), 400);
  };
  return (
    <div className="relative h-72 w-full overflow-hidden rounded-3xl bg-gradient-warm">
      {items.map((b) => (
        <button
          key={b.id}
          onClick={() => pop(b.id, b.x, b.y)}
          style={{
            left: `${b.x}%`,
            top: `${b.y}%`,
            background: "transparent",
            border: "none",
            outline: "none",
            padding: 0,
            lineHeight: 1,
            WebkitTapHighlightColor: "transparent",
          }}
          className="absolute -translate-x-1/2 -translate-y-1/2 text-4xl animate-bounce-in select-none"
          aria-label="풍선 터뜨리기"
        >
          {game.emoji}
        </button>
      ))}
      {pops.map((p) => (
        <span
          key={p.id}
          className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-4xl animate-bounce-in"
          style={{ left: `${p.x}%`, top: `${p.y}%` }}
        >
          💥
        </span>
      ))}
    </div>
  );
};

/* -------- Modal wrapper -------- */
export const MinigameModal = ({ game, onClose, onDone }: { game: Minigame; onClose: () => void; onDone: (ok: boolean, score?: number) => void }) => {
  const { user, guest } = useAuth();
  const handleDone = (ok: boolean, score?: number) => {
    if (typeof score === "number" && score > 0) {
      submitScore(game.id, score, { userId: user?.id, guest });
    }
    onDone(ok, score);
  };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog">
      <button className="absolute inset-0 bg-foreground/40 backdrop-blur-sm" onClick={onClose} aria-label="닫기" />
      <div className="relative w-full max-w-md rounded-3xl bg-card p-5 shadow-soft animate-bounce-in">
        <div className="mb-3 flex items-start justify-between">
          <div>
            <p className="font-display text-xl font-bold text-foreground">{game.title}</p>
            <p className="text-xs text-muted-foreground">{game.desc}</p>
          </div>
          <button onClick={onClose} className="rounded-full bg-muted p-2 text-muted-foreground" aria-label="닫기"><X size={18} /></button>
        </div>
        <MinigamePlayer game={game} onDone={handleDone} />
      </div>
    </div>
  );
};
