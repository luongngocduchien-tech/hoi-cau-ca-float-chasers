CREATE TYPE public.app_role AS ENUM ('admin');

CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Members read their own roles" ON public.user_roles FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

CREATE TABLE public.lakes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  capacity integer NOT NULL DEFAULT 12500,
  stocked integer NOT NULL DEFAULT 0,
  enabled boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0
);
GRANT SELECT ON public.lakes TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.lakes TO authenticated;
GRANT ALL ON public.lakes TO service_role;
ALTER TABLE public.lakes ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Everyone reads lakes" ON public.lakes FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins manage lakes" ON public.lakes FOR ALL TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')))
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));

CREATE TABLE public.fish_species (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  min_kg numeric(6,2) NOT NULL DEFAULT 0.2,
  max_kg numeric(6,2) NOT NULL DEFAULT 1.2,
  price integer NOT NULL DEFAULT 45,
  power numeric(4,2) NOT NULL DEFAULT 0.8,
  chance integer NOT NULL DEFAULT 10,
  points integer NOT NULL DEFAULT 1,
  enabled boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0
);
GRANT SELECT ON public.fish_species TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.fish_species TO authenticated;
GRANT ALL ON public.fish_species TO service_role;
ALTER TABLE public.fish_species ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Everyone reads fish species" ON public.fish_species FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins manage fish species" ON public.fish_species FOR ALL TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')))
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));

CREATE TABLE public.tackle_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slot text NOT NULL CHECK (slot IN ('rod','line','float','bait','hook','sinker','net','accessory')),
  name text NOT NULL,
  price integer NOT NULL DEFAULT 0,
  blurb text NOT NULL DEFAULT '',
  progress_rate numeric(4,2) NOT NULL DEFAULT 1,
  tension_rate numeric(4,2) NOT NULL DEFAULT 1,
  bite_window numeric(4,2) NOT NULL DEFAULT 1.4,
  rare_boost numeric(4,2) NOT NULL DEFAULT 0,
  enabled boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0
);
GRANT SELECT ON public.tackle_items TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.tackle_items TO authenticated;
GRANT ALL ON public.tackle_items TO service_role;
ALTER TABLE public.tackle_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Everyone reads tackle" ON public.tackle_items FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins manage tackle" ON public.tackle_items FOR ALL TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')))
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));

ALTER TABLE public.player_state ADD COLUMN equipped jsonb NOT NULL DEFAULT '{}'::jsonb;
COMMENT ON COLUMN public.player_state.equipped_rod IS 'DEPRECATED: đã chuyển vào cột equipped';
COMMENT ON COLUMN public.player_state.equipped_line IS 'DEPRECATED: đã chuyển vào cột equipped';
COMMENT ON COLUMN public.player_state.equipped_float IS 'DEPRECATED: đã chuyển vào cột equipped';
COMMENT ON COLUMN public.player_state.equipped_bait IS 'DEPRECATED: đã chuyển vào cột equipped';