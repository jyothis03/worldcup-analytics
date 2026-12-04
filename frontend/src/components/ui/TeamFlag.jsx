import { useState } from 'react';
import { getFlagUrl, getTeamShortCode } from '../../utils/flags';
import { cn } from '../../lib/utils';

const SIZE_MAP = {
  xs: 'h-4 w-6 rounded',
  sm: 'h-6 w-9 rounded-md',
  md: 'h-8 w-12 rounded-md',
  lg: 'h-10 w-15 rounded-lg',
};

/**
 * Crisp rectangular national flag with graceful fallback code badge.
 */
export const TeamFlag = ({ teamName, size = 'md', className }) => {
  const [failed, setFailed] = useState(false);
  const flagUrl = getFlagUrl(teamName, 80);

  if (!flagUrl || failed) {
    return (
      <div
        className={cn(
          'flex shrink-0 items-center justify-center border border-emerald-400/25 bg-emerald-950/60 font-mono text-[10px] font-bold text-emerald-300',
          SIZE_MAP[size] || SIZE_MAP.md,
          className
        )}
      >
        {getTeamShortCode(teamName)}
      </div>
    );
  }

  return (
    <img
      src={flagUrl}
      alt={teamName || 'Team flag'}
      loading="lazy"
      onError={() => setFailed(true)}
      className={cn(
        'shrink-0 object-cover shadow-md ring-1 ring-white/15',
        SIZE_MAP[size] || SIZE_MAP.md,
        className
      )}
    />
  );
};
