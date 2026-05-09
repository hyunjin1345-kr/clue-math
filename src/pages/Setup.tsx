import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { CHARACTERS } from "@/data/characters";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { getGuestProfile, setGuestProfile, exitGuestMode } from "@/lib/guest";
import { toast } from "sonner";
import { z } from "zod";
import { getDifficulty, setDifficulty, type Difficulty } from "@/lib/difficulty";
import { Home, LogOut } from "lucide-react";

const schema = z.object({
  nickname: z.string().trim().min(1, "닉네임을 입력해주세요").max(20),
  age: z.number().int().min(3).max(15),
  characterId: z.string().min(1, "캐릭터를 선택해주세요"),
});

const LEVELS: { value: Difficulty; label: string; desc: string }[] = [
  { value: 1, label: "1단계", desc: "더하기" },
  { value: 2, label: "2단계", desc: "더하기 / 빼기" },
  { value: 3, label: "3단계", desc: "더하기 / 빼기 / 곱하기" },
];

const Setup = () => {
  const nav = useNavigate();
  const { user, guest, loading } = useAuth();
  const [nickname, setNickname] = useState("");
  const [age, setAge] = useState<number | "">("");
  const [characterId, setCharacterId] = useState("");
  const [level, setLevel] = useState<Difficulty>(1);
  const [busy, setBusy] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    if (!loading && !user && !guest) nav("/auth");
  }, [loading, user, guest, nav]);

  // Preload existing profile so info isn't reset
  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLevel(getDifficulty());
      if (user) {
        const { data } = await supabase
          .from("profiles")
          .select("nickname, age, character_id")
          .eq("id", user.id)
          .maybeSingle();
        if (!mounted) return;
        if (data) {
          if (data.nickname) setNickname(data.nickname);
          if (data.age != null) setAge(data.age);
          if (data.character_id) setCharacterId(data.character_id);
        }
      } else if (guest) {
        const g = getGuestProfile();
        if (!mounted) return;
        if (g) {
          setNickname(g.nickname);
          setAge(g.age);
          setCharacterId(g.characterId);
        }
      }
      if (mounted) setHydrated(true);
    };
    if (!loading) load();
    return () => { mounted = false; };
  }, [user, guest, loading]);

  const save = async () => {
    const parsed = schema.safeParse({ nickname, age: Number(age), characterId });
    if (!parsed.success) return toast.error(parsed.error.issues[0].message);
    setBusy(true);
    try {
      if (user) {
        const { error } = await supabase
          .from("profiles")
          .update({ nickname: parsed.data.nickname, age: parsed.data.age, character_id: parsed.data.characterId, updated_at: new Date().toISOString() })
          .eq("id", user.id);
        if (error) throw error;
      } else {
        setGuestProfile({ nickname: parsed.data.nickname, age: parsed.data.age, characterId: parsed.data.characterId });
      }
      setDifficulty(level);
      toast.success("저장되었어요!");
      nav("/");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "저장 실패");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-gradient-sky px-5 py-8">
      <div className="mx-auto max-w-2xl">
        <div className="mb-3 flex items-center justify-between">
          <button
            onClick={() => nav("/")}
            className="flex items-center gap-1.5 rounded-full bg-card/85 px-3 py-1.5 text-xs font-bold text-foreground shadow-soft"
          >
            <Home size={14} /> 마을로
          </button>
          <button
            onClick={async () => {
              if (user) await supabase.auth.signOut();
              if (guest) exitGuestMode();
              toast.success("로그아웃 되었어요");
              nav("/auth");
            }}
            className="flex items-center gap-1.5 rounded-full bg-destructive/90 px-3 py-1.5 text-xs font-bold text-destructive-foreground shadow-soft"
          >
            <LogOut size={14} /> {guest ? "게스트 종료" : "로그아웃"}
          </button>
        </div>
        {!hydrated && <p className="mb-2 text-center text-xs text-muted-foreground">불러오는 중…</p>}

        <h1 className="mb-1 text-center font-display text-3xl font-bold text-foreground">탐정 정보</h1>
        <p className="mb-6 text-center text-sm font-semibold text-muted-foreground">바꾸고 싶은 부분만 수정하세요</p>

        <section className="mb-5 rounded-3xl bg-card/90 p-4 shadow-soft">
          <label className="mb-2 block font-display text-lg font-bold text-foreground">닉네임</label>
          <Input value={nickname} onChange={(e) => setNickname(e.target.value)} placeholder="예: 똑똑이" className="h-12 rounded-xl text-base" />
          <label className="mb-2 mt-4 block font-display text-lg font-bold text-foreground">나이</label>
          <Input type="number" inputMode="numeric" value={age} onChange={(e) => setAge(e.target.value ? Number(e.target.value) : "")} placeholder="3 ~ 15" className="h-12 rounded-xl text-base" />
        </section>

        <section className="mb-5 rounded-3xl bg-card/90 p-4 shadow-soft">
          <h2 className="mb-3 font-display text-lg font-bold text-foreground">수학 난이도</h2>
          <div className="grid grid-cols-3 gap-2">
            {LEVELS.map((l) => {
              const sel = level === l.value;
              return (
                <button
                  key={l.value}
                  onClick={() => setLevel(l.value)}
                  className={`rounded-2xl border-4 p-3 text-center transition-all ${sel ? "border-accent bg-accent/30 scale-105" : "border-transparent bg-muted/40 hover:bg-muted"}`}
                >
                  <p className="font-display text-base font-bold text-foreground">{l.label}</p>
                  <p className="text-[11px] text-muted-foreground leading-tight">{l.desc}</p>
                </button>
              );
            })}
          </div>
        </section>

        <section className="mb-5 rounded-3xl bg-card/90 p-4 shadow-soft">
          <h2 className="mb-3 font-display text-lg font-bold text-foreground">캐릭터 선택</h2>
          <div className="grid grid-cols-3 gap-3">
            {CHARACTERS.map((c) => {
              const sel = characterId === c.id;
              return (
                <button
                  key={c.id}
                  onClick={() => setCharacterId(c.id)}
                  className={`flex flex-col items-center rounded-2xl border-4 p-2 transition-all ${sel ? "border-accent bg-accent/30 scale-105" : "border-transparent bg-muted/40 hover:bg-muted"}`}
                >
                  <img src={c.img} alt={c.name} width={100} height={100} loading="lazy" className="h-20 w-20 object-contain" />
                  <p className="mt-1 font-display text-sm font-bold text-foreground leading-tight">{c.name}</p>
                  <p className="text-[10px] text-muted-foreground leading-tight">{c.desc}</p>
                </button>
              );
            })}
          </div>
        </section>

        <Button onClick={save} disabled={busy} className="h-14 w-full rounded-2xl bg-accent font-display text-2xl font-bold text-accent-foreground shadow-pop hover:bg-accent active:translate-y-1 active:shadow-none">
          저장하기 ✅
        </Button>
      </div>
    </div>
  );
};

export default Setup;
