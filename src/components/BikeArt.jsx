/** Hand-drawn inline bike line-art, tinted per category. */
export default function BikeArt({ color = '#FF6A00', strokeWidth = 4 }) {
  return (
    <svg viewBox="0 0 200 100" className="moto-svg" aria-hidden="true" focusable="false">
      <g stroke={color} strokeWidth={strokeWidth} fill="none" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="45" cy="72" r="18" />
        <circle cx="150" cy="72" r="18" />
        <path d="M45 72 L85 50 L100 50 L115 72" />
        <path d="M85 50 L92 32 L108 30" />
        <path d="M100 50 L112 40 L128 40 L150 72" />
        <path d="M78 48 L118 48" strokeWidth={strokeWidth * 2} />
      </g>
    </svg>
  );
}
