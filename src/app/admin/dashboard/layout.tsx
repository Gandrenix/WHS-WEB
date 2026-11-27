import type { Metadata } from 'next';
import { AdminShell } from '@/features/admin-dashboard';
import { getUnreadMessagesCount, requireAdmin } from '@/features/admin-dashboard/server';
import { SignOutButton } from '@/features/auth';

export const metadata: Metadata = {
  title: 'Cuaderno de Estratos',
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const unread = await getUnreadMessagesCount();

  return (
    <AdminShell
      unread={unread}
      signOutButton={
        <SignOutButton className="cursor-pointer font-mono text-xs underline underline-offset-4 opacity-80 hover:opacity-100" />
      }
    >
      {children}
    </AdminShell>
  );
}
