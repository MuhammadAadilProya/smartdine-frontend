/**
 * Photo na ho to khali box ki jagah ek warm tile with serving-dome glyph.
 * Menu card aur detail sheet dono isi ko use karte hain.
 */
export default function DishTile({ src, className = '', iconSize = 30, rounded = 'rounded-2xl' }) {
  if (src) {
    return <img src={src} alt="" loading="lazy" className={`object-cover ${rounded} ${className}`} />;
  }

  return (
    <div
      aria-hidden="true"
      className={`flex items-center justify-center ${rounded} ${className}`}
      style={{ background: 'linear-gradient(145deg,#FFE9D1 0%,#F7CE9B 58%,#EDB877 100%)' }}
    >
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 24 24"
        fill="none"
        stroke="#B06A24"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.5"
      >
        <circle cx="12" cy="5.2" r="1" />
        <path d="M4 16a8 8 0 0 1 16 0" />
        <path d="M2.5 19h19" />
      </svg>
    </div>
  );
}
