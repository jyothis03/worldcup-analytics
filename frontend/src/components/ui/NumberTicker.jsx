import { useEffect, useState } from 'react';
import { cn } from '../../lib/utils';

/**
 * Smooth count-up numeric display for scores, rankings, and KPIs.
 */
export const NumberTicker = ({
  value,
  duration = 700,
  decimals = 0,
  suffix = '',
  prefix = '',
  className,
}) => {
  const numericValue = Number(value) || 0;
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let frameId;
    const startTime = performance.now();

    const step = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(numericValue * eased);
      if (progress < 1) {
        frameId = requestAnimationFrame(step);
      }
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [numericValue, duration]);

  const formatted =
    decimals > 0 ? displayValue.toFixed(decimals) : Math.round(displayValue).toString();

  return (
    <span className={cn('tabular-nums font-mono', className)}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
};
