import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";

const Index = () => {
  const nav = useNavigate();
  const { loading, user, guest } = useAuth();
  const { profile, loading: pLoading } = useProfile();

  useEffect(() => {
    if (loading || pLoading) return;
    if (!user && !guest) { nav("/auth", { replace: true }); return; }
    if (!profile?.nickname || !profile?.character_id) { nav("/setup", { replace: true }); return; }
    nav("/hub", { replace: true });
  }, [loading, pLoading, user, guest, profile, nav]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-sky">
      <p className="font-display text-2xl font-bold text-foreground animate-float">불러오는 중...</p>
    </div>
  );
};

export default Index;
