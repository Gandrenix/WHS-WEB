import Image from 'next/image';

type Scenery = 'atlas' | 'observatorio' | 'teatro';

/** Ilustración decorativa de un estrato, con encuadre ligero para pantallas estrechas. */
export function EstratoScenery({ scene, className }: { scene: Scenery; className: string }) {
  const base = '/images/estrato/' + scene;
  return (
    <picture className={className}>
      <source media="(max-width: 720px)" srcSet={base + '-720.webp'} />
      <Image alt="" src={base + '.webp'} fill loading="lazy" unoptimized className="object-cover" />
    </picture>
  );
}

