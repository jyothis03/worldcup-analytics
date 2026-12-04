import { cn } from '../../lib/utils';

/**
 * Refined champagne-to-silver perimeter shimmer for featured cards.
 */
export const BorderBeam = ({
  className,
  size = 180,
  duration = 8,
  delay = 0,
  colorFrom = '#e2b857',
  colorTo = '#a1a1aa',
}) => {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-0 rounded-[inherit] border border-transparent',
        '[mask-clip:padding-box,border-box] [mask-composite:intersect]',
        '[mask-image:linear-gradient(transparent,transparent),linear-gradient(#000,#000)]',
        className
      )}
    >
      <div
        className="absolute aspect-square animate-border-beam"
        style={{
          width: `${size}px`,
          offsetPath: 'rect(0 auto auto 0 round 16px)',
          animationDuration: `${duration}s`,
          animationDelay: `${delay}s`,
          background: `linear-gradient(to left, ${colorFrom}, ${colorTo}, transparent)`,
        }}
      />
    </div>
  );
};
