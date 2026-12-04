import { useRef, useState } from 'react';
import { cn } from '../../lib/utils';

/**
 * Subtle Apple/Linear-style mouse-tracking sheen card.
 */
export const SpotlightCard = ({
  children,
  className,
  spotlightColor = 'rgba(255, 255, 255, 0.06)',
  onClick,
  ...props
}) => {
  const cardRef = useRef(null);
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    setCoords({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={onClick}
      className={cn(
        'group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-zinc-900/70 backdrop-blur-xl transition-all duration-300',
        'hover:border-white/[0.18] hover:bg-zinc-900/90 hover:shadow-[0_20px_40px_-20px_rgba(0,0,0,0.75)]',
        onClick && 'cursor-pointer',
        className
      )}
      {...props}
    >
      {/* Subtle radial sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-px rounded-2xl transition-opacity duration-300"
        style={{
          opacity: isHovered ? 1 : 0,
          background: `radial-gradient(380px circle at ${coords.x}px ${coords.y}px, ${spotlightColor}, transparent 65%)`,
        }}
      />

      {/* Crisp hairline top highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-amber-200/35 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />

      <div className="relative z-10 h-full">{children}</div>
    </div>
  );
};
