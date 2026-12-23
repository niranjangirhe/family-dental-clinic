/** A stripe of toothpaste that squeezes out as you scroll. Drawn by useMotion. */
export default function Ribbon({ d, box, className }: { d: string; box: string; className: string }) {
  return (
    <svg className={`ribbon ${className}`} viewBox={box} preserveAspectRatio="none" aria-hidden="true">
      {['#14bfa3', '#ffffff', '#ff5d66'].map((c, i) => <path key={c} d={d} pathLength={1} stroke={c} strokeWidth={[64, 42, 20][i]} />)}
    </svg>
  );
}
