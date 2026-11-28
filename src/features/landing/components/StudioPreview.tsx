import Image from 'next/image';
import { siteConfig } from '@/shared/config/site';
import type { StudioContent } from '@/entities/site-content';

/** Cómo se verá el enlace al compartirlo y qué contacto se muestra. Solo para la vista previa. */
export function StudioPreview({ content }: { content: StudioContent }) {
  return (
    <div className="space-y-6 px-4 py-10 font-sans text-hoja">
      <section>
        <h2 className="mb-3 font-mono text-xs uppercase tracking-widest">Al compartir el enlace</h2>
        <div className="overflow-hidden rounded-2xl bg-hoja text-tinta">
          <Image src={content.share_image} alt="" width={1200} height={630} sizes="400px"
            className="aspect-[40/21] w-full object-cover" />
          <div className="space-y-1 p-4">
            <p className="font-semibold">{content.share_title}</p>
            <p className="text-sm text-tinta/80">{content.description}</p>
            <p className="text-xs text-tinta/60">{new URL(siteConfig.url).host}</p>
          </div>
        </div>
      </section>
      <section>
        <h2 className="mb-3 font-mono text-xs uppercase tracking-widest">Contacto que ven los clientes</h2>
        <p className="font-semibold">{content.email}</p>
        <p className="font-semibold">WhatsApp +{content.whatsapp}</p>
      </section>
    </div>
  );
}
