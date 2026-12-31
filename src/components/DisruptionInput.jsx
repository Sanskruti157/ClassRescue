import React, { useState, useRef } from 'react';

const EXAMPLES = [
  { label: 'Patil sir is on leave after 11', icon: '👨‍🏫' },
  { label: "Lab 2 PCs are down today",        icon: '🖥️' },
  { label: "Joshi ma'am is absent all day",   icon: '📋' },
  { label: 'Room 302 is unavailable at 12',   icon: '🚪' },
];

const LOADING_STEPS = [
  'Parsing with Gemini AI…',
  'Identifying affected classes…',
  'Checking free faculty slots…',
  'Running clash verification…',
  'Finalising timetable fix…',
];

export default function DisruptionInput({ onSubmit, loading }) {
  const [value, setValue] = useState('');
  const [focused, setFocused] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const stepTimer = useRef(null);

  // Cycle through loading steps while loading
  React.useEffect(() => {
    if (loading) {
      setStepIdx(0);
      stepTimer.current = setInterval(() => {
        setStepIdx(i => (i + 1) % LOADING_STEPS.length);
      }, 900);
    } else {
      clearInterval(stepTimer.current);
    }
    return () => clearInterval(stepTimer.current);
  }, [loading]);

  function handleSubmit(e) {
    e.preventDefault();
    const trimmed = value.trim();
    if (!trimmed) return;
    onSubmit(trimmed);
    setValue('');
  }

  return (
    <div className="rounded-2xl glass overflow-hidden animate-fadein">
      {/* Panel header */}
      <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-800/60 bg-slate-900/40">
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500/30 to-violet-600/30 border border-indigo-500/30 flex items-center justify-center glow-indigo">
          <svg className="w-4 h-4 text-indigo-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </div>
        <div>
          <h2 className="text-sm font-bold text-slate-100 leading-none">Disruption Command</h2>
          <p className="text-[11px] text-slate-500 mt-0.5 leading-none">Natural language → instant fix</p>
        </div>
        <div className="ml-auto flex items-center gap-1.5 text-[10px] font-bold text-indigo-300 bg-indigo-500/10 border border-indigo-500/25 rounded-full px-2.5 py-1 uppercase tracking-wider">
          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
          </svg>
          Gemini AI
        </div>
      </div>

      <div className="p-5 space-y-4">
        {/* AI command bar */}
        <form onSubmit={handleSubmit}>
          <div className={`relative rounded-xl transition-all duration-200 ${
            focused
              ? 'ring-2 ring-indigo-500/50 shadow-lg shadow-indigo-500/10'
              : 'ring-1 ring-slate-700/60'
          }`}>
            <div className="absolute left-3.5 top-3.5 text-slate-500">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
            </div>
            <textarea
              value={value}
              onChange={e => setValue(e.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSubmit(e); } }}
              placeholder="e.g. Patil sir is on leave after 11…"
              rows={2}
              disabled={loading}
              className="w-full bg-slate-900/80 rounded-xl pl-10 pr-16 py-3.5 text-sm text-slate-100 placeholder:text-slate-600 resize-none outline-none disabled:opacity-50 leading-relaxed"
            />
            <div className="absolute right-3 bottom-3 flex items-center gap-1.5">
              <kbd className="text-[10px] text-slate-600 bg-slate-800 border border-slate-700 rounded px-1.5 py-0.5 font-mono">↵</kbd>
            </div>
          </div>
        </form>

        {/* Quick prompt chips */}
        <div>
          <p className="text-[10px] font-semibold text-slate-600 uppercase tracking-widest mb-2">Quick test</p>
          <div className="flex flex-wrap gap-2">
            {EXAMPLES.map(ex => (
              <button
                key={ex.label}
                type="button"
                onClick={() => setValue(ex.label)}
                disabled={loading}
                className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-100 bg-slate-800/70 hover:bg-slate-700/80 border border-slate-700/50 hover:border-slate-600 rounded-lg px-3 py-1.5 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
              >
                <span>{ex.icon}</span>
                <span className="truncate max-w-[180px]">{ex.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Submit button */}
        <button
          onClick={handleSubmit}
          disabled={loading || !value.trim()}
          className={`w-full flex items-center justify-center gap-2.5 font-bold text-sm rounded-xl px-4 py-3 transition-all duration-200 ${
            loading
              ? 'bg-indigo-900/60 text-indigo-400 cursor-wait border border-indigo-700/40'
              : value.trim()
              ? 'bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white shadow-lg shadow-indigo-500/20 glow-indigo'
              : 'bg-slate-800/60 text-slate-600 cursor-not-allowed border border-slate-700/40'
          }`}
        >
          {loading ? (
            <>
              <svg className="w-4 h-4 animate-spin flex-shrink-0" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-20" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-80" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
              </svg>
              <span className="transition-all duration-300">{LOADING_STEPS[stepIdx]}</span>
            </>
          ) : (
            <>
              <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Analyze & Fix Timetable
            </>
          )}
        </button>
      </div>
    </div>
  );
}
