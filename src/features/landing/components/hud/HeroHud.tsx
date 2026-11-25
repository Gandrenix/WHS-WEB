import { Live, TypedLine } from './HudText';

export function SkyReadings() {
  return (
    <div className="surface-coordinates font-mono">
      <div>04° 46′ <Live base={32} amp={2} pad={2} everyMs={1700} delay={200} />″ N</div>
      <div>74° 04′ <Live base={12} amp={2} pad={2} everyMs={2100} delay={450} />″ W</div>
      <small><TypedLine text="● FIX 3D · ±0.4 m" delay={750} /></small>
    </div>
  );
}

export function DepthReading() {
  return (
    <div className="surface-sounding font-mono">
      <div>STRATA I</div>
      <Live base={120} amp={0.3} decimals={1} prefix="−" suffix=" m" everyMs={1500} delay={850} />
    </div>
  );
}
