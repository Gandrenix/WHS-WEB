import Image from 'next/image';
import { DepthReading } from './hud/HeroHud';

export const RELIEF_PLANES = [
  { id: 'sierra-lejana', travel: .035 },
  { id: 'lomas-medias', travel: .09 },
  { id: 'cresta-cercana', travel: .18 },
] as const;

export function StrataScene() {
  return RELIEF_PLANES.map(({ id }) => (
    <div key={id} data-relief={id} className="relief-plane">
      <picture>
        <source media="(max-width: 740px)" srcSet={`/images/estrato/${id}-720.webp`} />
        <Image src={`/images/estrato/${id}.webp`} alt="" fill unoptimized loading="eager" />
      </picture>
      {id === 'cresta-cercana' && <DepthReading />}
    </div>
  ));
}
