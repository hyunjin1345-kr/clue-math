import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "./useAuth";
import { getGuestProfile } from "@/lib/guest";

export type ProfileLike = {
  nickname: string | null;
  age: number | null;
  character_id: string | null;
};

export const useProfile = () => {
  const { user, guest } = useAuth();
  const [profile, setProfile] = useState<ProfileLike | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      if (user) {
        const { data } = await supabase.from("profiles").select("nickname, age, character_id").eq("id", user.id).maybeSingle();
        if (mounted) setProfile(data ?? { nickname: null, age: null, character_id: null });
      } else if (guest) {
        const g = getGuestProfile();
        if (mounted) setProfile(g ? { nickname: g.nickname, age: g.age, character_id: g.characterId } : null);
      } else {
        if (mounted) setProfile(null);
      }
      if (mounted) setLoading(false);
    };
    load();
    return () => { mounted = false; };
  }, [user, guest]);

  return { profile, loading };
};
