import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ComponentProps } from 'react';

export function CategoryAnchor({ href, ...props }: ComponentProps<'a'> & { href: string }) {
  const pathname = usePathname();
  if (pathname === '/categorias') return <a href={href} {...props} />;
  return <Link href={href} {...props} />;
}
