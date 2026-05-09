-- 1) coins on profiles
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS coins integer NOT NULL DEFAULT 0;

-- 2) Allow public read of profile nickname/character for ranking display
DROP POLICY IF EXISTS "Public can view profile display info" ON public.profiles;
CREATE POLICY "Public can view profile display info"
  ON public.profiles FOR SELECT
  USING (true);

-- 3) episode_progress
CREATE TABLE IF NOT EXISTS public.episode_progress (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  episode_id text NOT NULL,
  cleared boolean NOT NULL DEFAULT false,
  best_correct integer NOT NULL DEFAULT 0,
  difficulty integer NOT NULL DEFAULT 1,
  cleared_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, episode_id)
);
ALTER TABLE public.episode_progress ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "own_select_progress" ON public.episode_progress;
CREATE POLICY "own_select_progress" ON public.episode_progress FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "own_insert_progress" ON public.episode_progress;
CREATE POLICY "own_insert_progress" ON public.episode_progress FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "own_update_progress" ON public.episode_progress;
CREATE POLICY "own_update_progress" ON public.episode_progress FOR UPDATE USING (auth.uid() = user_id);

-- 4) inventory
CREATE TABLE IF NOT EXISTS public.inventory (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  item_id text NOT NULL,
  equipped boolean NOT NULL DEFAULT false,
  acquired_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, item_id)
);
ALTER TABLE public.inventory ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "own_select_inv" ON public.inventory;
CREATE POLICY "own_select_inv" ON public.inventory FOR SELECT USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "own_insert_inv" ON public.inventory;
CREATE POLICY "own_insert_inv" ON public.inventory FOR INSERT WITH CHECK (auth.uid() = user_id);
DROP POLICY IF EXISTS "own_update_inv" ON public.inventory;
CREATE POLICY "own_update_inv" ON public.inventory FOR UPDATE USING (auth.uid() = user_id);
DROP POLICY IF EXISTS "own_delete_inv" ON public.inventory;
CREATE POLICY "own_delete_inv" ON public.inventory FOR DELETE USING (auth.uid() = user_id);

-- 5) minigame_scores (public leaderboard)
CREATE TABLE IF NOT EXISTS public.minigame_scores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  game_id text NOT NULL,
  score integer NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.minigame_scores ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_select_scores" ON public.minigame_scores;
CREATE POLICY "public_select_scores" ON public.minigame_scores FOR SELECT USING (true);
DROP POLICY IF EXISTS "own_insert_scores" ON public.minigame_scores;
CREATE POLICY "own_insert_scores" ON public.minigame_scores FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_minigame_scores_game_score ON public.minigame_scores (game_id, score DESC);
CREATE INDEX IF NOT EXISTS idx_minigame_scores_user ON public.minigame_scores (user_id);
CREATE INDEX IF NOT EXISTS idx_episode_progress_user ON public.episode_progress (user_id);
CREATE INDEX IF NOT EXISTS idx_inventory_user ON public.inventory (user_id);

-- updated_at triggers reuse existing function if exists; create one if not
CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_episode_progress_touch ON public.episode_progress;
CREATE TRIGGER trg_episode_progress_touch
BEFORE UPDATE ON public.episode_progress
FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();