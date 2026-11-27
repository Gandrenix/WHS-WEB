-- Contenido editable de la web desde el panel (fase 2). Solo crea cosas nuevas.
--   site_content         lo publicado de cada sección: lo lee cualquiera.
--   site_content_drafts  borradores: solo el administrador.
-- Requiere public.is_admin() (supabase_comments_schema.sql). Se puede repetir.

BEGIN;

CREATE TABLE IF NOT EXISTS public.site_content (
  section text PRIMARY KEY CHECK (section ~ '^[a-z0-9-]{1,40}$'),
  data jsonb NOT NULL,
  published_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.site_content_drafts (
  section text PRIMARY KEY CHECK (section ~ '^[a-z0-9-]{1,40}$'),
  data jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.site_content ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.site_content_drafts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Lectura publica" ON public.site_content;
DROP POLICY IF EXISTS "Admin inserta" ON public.site_content;
DROP POLICY IF EXISTS "Admin actualiza" ON public.site_content;
DROP POLICY IF EXISTS "Admin borra" ON public.site_content;
CREATE POLICY "Lectura publica" ON public.site_content FOR SELECT TO public USING (true);
CREATE POLICY "Admin inserta" ON public.site_content FOR INSERT TO authenticated WITH CHECK (public.is_admin());
CREATE POLICY "Admin actualiza" ON public.site_content FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin borra" ON public.site_content FOR DELETE TO authenticated USING (public.is_admin());

DROP POLICY IF EXISTS "Admin todo" ON public.site_content_drafts;
CREATE POLICY "Admin todo" ON public.site_content_drafts FOR ALL TO authenticated
  USING (public.is_admin()) WITH CHECK (public.is_admin());

GRANT SELECT ON public.site_content TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.site_content TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.site_content_drafts TO authenticated;

COMMIT;
