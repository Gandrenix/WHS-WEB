import 'server-only';
import { cache } from 'react';
import { createClient } from '@/shared/lib/supabase/server';
import { SECTION_DEFAULTS, parseSection, type SectionContent, type SectionId } from '../sections';

async function readRow(table: 'site_content' | 'site_content_drafts', section: SectionId): Promise<unknown> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.from(table).select('data').eq('section', section).maybeSingle();
    return error ? null : (data?.data ?? null);
  } catch {
    return null;
  }
}

/** Secciones con un borrador pendiente (solo el administrador las ve). */
export async function getDraftSections(): Promise<string[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.from('site_content_drafts').select('section');
    return error ? [] : (data ?? []).map((row) => row.section);
  } catch {
    return [];
  }
}

/** Todas las secciones publicadas en una sola consulta (la portada las necesita juntas). */
export async function getAllSiteContent(): Promise<SectionContent> {
  const saved = new Map<string, unknown>();
  try {
    const supabase = await createClient();
    const { data } = await supabase.from('site_content').select('section, data');
    for (const row of data ?? []) saved.set(row.section, row.data);
  } catch {
    // Sin base de datos, la web muestra el contenido original.
  }
  const ids = Object.keys(SECTION_DEFAULTS) as SectionId[];
  return Object.fromEntries(ids.map((id) => [id, parseSection(id, saved.get(id))])) as unknown as SectionContent;
}

/** Lo publicado; mientras nadie haya publicado, el contenido original. */
export async function getSiteContent<S extends SectionId>(section: S): Promise<SectionContent[S]> {
  return parseSection(section, await readRow('site_content', section));
}

/** Datos del estudio: el layout los pide para los metadatos y de nuevo para la página. */
export const getStudioContent = cache(() => getSiteContent('estudio'));

/** Para el editor y la vista previa (solo administrador): el borrador si existe. */
export async function getSiteDraft<S extends SectionId>(
  section: S
): Promise<{ content: SectionContent[S]; hasDraft: boolean }> {
  const draft = await readRow('site_content_drafts', section);
  if (draft) return { content: parseSection(section, draft), hasDraft: true };
  return { content: await getSiteContent(section), hasDraft: false };
}
