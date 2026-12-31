import React, { useState } from 'react';

const STATUS_STYLES = {
  fixed:    'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
  nofix:    'text-red-400 bg-red-500/10 border-red-500/20',
  nochange: 'text-slate-400 bg-slate-500/10 border-slate-500/20',
  unclear:  'text-amber-400 bg-amber-500/10 border-amber-500/20',
  error:    'text-red-400 bg-red-500/10 border-red-500/20',
};

function getStatus(item) {
  if (item.type === 'clarify') return 'unclear';
  if (item.type === 'error')   return 'error';
  if (item.data?.fixes?.length > 0)    return 'fixed';
  if (item.data?.failures?.length > 0) return 'nofix';
  return 'nochange';
}

const STATUS_LABELS = {
  fixed:    'Fixed',
  nofix:    'No Fix',
  nochange: 'No Change',
  unclear:  'Unclear',
  error:    'Error',
};

export default function HistoryLog({ history }) {
  const [open, setOpen] = useState(false);

  if (history.length === 0) return null;

  return (
    <div className="rounded-2xl glass overflow-hidden animate-fadein">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-5 py-4 hover:bg-slate-800/30 transition-colors"
      >
        <span className="flex items-center gap-2.5">
          <div className="w-6 h-6 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center">
            <svg className="w-3.5 h-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <span className="text-sm font-bold text-slate-200">Disruption History</span>
          <span className="text-[10px] font-semibold text-slate-500 bg-slate-800/80 border border-slate-700/60 rounded-full px-2 py-0.5">
            {history.length}
          </span>
        </span>
        <svg
          className={`w-4 h-4 text-slate-500 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
          fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && (
        <div className="border-t border-slate-800/60 max-h-80 overflow-y-auto scrollbar-thin">
          {[...history].reverse().map((item, i) => {
            const status = getStatus(item);
            return (
              <div
                key={i}
                className="px-5 py-3.5 border-b border-slate-800/40 last:border-0 hover:bg-slate-800/20 transition-colors"
              >
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-[11px] text-slate-600 font-mono">{item.timestamp}</span>
                  <span className={`text-[9px] font-bold uppercase tracking-widest rounded-full px-2 py-0.5 border ${STATUS_STYLES[status]}`}>
                    {STATUS_LABELS[status]}
                  </span>
                </div>
                <p className="text-xs font-semibold text-slate-300">"{item.message}"</p>
                {item.type === 'solve' && item.data?.fixes?.length > 0 && (
                  <div className="mt-2 space-y-1">
                    {item.data.fixes.map((fix, fi) => (
                      <p key={fi} className="text-[11px] text-slate-500 pl-3 border-l-2 border-emerald-500/30 leading-relaxed">
                        {fix.newEntry.class} {fix.newEntry.subject}
                        {fix.oldEntry.faculty !== fix.newEntry.faculty && ` · ${fix.oldEntry.faculty}→${fix.newEntry.faculty}`}
                        {fix.oldEntry.room    !== fix.newEntry.room    && ` · ${fix.oldEntry.room}→${fix.newEntry.room}`}
                        {fix.oldEntry.time    !== fix.newEntry.time    && ` · ${fix.oldEntry.time}→${fix.newEntry.time}`}
                      </p>
                    ))}
                  </div>
                )}
                {item.type === 'solve' && item.data?.failures?.length > 0 && (
                  <div className="mt-2 space-y-1">
                    {item.data.failures.map((f, fi) => (
                      <p key={fi} className="text-[11px] text-red-400/60 pl-3 border-l-2 border-red-500/30 leading-relaxed">
                        {f.entry ? `${f.entry.class} ${f.entry.subject}: ` : ''}{f.reason}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
