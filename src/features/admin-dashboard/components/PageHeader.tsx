import type { ReactNode } from 'react';

export function PageHeader({ title, description, action }: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <header className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-tinta/15 pb-5">
      <div className="min-w-0">
        <h1 className="font-fraunces text-3xl font-semibold md:text-4xl">{title}</h1>
        {description && <p className="mt-1 max-w-xl text-sm leading-relaxed text-tinta/75">{description}</p>}
      </div>
      {action}
    </header>
  );
}
