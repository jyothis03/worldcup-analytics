import { cn } from '../../lib/utils';

/**
 * Clean ambient editorial backdrop without harsh grid lines.
 */
export const BackgroundBeams = ({ className }) => {
  return (
    <div
      aria-hidden="true"
      className={cn('pointer-events-none absolute inset-0 overflow-hidden', className)}
    >
      <div className="absolute -top-40 left-1/2 h-[420px] w-[760px] -translate-x-1/2 rounded-full bg-amber-400/[0.06] blur-[140px]" />
      <div className="absolute top-24 right-1/4 h-72 w-72 rounded-full bg-sky-400/[0.04] blur-[130px]" />
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-200/20 to-transparent" />
    </div>
  );
};
