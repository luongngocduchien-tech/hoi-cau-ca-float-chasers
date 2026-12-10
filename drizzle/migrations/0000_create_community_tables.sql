CREATE TABLE public.chat_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  display_name text NOT NULL,
  body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX chat_messages_created_at_idx ON public.chat_messages (created_at DESC);
GRANT SELECT ON public.chat_messages TO anon, authenticated;
GRANT INSERT ON public.chat_messages TO authenticated;
GRANT ALL ON public.chat_messages TO service_role;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Everyone can read chat" ON public.chat_messages FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Members post their own messages" ON public.chat_messages FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = user_id);

CREATE TABLE public.catches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  display_name text NOT NULL,
  fish_name text NOT NULL,
  kg numeric(6,2) NOT NULL,
  value integer NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX catches_kg_idx ON public.catches (kg DESC);
CREATE INDEX catches_created_at_idx ON public.catches (created_at DESC);
GRANT SELECT ON public.catches TO anon, authenticated;
GRANT INSERT ON public.catches TO authenticated;
GRANT ALL ON public.catches TO service_role;
ALTER TABLE public.catches ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Everyone can read the leaderboard" ON public.catches FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Members log their own catches" ON public.catches FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = user_id);

CREATE TABLE public.player_state (
  user_id uuid PRIMARY KEY,
  money integer NOT NULL DEFAULT 500,
  owned_gear text[] NOT NULL DEFAULT ARRAY['rod_tre', 'line_truc15', 'float_nano12', 'bait_com'],
  equipped_rod text NOT NULL DEFAULT 'rod_tre',
  equipped_line text NOT NULL DEFAULT 'line_truc15',
  equipped_float text NOT NULL DEFAULT 'float_nano12',
  equipped_bait text NOT NULL DEFAULT 'bait_com',
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.player_state TO authenticated;
GRANT ALL ON public.player_state TO service_role;
ALTER TABLE public.player_state ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners read their own bag" ON public.player_state FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);
CREATE POLICY "Owners create their own bag" ON public.player_state FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = user_id);
CREATE POLICY "Owners update their own bag" ON public.player_state FOR UPDATE TO authenticated USING ((select auth.uid()) = user_id) WITH CHECK ((select auth.uid()) = user_id);

ALTER PUBLICATION supabase_realtime ADD TABLE public.chat_messages;
ALTER PUBLICATION supabase_realtime ADD TABLE public.catches;