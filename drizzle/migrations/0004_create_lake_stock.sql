CREATE TABLE public.lake_stock (
  lake_id uuid NOT NULL REFERENCES public.lakes(id) ON DELETE CASCADE,
  species_id uuid NOT NULL REFERENCES public.fish_species(id) ON DELETE CASCADE,
  quantity integer NOT NULL DEFAULT 0,
  PRIMARY KEY (lake_id, species_id)
);
CREATE INDEX lake_stock_species_id_idx ON public.lake_stock (species_id);
GRANT SELECT ON public.lake_stock TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.lake_stock TO authenticated;
GRANT ALL ON public.lake_stock TO service_role;
ALTER TABLE public.lake_stock ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Everyone reads lake stock" ON public.lake_stock FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admins insert lake stock" ON public.lake_stock FOR INSERT TO authenticated
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins update lake stock" ON public.lake_stock FOR UPDATE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')))
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins delete lake stock" ON public.lake_stock FOR DELETE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')));

INSERT INTO public.lake_stock (lake_id, species_id, quantity)
SELECT l.id, s.id, CASE s.name
  WHEN 'Cá rô phi' THEN 300 WHEN 'Cá diếc' THEN 120 WHEN 'Cá mè' THEN 150
  WHEN 'Cá chép' THEN 180 WHEN 'Cá trắm cỏ' THEN 90 WHEN 'Cá lăng' THEN 20
  WHEN 'Cá trê' THEN 60 WHEN 'Cá lóc' THEN 45 WHEN 'Cá chim' THEN 40 WHEN 'Cá koi' THEN 10 END
FROM public.lakes l CROSS JOIN public.fish_species s;