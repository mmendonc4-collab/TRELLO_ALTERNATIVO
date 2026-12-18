import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import { PROPOSAL_STATUSES, type ProposalStatus } from '../types/kanban';

interface StatusStyle {
  badge: string;
  dot: string;
  ring: string;
}

export const STATUS_STYLES: Record<ProposalStatus, StatusStyle> = {
  Recebido: {
    badge: 'bg-sky-500/15 text-sky-300 border-sky-400/35 hover:bg-sky-500/25',
    dot: 'bg-sky-400',
    ring: 'focus:ring-sky-400/50',
  },
  'Em Produção': {
    badge: 'bg-amber-500/15 text-amber-300 border-amber-400/35 hover:bg-amber-500/25',
    dot: 'bg-amber-400',
    ring: 'focus:ring-amber-400/50',
  },
  Finalizado: {
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35 hover:bg-emerald-500/25',
    dot: 'bg-emerald-400',
    ring: 'focus:ring-emerald-400/50',
  },
};

interface StatusBadgeProps {
  status: ProposalStatus;
  onChange?: (next: ProposalStatus) => void;
  size?: 'xs' | 'sm';
  align?: 'left' | 'right';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({
  status,
  onChange,
  size = 'xs',
  align = 'right',
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const style = STATUS_STYLES[status];

  useEffect(() => {
    if (!open) return;
    const handleOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [open]);

  const sizeClasses =
    size === 'xs'
      ? 'px-2 py-0.5 text-[11px] gap-1.5'
      : 'px-2.5 py-1 text-xs gap-1.5';

  if (!onChange) {
    return (
      <span
        className={`inline-flex items-center font-medium rounded-full border select-none ${sizeClasses} ${style.badge}`}
      >
        <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
        {status}
      </span>
    );
  }

  return (
    <div
      ref={containerRef}
      className="relative inline-block"
      onClick={(e) => e.stopPropagation()}
      onPointerDown={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((prev) => !prev);
        }}
        title="Alterar status da proposta"
        className={`inline-flex items-center font-medium rounded-full border transition-colors cursor-pointer ${sizeClasses} ${style.badge} ${style.ring} focus:outline-none focus:ring-2`}
      >
        <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
        <span>{status}</span>
        <ChevronDown className="w-3 h-3 opacity-75" />
      </button>

      {open && (
        <div
          className={`absolute z-50 mt-1.5 w-40 rounded-lg bg-slate-900 border border-slate-700/90 shadow-xl py-1 ${
            align === 'right' ? 'right-0' : 'left-0'
          }`}
        >
          {PROPOSAL_STATUSES.map((option) => {
            const optStyle = STATUS_STYLES[option];
            const selected = option === status;
            return (
              <button
                key={option}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onChange(option);
                  setOpen(false);
                }}
                className={`w-full flex items-center justify-between px-3 py-1.5 text-xs transition-colors ${
                  selected
                    ? 'bg-slate-800/90 text-slate-100 font-medium'
                    : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2">
                  <span className={`w-2 h-2 rounded-full ${optStyle.dot}`} />
                  {option}
                </span>
                {selected && <Check className="w-3.5 h-3.5 text-cobalt-400" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
