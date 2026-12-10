DROP POLICY "Admins manage lakes" ON public.lakes;
DROP POLICY "Admins manage fish species" ON public.fish_species;
DROP POLICY "Admins manage tackle" ON public.tackle_items;

CREATE POLICY "Admins insert lakes" ON public.lakes FOR INSERT TO authenticated
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins update lakes" ON public.lakes FOR UPDATE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')))
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins delete lakes" ON public.lakes FOR DELETE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')));

CREATE POLICY "Admins insert fish species" ON public.fish_species FOR INSERT TO authenticated
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins update fish species" ON public.fish_species FOR UPDATE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')))
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins delete fish species" ON public.fish_species FOR DELETE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')));

CREATE POLICY "Admins insert tackle" ON public.tackle_items FOR INSERT TO authenticated
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins update tackle" ON public.tackle_items FOR UPDATE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')))
  WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins delete tackle" ON public.tackle_items FOR DELETE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin')));