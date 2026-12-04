import { motion } from 'motion/react';
import { cn } from '../../lib/utils';

/**
 * Sliding pill tab switcher with crisp ivory active indicator.
 */
export const AnimatedTabs = ({
  tabs,
  activeTab,
  onChange,
  layoutId = 'active-pill',
  className,
  size = 'md',
}) => {
  return (
    <div
      className={cn(
        'inline-flex items-center gap-1 rounded-xl border border-white/[0.08] bg-zinc-900/90 p-1 backdrop-blur-md',
        className
      )}
    >
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        const Icon = tab.icon;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={cn(
              'relative flex items-center gap-2 rounded-lg font-medium transition-colors cursor-pointer whitespace-nowrap',
              size === 'sm' ? 'px-3 py-1.5 text-xs' : 'px-4 py-2 text-sm',
              isActive ? 'text-zinc-950' : 'text-zinc-400 hover:text-zinc-100'
            )}
          >
            {isActive && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="absolute inset-0 rounded-lg bg-zinc-100 shadow-sm"
              />
            )}
            <span className="relative z-10 flex items-center gap-1.5">
              {Icon && <Icon className={size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4'} />}
              <span>{tab.label}</span>
              {tab.badge !== undefined && (
                <span
                  className={cn(
                    'rounded-full px-1.5 py-0.5 text-[10px] font-mono font-semibold',
                    isActive
                      ? 'bg-zinc-950/15 text-zinc-900'
                      : 'bg-white/10 text-zinc-300'
                  )}
                >
                  {tab.badge}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
};
