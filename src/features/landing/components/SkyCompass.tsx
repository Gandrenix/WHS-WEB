import Image from 'next/image';

export function SkyCompass() {
  return (
    <picture>
      <source media="(max-width: 740px)" srcSet="/images/estrato/brujula-rosa-180.webp" />
      <Image src="/images/estrato/brujula-rosa.webp" width={352} height={352} alt="" unoptimized loading="eager" className="sky-compass" />
    </picture>
  );
}
