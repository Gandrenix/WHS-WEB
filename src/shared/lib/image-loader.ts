'use client';
// Client: next/image ejecuta el loader también en el navegador (srcset dinámico).
// En Cloudflare Workers el optimizador de Next no redimensiona, así que en producción
// cada imagen pasa por Cloudflare Image Transformations. onerror=redirect sirve el
// original si la transformación falla (cuota agotada o zona sin transformaciones).

type LoaderProps = { src: string; width: number; quality?: number };

// Solo orígenes autorizados en la zona; el resto (p. ej. enlaces de Drive) se sirve tal cual.
const TRANSFORMABLE = /^(\/(?!\/)|https:\/\/[a-z0-9-]+\.supabase\.co\/)/i;

export default function cloudflareImageLoader({ src, width, quality }: LoaderProps): string {
  if (!TRANSFORMABLE.test(src)) return src;
  if (process.env.NODE_ENV !== 'production') {
    return `${src}${src.includes('?') ? '&' : '?'}w=${width}`;
  }
  const params = [`width=${width}`, `quality=${quality || 75}`, 'format=auto', 'fit=scale-down', 'onerror=redirect'];
  return `/cdn-cgi/image/${params.join(',')}/${src.startsWith('/') ? src.slice(1) : src}`;
}
