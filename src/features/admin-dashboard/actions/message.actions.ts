'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { createClient } from '@/shared/lib/supabase/server';
import type { ActionResponse } from './project.actions';

const ReadStateSchema = z.object({
  message_id: z.string().uuid(),
  is_read: z.enum(['true', 'false']),
});

export async function setMessageReadAction(
  prevState: ActionResponse,
  formData: FormData
): Promise<ActionResponse> {
  const parsed = ReadStateSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: 'Datos del mensaje no válidos.' };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: 'No autorizado. Inicie sesión como administrador.' };

  const { data, error } = await supabase
    .from('contact_messages')
    .update({ is_read: parsed.data.is_read === 'true' })
    .eq('id', parsed.data.message_id)
    .select('id');

  if (error) return { error: `No se pudo actualizar el mensaje: ${error.message}` };
  // Sin permisos, Supabase no devuelve error: simplemente no actualiza ninguna fila.
  if (!data?.length) return { error: 'La base de datos no aplicó el cambio. Revisa tu sesión.' };

  revalidatePath('/admin/dashboard', 'layout');
  return { success: true };
}
