'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createClient } from '@/shared/lib/supabase/server';
import { generateUniqueProjectSlug } from '@/entities/project/server';
import { ProjectSchema, StructureSchema } from '../schemas/project.schema';
import { GalleryUploadRequestSchema } from '../schemas/galleryUpload.schema';
import {
  addPart, appendChapter, deleteChapter, headingThatSplits, outlineStory, parseYamlFrontmatter,
  removePart, renamePart, reorderStory, setFrontmatterValues, updateChapter,
} from '@/shared/lib/story/outline';

export interface ActionResponse {
  error?: string | null;
  success?: boolean;
}

export interface GalleryUploadTicket {
  error?: string | null;
  /** Ruta dentro del bucket y token de un solo uso para `uploadToSignedUrl`. */
  path?: string;
  token?: string;
  /** URL pública definitiva de la imagen, válida en cuanto termina la subida. */
  publicUrl?: string;
}

interface DownloadLinkInput {
  label: string;
  url: string;
}

// download_links llega serializado como JSON desde DownloadLinksEditor
// (a diferencia de gallery_urls, que es solo texto plano por línea, cada
// enlace de descarga tiene etiqueta + URL, así que no cabe en ese formato).
function parseDownloadLinks(raw: string | null): DownloadLinkInput[] | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    const cleaned = parsed
      .filter((item) => item && typeof item.url === 'string' && item.url.trim().length > 0)
      .map((item) => ({
        label: typeof item.label === 'string' ? item.label.trim() : '',
        url: item.url.trim(),
      }));
    return cleaned;
  } catch {
    return null;
  }
}

export async function createProjectAction(
  prevState: ActionResponse,
  formData: FormData
): Promise<ActionResponse> {
  // 1. Verificación de sesión Supabase (con fallback en desarrollo si no hay auth configurada)
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // En producción se requiere sesión activa de usuario; en desarrollo se permite fallback si no hay cookies de sesión
  if (!user && process.env.NODE_ENV === 'production') {
    return { error: 'No autorizado. Inicie sesión como administrador para publicar.' };
  }

  const rawTitle = formData.get('title') as string;
  const rawDescription = formData.get('description') as string;
  const rawCategory = formData.get('category') as string;
  const rawStatus = formData.get('status') as string;
  const rawFileType = (formData.get('file_type') as string) || null;
  let rawMarkdownContent = (formData.get('markdown_content') as string)?.replace(/\r\n/g, '\n') || null;

  const fileTypeToUse = rawFileType === 'pdf' || rawFileType === 'markdown' ? rawFileType : null;

  // 2. Validación estricta con Zod
  const parsed = ProjectSchema.safeParse({
    title: rawTitle,
    description: rawDescription,
    category: rawCategory,
    status: rawStatus,
    file_type: fileTypeToUse,
    markdown_content: rawMarkdownContent,
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message || 'Datos del proyecto inválidos',
    };
  }

  let imageUrl: string | null = null;
  const file = formData.get('file') as File | null;

  // 3. Subida de portada si está presente
  if (file && file.size > 0) {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random().toString(36).substring(2, 15)}_${Date.now()}.${fileExt}`;
      const filePath = `project-covers/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('whs-media')
        .upload(filePath, file);

      if (!uploadError) {
        const { data: publicUrlData } = supabase.storage
          .from('whs-media')
          .getPublicUrl(filePath);
        imageUrl = publicUrlData.publicUrl;
      }
    } catch (e) {
      console.warn('Image upload failed, saving project without cover:', e);
    }
  }

  // 4. Subida de documento PDF o Markdown si está presente
  let documentUrl: string | null = null;
  const docFile = formData.get('doc_file') as File | null;

  if (fileTypeToUse && docFile && docFile.size > 0) {
    try {
      if (fileTypeToUse === 'markdown') {
        // Leer texto directo del archivo .md si no se introdujo manualmente
        const text = await docFile.text();
        if (text && text.trim().length > 0) {
          rawMarkdownContent = text;
        }
      }

      const docExt = docFile.name.split('.').pop() || (fileTypeToUse === 'pdf' ? 'pdf' : 'md');
      const docName = `${Math.random().toString(36).substring(2, 15)}_${Date.now()}.${docExt}`;
      const docPath = `documents/${docName}`;

      const { error: docUploadError } = await supabase.storage
        .from('whs-media')
        .upload(docPath, docFile);

      if (!docUploadError) {
        const { data: docPublicUrl } = supabase.storage
          .from('whs-media')
          .getPublicUrl(docPath);
        documentUrl = docPublicUrl.publicUrl;
      }
    } catch (e) {
      console.warn('Document file upload failed:', e);
    }
  }

  const rawVideoUrl = (formData.get('video_url') as string) || null;
  const rawAudioUrl = (formData.get('audio_url') as string) || null;
  const rawGalleryUrlsStr = (formData.get('gallery_urls') as string) || null;
  const rawDownloadLinksStr = (formData.get('download_links') as string) || null;

  let galleryUrls: string[] | null = null;
  if (rawGalleryUrlsStr) {
    galleryUrls = rawGalleryUrlsStr
      .split('\n')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
  }

  const downloadLinks = parseDownloadLinks(rawDownloadLinksStr);

  // Igual que al editar: si la base no tiene las columnas de galería, video o audio, el
  // reintento de abajo las descarta y la ficha las recupera del encabezado del manuscrito.
  const media: Record<string, string | string[]> = {};
  if (rawVideoUrl?.trim()) media.video_url = rawVideoUrl.trim();
  if (rawAudioUrl?.trim()) media.audio_url = rawAudioUrl.trim();
  if (galleryUrls && galleryUrls.length > 0) media.gallery_urls = galleryUrls;
  if (Object.keys(media).length > 0) {
    rawMarkdownContent = setFrontmatterValues(rawMarkdownContent || '', media);
  }

  // 5. Inserción adaptativa en la base de datos
  const insertPayload: Record<string, unknown> = {
    title: parsed.data.title,
    // URL pública legible (/categorias/ortodoncia-sonrisa-real en vez del UUID crudo).
    // Se asigna una sola vez, al crear — no se recalcula en updateProjectAction para no
    // romper links ya compartidos si el título se edita después.
    slug: await generateUniqueProjectSlug(parsed.data.title),
    description: parsed.data.description,
    category: parsed.data.category,
    status: parsed.data.status,
  };

  if (imageUrl) insertPayload.image_url = imageUrl;
  if (fileTypeToUse) insertPayload.file_type = fileTypeToUse;
  if (documentUrl) insertPayload.document_url = documentUrl;
  if (rawMarkdownContent) insertPayload.markdown_content = rawMarkdownContent;
  if (rawVideoUrl && rawVideoUrl.trim()) insertPayload.video_url = rawVideoUrl.trim();
  if (rawAudioUrl && rawAudioUrl.trim()) insertPayload.audio_url = rawAudioUrl.trim();
  if (galleryUrls && galleryUrls.length > 0) insertPayload.gallery_urls = galleryUrls;
  if (downloadLinks && downloadLinks.length > 0) insertPayload.download_links = downloadLinks;

  let { error: dbError } = await supabase.from('projects').insert(insertPayload as any);

  // Fallback si la tabla física en Supabase no tiene registrada la columna opcional en el schema cache
  if (dbError && dbError.message.includes('Could not find')) {
    let retries = 0;
    while (dbError && dbError.message.includes('Could not find') && retries < 5) {
      const missingColMatch = dbError.message.match(/Could not find the '([^']+)' column/);
      if (missingColMatch) {
        delete insertPayload[missingColMatch[1]];
        const retryResult = await supabase.from('projects').insert(insertPayload as any);
        dbError = retryResult.error;
      }
      retries++;
    }
  }

  if (dbError) {
    return { error: `Error al guardar en base de datos: ${dbError.message}` };
  }

  // 6. Invalidador de rutas afectadas
  revalidatePath('/');
  revalidatePath('/categorias');
  revalidatePath('/admin/dashboard', 'layout');

  redirect('/admin/dashboard/obras');
}

/** Lee el manuscrito, aplica un cambio sobre su propio texto y guarda solo si el cambio tiene efecto. */
async function editManuscript(
  projectId: string,
  change: (markdown: string) => string,
  failure: string,
  extra: Record<string, unknown> = {}
): Promise<ActionResponse> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && process.env.NODE_ENV === 'production') {
    return { error: 'No autorizado. Inicie sesión como administrador.' };
  }

  const { data, error: fetchError } = await supabase
    .from('projects')
    .select('markdown_content')
    .eq('id', projectId)
    .single();

  if (fetchError || !data) {
    return { error: 'No se encontró la Obra en la base de datos.' };
  }

  const current = (data as { markdown_content?: string | null }).markdown_content || '';
  let next: string;
  try {
    next = change(current);
  } catch (e) {
    return { error: e instanceof Error ? e.message : failure };
  }

  if (next !== current || Object.keys(extra).length > 0) {
    const { data: saved, error: updateError } = await supabase
      .from('projects')
      .update({ markdown_content: next, ...extra })
      .eq('id', projectId)
      .select('id');

    if (updateError) return { error: `${failure}: ${updateError.message}` };
    // Sin permisos, Supabase no devuelve error: simplemente no actualiza ninguna fila.
    if (!saved?.length) return { error: `${failure}: la base de datos no aplicó el cambio. Revisa tu sesión.` };
  }

  revalidatePath('/');
  revalidatePath('/categorias');
  revalidatePath('/admin/dashboard', 'layout');

  return { success: true };
}

/** El índice solo vale si el capítulo sigue siendo el que el administrador tenía en pantalla. */
function expectChapter(markdown: string, index: number, title: string | null) {
  const outline = outlineStory(markdown);
  const chapter = outline.chapters[index];
  if (!chapter || (title !== null && chapter.title !== title)) {
    throw new Error('La obra cambió desde que abriste el panel. Recarga la página y vuelve a intentarlo.');
  }
  return outline;
}

function rejectChapterHeadings(body: string, level: number) {
  const heading = headingThatSplits(body, level);
  if (heading) {
    throw new Error(
      `«${heading}» tiene el nivel de un capítulo y partiría el texto. Usa un subtítulo más profundo (${'#'.repeat(Math.min(6, level + 1))}).`
    );
  }
}

const field = (formData: FormData, name: string) => ((formData.get(name) as string) || '').trim();

export async function appendChapterAction(
  prevState: ActionResponse,
  formData: FormData
): Promise<ActionResponse> {
  const targetProjectId = field(formData, 'target_project_id');
  const title = field(formData, 'chapter_title');
  const part = field(formData, 'act_or_season');
  const body = (formData.get('markdown_content') as string) || '';

  if (!targetProjectId) {
    return { error: 'Seleccione la Obra a la cual desea anexar el capítulo.' };
  }
  if (!title) {
    return { error: 'Escriba el título o nombre del capítulo.' };
  }

  const result = await editManuscript(
    targetProjectId,
    (markdown) => {
      rejectChapterHeadings(body, outlineStory(markdown).level);
      return appendChapter(markdown, { title, body, part });
    },
    'Error al anexar capítulo',
    { file_type: 'markdown' }
  );

  if (result.error) return result;
  redirect('/admin/dashboard/obras');
}

export async function updateChapterAction(
  prevState: ActionResponse,
  formData: FormData
): Promise<ActionResponse> {
  const targetProjectId = field(formData, 'target_project_id');
  const index = parseInt(field(formData, 'chapter_index'), 10);
  const originalTitle = formData.get('original_title') as string | null;
  const title = field(formData, 'chapter_title');
  const part = field(formData, 'act_or_season');
  const body = (formData.get('markdown_content') as string) || '';

  if (isNaN(index) || !targetProjectId) {
    return { error: 'Parámetros de capítulo no válidos.' };
  }

  return editManuscript(
    targetProjectId,
    (markdown) => {
      rejectChapterHeadings(body, expectChapter(markdown, index, originalTitle).level);
      return updateChapter(markdown, index, { title, body, part });
    },
    'Error al actualizar capítulo'
  );
}

export async function deleteChapterAction(
  prevState: ActionResponse,
  formData: FormData
): Promise<ActionResponse> {
  const targetProjectId = field(formData, 'target_project_id');
  const index = parseInt(field(formData, 'chapter_index'), 10);
  const originalTitle = formData.get('original_title') as string | null;

  if (isNaN(index) || !targetProjectId) {
    return { error: 'Parámetros de capítulo no válidos.' };
  }

  return editManuscript(
    targetProjectId,
    (markdown) => {
      expectChapter(markdown, index, originalTitle);
      return deleteChapter(markdown, index);
    },
    'Error al eliminar capítulo'
  );
}

export async function renameActAction(
  prevState: ActionResponse,
  formData: FormData
): Promise<ActionResponse> {
  const targetProjectId = field(formData, 'target_project_id');
  const from = field(formData, 'old_act_name');
  const to = field(formData, 'new_act_name');

  if (!targetProjectId || !from || !to) {
    return { error: 'Especifique el nombre actual y nuevo de la Temporada/Parte.' };
  }

  return editManuscript(targetProjectId, (markdown) => renamePart(markdown, from, to), 'Error al renombrar Temporada');
}

export async function updateCoverImageAction(
  prevState: ActionResponse,
  formData: FormData
): Promise<ActionResponse> {
  const supabase = await createClient();
  const targetProjectId = formData.get('target_project_id') as string;
  const file = formData.get('file') as File | null;

  if (!targetProjectId || !file || file.size === 0) {
    return { error: 'Seleccione un archivo de imagen de portada válido.' };
  }

  try {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Math.random().toString(36).substring(2, 15)}_${Date.now()}.${fileExt}`;
    const filePath = `project-covers/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('whs-media')
      .upload(filePath, file);

    if (uploadError) {
      return { error: `Error al subir imagen: ${uploadError.message}` };
    }

    const { data: publicUrlData } = supabase.storage
      .from('whs-media')
      .getPublicUrl(filePath);

    const imageUrl = publicUrlData.publicUrl;

    const { data: saved, error: updateError } = await supabase
      .from('projects')
      .update({ image_url: imageUrl })
      .eq('id', targetProjectId)
      .select('id');

    if (updateError) {
      return { error: `Error al actualizar portada: ${updateError.message}` };
    }
    if (!saved?.length) {
      return { error: 'La base de datos no aplicó el cambio. Revisa tu sesión.' };
    }

    revalidatePath('/');
    revalidatePath('/categorias');
    revalidatePath('/admin/dashboard', 'layout');

    return { success: true };
  } catch (e) {
    return { error: 'Ocurrió un fallo insospechado al cambiar la portada.' };
  }
}

export async function deleteProjectAction(
  prevState: ActionResponse,
  formData: FormData
): Promise<ActionResponse> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && process.env.NODE_ENV === 'production') {
    return { error: 'No autorizado. Inicie sesión como administrador para eliminar obras.' };
  }

  const targetProjectId = formData.get('target_project_id') as string;
  if (!targetProjectId) {
    return { error: 'ID de obra no especificado para eliminar.' };
  }

  // No se borran los archivos del bucket 'whs-media' (portada/documento/galería):
  // podrían estar reutilizados en otro lugar, y arriesgar una subida rota por un
  // fallo de storage a mitad de un delete es peor que dejar un archivo huérfano.
  const { error: dbError } = await supabase
    .from('projects')
    .delete()
    .eq('id', targetProjectId);

  if (dbError) {
    return { error: `Error al eliminar la obra: ${dbError.message}` };
  }

  revalidatePath('/');
  revalidatePath('/categorias');
  revalidatePath('/admin/dashboard', 'layout');

  return { success: true };
}

export async function createActAction(
  prevState: ActionResponse,
  formData: FormData
): Promise<ActionResponse> {
  const targetProjectId = field(formData, 'target_project_id');
  const name = field(formData, 'act_name');

  if (!targetProjectId || !name) {
    return { error: 'Escriba el nombre de la nueva Temporada o Parte.' };
  }

  return editManuscript(targetProjectId, (markdown) => addPart(markdown, name), 'Error al crear Temporada', {
    file_type: 'markdown',
  });
}

export async function deleteActAction(
  prevState: ActionResponse,
  formData: FormData
): Promise<ActionResponse> {
  const targetProjectId = field(formData, 'target_project_id');
  const name = field(formData, 'act_name');

  if (!targetProjectId || !name) {
    return { error: 'Especifique la Temporada o Parte a eliminar.' };
  }

  return editManuscript(targetProjectId, (markdown) => removePart(markdown, name), 'Error al eliminar la Temporada');
}

export async function reorderStructureAction(
  prevState: ActionResponse,
  formData: FormData
): Promise<ActionResponse> {
  const targetProjectId = field(formData, 'target_project_id');
  let payload: unknown;
  try {
    payload = JSON.parse(field(formData, 'structure'));
  } catch {
    payload = null;
  }
  const parsed = StructureSchema.safeParse(payload);

  if (!targetProjectId || !parsed.success) {
    return { error: 'Datos de reordenamiento no válidos.' };
  }

  return editManuscript(
    targetProjectId,
    (markdown) => {
      for (const item of parsed.data.order) expectChapter(markdown, item.index, item.title);
      return reorderStory(markdown, parsed.data.order, parsed.data.emptyParts);
    },
    'Error al guardar el nuevo orden'
  );
}

export async function updateProjectAction(
  prevState: ActionResponse,
  formData: FormData
): Promise<ActionResponse> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user && process.env.NODE_ENV === 'production') {
    return { error: 'No autorizado. Inicie sesión como administrador para publicar.' };
  }

  const targetProjectId = formData.get('target_project_id') as string;
  if (!targetProjectId) {
    return { error: 'ID de obra no especificado para actualizar.' };
  }

  const rawFileType = (formData.get('file_type') as string) || null;
  const rawMarkdownContent = (formData.get('markdown_content') as string)?.replace(/\r\n/g, '\n') || null;

  const parsed = ProjectSchema.safeParse({
    title: formData.get('title'),
    description: formData.get('description'),
    category: formData.get('category'),
    status: formData.get('status'),
    file_type: rawFileType === 'pdf' || rawFileType === 'markdown' ? rawFileType : null,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || 'Datos del proyecto inválidos' };
  }

  // Un campo presente pero vacío significa «quitar»; ausente significa «no tocar».
  const sent = (name: string) => (formData.has(name) ? ((formData.get(name) as string) || '').trim() : null);
  const videoVal = sent('video_url');
  const audioVal = sent('audio_url');
  const galleryUrls = sent('gallery_urls')?.split('\n').map((s) => s.trim()).filter((s) => s.length > 0) ?? null;

  const downloadLinks = parseDownloadLinks((formData.get('download_links') as string) || null);

  const updatePayload: Record<string, unknown> = {
    title: parsed.data.title,
    description: parsed.data.description,
    category: parsed.data.category,
    status: parsed.data.status,
    file_type: parsed.data.file_type,
  };

  const { data: stored } = await supabase
    .from('projects')
    .select('markdown_content')
    .eq('id', targetProjectId)
    .single();
  const storedMarkdown = (stored as { markdown_content?: string | null } | null)?.markdown_content || '';

  // El manuscrito solo viaja a la base si de verdad cambió.
  if (rawMarkdownContent && rawMarkdownContent !== storedMarkdown.replace(/\r\n/g, '\n')) {
    updatePayload.markdown_content = rawMarkdownContent;
  }
  if (videoVal !== null) updatePayload.video_url = videoVal;
  if (audioVal !== null) updatePayload.audio_url = audioVal;
  if (galleryUrls !== null) updatePayload.gallery_urls = galleryUrls;
  if (downloadLinks !== null) updatePayload.download_links = downloadLinks;

  // Cover image upload if provided
  const file = formData.get('file') as File | null;
  if (file && file.size > 0) {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random().toString(36).substring(2, 15)}_${Date.now()}.${fileExt}`;
      const filePath = `project-covers/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('whs-media')
        .upload(filePath, file);

      if (!uploadError) {
        const { data: publicUrlData } = supabase.storage
          .from('whs-media')
          .getPublicUrl(filePath);
        updatePayload.image_url = publicUrlData.publicUrl;
      }
    } catch (e) {
      console.warn('Cover upload failed during update:', e);
    }
  }

  // PDF / Document file upload if provided
  const docFile = formData.get('doc_file') as File | null;
  if (docFile && docFile.size > 0) {
    try {
      if (rawFileType === 'markdown') {
        const text = await docFile.text();
        if (text && text.trim().length > 0) {
          updatePayload.markdown_content = text.replace(/\r\n/g, '\n');
        }
      }

      const docExt = docFile.name.split('.').pop() || (rawFileType === 'pdf' ? 'pdf' : 'md');
      const docName = `${Math.random().toString(36).substring(2, 15)}_${Date.now()}.${docExt}`;
      const docPath = `documents/${docName}`;

      const { error: docUploadError } = await supabase.storage
        .from('whs-media')
        .upload(docPath, docFile);

      if (!docUploadError) {
        const { data: docPublicUrl } = supabase.storage
          .from('whs-media')
          .getPublicUrl(docPath);
        updatePayload.document_url = docPublicUrl.publicUrl;
      }
    } catch (e) {
      console.warn('Doc file upload failed during update:', e);
    }
  }

  // Respaldo en el frontmatter: si la columna gallery_urls/video_url/audio_url no existe en
  // la base, el reintento de abajo la descarta; projects.repository.ts la recupera de aquí.
  // Solo se tocan esas claves, sobre el manuscrito nuevo o el ya guardado.
  const media: Record<string, string | string[]> = {};
  if (videoVal !== null) media.video_url = videoVal;
  if (audioVal !== null) media.audio_url = audioVal;
  if (galleryUrls !== null) media.gallery_urls = galleryUrls;
  if (Object.keys(media).length > 0) {
    const base = (updatePayload.markdown_content as string | undefined) ?? storedMarkdown;
    const known = parseYamlFrontmatter(base).frontmatter;
    const pending = Object.fromEntries(
      Object.entries(media).filter(([key, value]) => String(known[key] ?? '') !== String(value))
    );
    if (Object.keys(pending).length > 0) updatePayload.markdown_content = setFrontmatterValues(base, pending);
  }

  let { data: saved, error: dbError } = await supabase
    .from('projects')
    .update(updatePayload as any)
    .eq('id', targetProjectId)
    .select('id');

  // Fallback for missing columns in DB schema
  const droppedColumns: string[] = [];
  if (dbError && dbError.message.includes('Could not find')) {
    let retries = 0;
    while (dbError && dbError.message.includes('Could not find') && retries < 5) {
      const missingColMatch = dbError.message.match(/Could not find the '([^']+)' column/);
      if (missingColMatch) {
        droppedColumns.push(missingColMatch[1]);
        delete updatePayload[missingColMatch[1]];
        const retryResult = await supabase
          .from('projects')
          .update(updatePayload as any)
          .eq('id', targetProjectId)
          .select('id');
        saved = retryResult.data;
        dbError = retryResult.error;
      }
      retries++;
    }
  }

  // Antes esto se descartaba en silencio y la acción reportaba éxito, así que el
  // admin veía "guardado" y al recargar el dato había desaparecido, sin ninguna
  // pista de por qué. Ahora se avisa explícitamente qué columna falta en Supabase.
  if (droppedColumns.length > 0) {
    console.warn(
      `[updateProjectAction] Columnas ausentes en la tabla projects: ${droppedColumns.join(', ')}. Ejecuta supabase_definitive_schema.sql.`
    );
  }

  if (dbError) {
    return { error: `Error al actualizar la obra: ${dbError.message}` };
  }
  // Sin permisos, Supabase no devuelve error: simplemente no actualiza ninguna fila.
  if (!saved?.length) {
    return { error: 'La base de datos no aplicó el cambio. Revisa tu sesión.' };
  }

  revalidatePath('/');
  revalidatePath('/categorias');
  revalidatePath('/admin/dashboard', 'layout');

  return { success: true };
}

// Autoriza la subida de UNA imagen de galería y devuelve un "ticket" (ruta + token firmado):
// el navegador manda el archivo DIRECTO a Supabase Storage, no a través de esta Server Action.
// Antes el archivo viajaba dentro de la petición a la app, y ahí las funciones de Netlify
// rechazan cualquier cuerpo de más de ~6 MB — las ilustraciones grandes del portafolio
// fallaban sí o sí. Con el ticket no hay tope propio (solo el de Supabase), y la app no gasta
// ancho de banda ni memoria moviendo el archivo.
//
// No toca ninguna fila de `projects`: GalleryUrlsEditor mete la URL resultante en su campo,
// exactamente como si el admin la hubiera pegado a mano (los enlaces "para compartir" de
// Drive/Dropbox nunca sirven ahí: abren un visor HTML, no el archivo crudo).
export async function createGalleryUploadAction(input: {
  fileName: string;
  contentType: string;
}): Promise<GalleryUploadTicket> {
  // Todo dentro del try: si createClient()/getUser() fallan fuera, la Server Action revienta
  // sin devolver nada y en pantalla se ve como "no pasa nada".
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user && process.env.NODE_ENV === 'production') {
      return { error: 'No autorizado. Inicie sesión como administrador.' };
    }

    const parsed = GalleryUploadRequestSchema.safeParse(input);
    if (!parsed.success) {
      return { error: parsed.error.issues[0]?.message ?? 'Archivo inválido.' };
    }

    const fileExt = parsed.data.fileName.split('.').pop()?.toLowerCase() || 'jpg';
    const path = `project-gallery/${Math.random().toString(36).substring(2, 15)}_${Date.now()}.${fileExt}`;

    const { data, error } = await supabase.storage.from('whs-media').createSignedUploadUrl(path);
    if (error || !data) {
      return { error: `No se pudo preparar la subida: ${error?.message ?? 'sin respuesta'}` };
    }

    const { data: publicUrlData } = supabase.storage.from('whs-media').getPublicUrl(path);
    return { path: data.path, token: data.token, publicUrl: publicUrlData.publicUrl };
  } catch (e) {
    console.error('[createGalleryUploadAction] Error inesperado:', e);
    return { error: e instanceof Error ? `Error inesperado: ${e.message}` : 'Error inesperado al preparar la subida.' };
  }
}
