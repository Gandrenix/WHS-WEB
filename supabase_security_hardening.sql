-- Wiener Hound Studios - Cierre de permisos de la base
--
-- Se ejecuta en el editor SQL. Sirve tanto antes como después de publicar el código
-- del formulario de contacto que ya no lee la fila que inserta.
--
-- Qué hace:
--   1. Obras y archivos: cualquiera lee, solo un administrador escribe.
--   2. Mensajes de contacto: cualquiera envía, solo un administrador lee o marca.
--   3. Perfiles: nadie puede darse a sí mismo el rol de administrador.
--   4. Fotos de perfil: cada usuario sube solo las suyas.
--
-- No borra ni cambia datos: solo reglas de acceso, un disparador y una función.
-- Va en una transacción: si algo falla, no se aplica nada. Se puede repetir.

BEGIN;

-- Guarda: sin un administrador y sin is_admin() el panel quedaría sin acceso.
DO $$
BEGIN
  IF to_regprocedure('public.is_admin()') IS NULL THEN
    RAISE EXCEPTION 'Falta public.is_admin(): ejecuta antes supabase_comments_schema.sql';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.profiles WHERE role = 'admin') THEN
    RAISE EXCEPTION 'No hay ningún perfil administrador: no se aplica nada';
  END IF;
END $$;

-- ==========================================
-- 1 y 2. TABLAS DE CONTENIDO Y MENSAJES
-- ==========================================
-- Se retiran todas las reglas de estas tablas, tengan el nombre que tengan, y se crean de nuevo.
DO $$
DECLARE
  regla record;
  tabla text;
BEGIN
  FOR regla IN
    SELECT tablename, policyname FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename IN ('projects', 'chapters', 'content_assets', 'contact_messages')
  LOOP
    EXECUTE format('DROP POLICY %I ON public.%I', regla.policyname, regla.tablename);
  END LOOP;

  FOREACH tabla IN ARRAY ARRAY['projects', 'chapters', 'content_assets'] LOOP
    CONTINUE WHEN to_regclass('public.' || tabla) IS NULL;
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', tabla);
    EXECUTE format('CREATE POLICY "Lectura publica" ON public.%I FOR SELECT TO public USING (true)', tabla);
    EXECUTE format('CREATE POLICY "Admin inserta" ON public.%I FOR INSERT TO authenticated WITH CHECK (public.is_admin())', tabla);
    EXECUTE format('CREATE POLICY "Admin actualiza" ON public.%I FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin())', tabla);
    EXECUTE format('CREATE POLICY "Admin borra" ON public.%I FOR DELETE TO authenticated USING (public.is_admin())', tabla);
  END LOOP;
END $$;

ALTER TABLE public.contact_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Cualquiera envia" ON public.contact_messages
  FOR INSERT TO public WITH CHECK (email_sent = false AND is_read = false);
CREATE POLICY "Admin lee" ON public.contact_messages
  FOR SELECT TO authenticated USING (public.is_admin());
CREATE POLICY "Admin actualiza" ON public.contact_messages
  FOR UPDATE TO authenticated USING (public.is_admin()) WITH CHECK (public.is_admin());
CREATE POLICY "Admin borra" ON public.contact_messages
  FOR DELETE TO authenticated USING (public.is_admin());
-- Solo la fila creada en la misma transacción: permite que un envío pida su propio id
-- (versiones del sitio que insertan con `.select()`) sin dejar leer ningún mensaje anterior.
CREATE POLICY "Respuesta del propio envio" ON public.contact_messages
  FOR SELECT TO public USING (created_at = now());

-- El visitante no puede leer ni editar su mensaje; el servidor solo marca que el aviso salió.
CREATE OR REPLACE FUNCTION public.mark_contact_email_sent(message_id uuid)
RETURNS void
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  UPDATE contact_messages SET email_sent = true WHERE id = message_id;
$$;
GRANT EXECUTE ON FUNCTION public.mark_contact_email_sent(uuid) TO anon, authenticated;

-- ==========================================
-- 3. EL ROL SOLO LO CAMBIA UN ADMINISTRADOR
-- ==========================================
-- auth.uid() es nulo en el editor SQL y en el alta automática de cuentas: allí no se bloquea.
CREATE OR REPLACE FUNCTION public.protect_profile_role()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.uid() IS NOT NULL AND NOT public.is_admin() THEN
    IF (TG_OP = 'INSERT' AND NEW.role IS DISTINCT FROM 'user')
       OR (TG_OP = 'UPDATE' AND NEW.role IS DISTINCT FROM OLD.role) THEN
      RAISE EXCEPTION 'No tienes permiso para cambiar el rol';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS protect_profile_role ON public.profiles;
CREATE TRIGGER protect_profile_role
  BEFORE INSERT OR UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.protect_profile_role();

-- ==========================================
-- 1 y 4. ARCHIVOS
-- ==========================================
DO $$
DECLARE
  regla record;
BEGIN
  FOR regla IN
    SELECT policyname FROM pg_policies
    WHERE schemaname = 'storage' AND tablename = 'objects'
      AND concat_ws(' ', qual, with_check) ~ '(whs-media|manga-pages)'
  LOOP
    EXECUTE format('DROP POLICY %I ON storage.objects', regla.policyname);
  END LOOP;
END $$;

CREATE POLICY "WHS lectura publica" ON storage.objects
  FOR SELECT TO public USING (bucket_id IN ('whs-media', 'manga-pages'));
CREATE POLICY "WHS admin sube" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (bucket_id IN ('whs-media', 'manga-pages') AND public.is_admin());
CREATE POLICY "WHS admin actualiza" ON storage.objects
  FOR UPDATE TO authenticated USING (bucket_id IN ('whs-media', 'manga-pages') AND public.is_admin());
CREATE POLICY "WHS admin borra" ON storage.objects
  FOR DELETE TO authenticated USING (bucket_id IN ('whs-media', 'manga-pages') AND public.is_admin());

CREATE POLICY "WHS foto propia sube" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'whs-media' AND starts_with(name, 'avatars/' || auth.uid()::text || '_'));
CREATE POLICY "WHS foto propia actualiza" ON storage.objects
  FOR UPDATE TO authenticated
  USING (bucket_id = 'whs-media' AND starts_with(name, 'avatars/' || auth.uid()::text || '_'));

COMMIT;
