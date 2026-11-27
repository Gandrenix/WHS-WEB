import { Loader2 } from 'lucide-react';

export default function AdminDashboardLoading() {
  return (
    <div role="status" className="flex items-center justify-center gap-3 py-24 font-mono text-sm text-tinta/75">
      <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
      Abriendo el cuaderno…
    </div>
  );
}
