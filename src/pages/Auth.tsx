import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { enterGuestMode } from "@/lib/guest";
import detective from "@/assets/detective.png";
import bg from "@/assets/bg-meadow.jpg";

const schema = z.object({
  email: z.string().email("올바른 이메일을 입력해주세요").max(120),
  password: z.string().min(6, "비밀번호는 6자 이상").max(72),
});

const Auth = () => {
  const nav = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schema.safeParse({ email, password });
    if (!parsed.success) return toast.error(parsed.error.issues[0].message);
    setBusy(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin },
        });
        if (error) throw error;
        toast.success("가입 완료! 자동 로그인됩니다");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }
      nav("/setup");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "오류가 발생했어요");
    } finally {
      setBusy(false);
    }
  };

  const guest = () => {
    enterGuestMode();
    nav("/setup");
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden">
      <img src={bg} alt="" className="absolute inset-0 h-full w-full object-cover" width={1536} height={1024} />
      <div className="absolute inset-0 bg-gradient-to-b from-background/40 to-background/80" />

      <div className="relative z-10 mx-auto flex min-h-screen max-w-md flex-col items-center px-6 py-10">
        <img src={detective} alt="꼬마 탐정" width={140} height={140} className="h-32 w-32 animate-float drop-shadow-md" />
        <h1 className="mt-2 font-display text-4xl font-bold text-foreground">꼬마 탐정단</h1>
        <p className="mb-6 text-sm font-semibold text-muted-foreground">수학으로 범인을 잡아라!</p>

        <form onSubmit={submit} className="w-full space-y-3 rounded-3xl bg-card/90 p-5 shadow-soft backdrop-blur">
          <div className="flex gap-2">
            <button type="button" onClick={() => setMode("signin")} className={`flex-1 rounded-xl py-2 font-display text-lg font-bold ${mode === "signin" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>로그인</button>
            <button type="button" onClick={() => setMode("signup")} className={`flex-1 rounded-xl py-2 font-display text-lg font-bold ${mode === "signup" ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>회원가입</button>
          </div>
          <Input type="email" placeholder="이메일" value={email} onChange={(e) => setEmail(e.target.value)} className="h-12 rounded-xl bg-background text-base" />
          <Input type="password" placeholder="비밀번호 (6자 이상)" value={password} onChange={(e) => setPassword(e.target.value)} className="h-12 rounded-xl bg-background text-base" />
          <Button type="submit" disabled={busy} className="h-12 w-full rounded-xl bg-accent font-display text-xl font-bold text-accent-foreground shadow-pop hover:bg-accent active:translate-y-1 active:shadow-none">
            {mode === "signin" ? "로그인하기" : "가입하기"}
          </Button>
        </form>

        <div className="my-4 flex w-full items-center gap-3">
          <div className="h-px flex-1 bg-border" />
          <span className="text-xs font-bold text-muted-foreground">또는</span>
          <div className="h-px flex-1 bg-border" />
        </div>

        <button onClick={guest} className="text-sm font-bold text-foreground underline-offset-4 hover:underline">
          🎮 게스트로 바로 시작하기
        </button>
      </div>
    </div>
  );
};

export default Auth;
