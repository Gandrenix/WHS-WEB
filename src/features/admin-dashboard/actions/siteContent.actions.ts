'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { createClient } from '@/shared/lib/supabase/server';
import { SECTION_SCHEMAS, isSectionId } from '@/entities/site-content';
import type { Json } from '@/shared/types/database.types';

export interface SectionActionState {
  error?: string | null;
  done?: 'draft' | 'publish' | 'discard';
  /** Cambia en cada guardado para refrescar la vista previa. */
  at?: number;
}

const RequestSchema = z.object({
  section: z.string().refine(isSectionId, 'Sección desconocida.'),
  intent: z.enum(['draft', 'publish', 'discard']),
  data: z.string().max(100_000, 'El contenido es demasiado grande.'),
});

const NOT_APPLIED = 'La base de datos no aplicó el cambio. Revisa tu sesión.';

export async function saveSectionAction(
  prevState: SectionActionState,
  formData: FormData
): Promise<SectionActionState> {
  const request = RequestSchema.safeParse(Object.fromEntries(formData));
  if (!request.success) return { error: request.error.issues[0]?.message ?? 'Datos no válidos.' };
  const { section, intent, data } = request.data;
  if (!isSectionId(section)) return { error: 'Sección desconocida.' };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: 'No autorizado. Inicie sesión como administrador.' };

  const done = { done: intent, at: Date.now() };

  if (intent === 'discard') {
    const { error } = await supabase.from('site_content_drafts').delete().eq('section', section);
    if (error) return { error: `No se pudo descartar el borrador: ${error.message}` };
    revalidatePath('/admin/dashboard', 'layout');
    return done;
  }

  let json: unknown;
  try {
    json = JSON.parse(data);
  } catch {
    return { error: 'El contenido no se pudo leer.' };
  }
  const parsed = SECTION_SCHEMAS[section].safeParse(json);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? 'Revisa los campos.' };
  const content = parsed.data as unknown as Json;
  const now = new Date().toISOString();

  const result = intent === 'publish'
    ? await supabase.from('site_content').upsert({ section, data: content, published_at: now }).select('section')
    : await supabase.from('site_content_drafts').upsert({ section, data: content, updated_at: now }).select('section');

  if (result.error) return { error: `No se pudo guardar: ${result.error.message}` };
  if (!result.data?.length) return { error: NOT_APPLIED };

  if (intent === 'publish') {
    const { error } = await supabase.from('site_content_drafts').delete().eq('section', section);
    if (error) return { error: `Se publicó, pero quedó el borrador: ${error.message}` };
    // Todo el sitio: los datos del estudio salen también en los metadatos y en las páginas legales.
    revalidatePath('/', 'layout');
  }

  revalidatePath('/admin/dashboard', 'layout');
  return done;
}
