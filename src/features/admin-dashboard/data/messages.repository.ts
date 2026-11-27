import 'server-only';
import { createClient } from '@/shared/lib/supabase/server';
import type { ContactMessage } from '../types';

export async function getContactMessages(limit = 100): Promise<ContactMessage[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from('contact_messages')
    .select('id, created_at, name, email, message, is_read')
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) throw new Error(`No se pudieron leer los mensajes: ${error.message}`);
  return data ?? [];
}

export async function getUnreadMessagesCount(): Promise<number> {
  const supabase = await createClient();
  const { count } = await supabase
    .from('contact_messages')
    .select('id', { count: 'exact', head: true })
    .eq('is_read', false);

  return count ?? 0;
}
