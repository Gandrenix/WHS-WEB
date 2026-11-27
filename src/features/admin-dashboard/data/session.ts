import 'server-only';
import { redirect } from 'next/navigation';
import { createClient } from '@/shared/lib/supabase/server';
import { getProfile } from '@/entities/profile/server';

/**
 * Cada página del panel lo llama: el marco común no se vuelve a ejecutar al navegar,
 * así que la comprobación no puede vivir solo allí.
 */
export async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect('/login');

  const profile = await getProfile(user.id);
  if (profile?.role !== 'admin') redirect('/biblioteca');

  return user;
}
