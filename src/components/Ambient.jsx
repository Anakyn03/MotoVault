import { useMemo } from 'react';

/** Decorative background: orange glow + slowly floating dots. */
export default function Ambient() {
  const particles = useMemo(
    () =>
      Array.from({ length: 22 }, () => {
        const size = Math.random() * 4 + 2;
        return {
          width: size,
          height: size,
          left: Math.random() * 100 + '%',
          top: Math.random() * 100 + '%',
          animationDuration: 4 + Math.random() * 5 + 's',
          animationDelay: Math.random() * 3 + 's',
        };
      }),
    []
  );

  return (
    <>
      <div className="ambient-particles" aria-hidden="true">
        {particles.map((style, i) => (
          <span key={i} className="particle" style={style} />
        ))}
      </div>
      <div className="ambient-glow" aria-hidden="true" />
    </>
  );
}
