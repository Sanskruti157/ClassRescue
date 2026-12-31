import React from 'react';

export default function Header({ onReset, modifiedCount, disruptionCount, hasConflict }) {
  const statusOk = !hasConflict;

  return (
    <header className="sticky top-0 z-30 glass border-b border-slate-800/60">
      {/* Top accent line */}
      <div className="h-px w-full bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex items-center justify-between gap-4 py-3">

        {/* Brand */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="relative flex-shrink-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center glow-indigo">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round"
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 border-2 border-slate-950" />
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight text-white leading-none">ClassRescue</h1>
            <p className="text-[11px] text-slate-500 leading-none mt-0.5">Timetable Command Center</p>
          </div>
        </div>

        {/* Center status pills */}
        <div className="hidden md:flex items-center gap-2 flex-wrap">
          {/* Clash-free pill */}
          <div className={`flex items-center gap-1.5 text-xs font-semibold rounded-full px-3 py-1.5 border transition-all ${
            statusOk
              ? 'text-emerald-300 bg-emerald-500/10 border-emerald-500/25 pulse-glow-emerald'
              : 'text-red-300 bg-red-500/10 border-red-500/25 pulse-glow-red'
          }`}>
            <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${statusOk ? 'bg-emerald-400' : 'bg-red-400'}`} />
            {statusOk ? 'Clash-Free Verified' : 'Conflict Detected'}
          </div>

          {/* Stat chips */}
          <StatChip label="Classes" value={4} color="indigo" />
          <StatChip label="Updated" value={modifiedCount} color="amber" />
          <StatChip label="Disruptions" value={disruptionCount} color="violet" />
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-2 flex-shrink-0">
          <span className="hidden sm:flex items-center gap-1.5 text-[11px] text-slate-400 bg-slate-800/60 border border-slate-700/60 rounded-full px-2.5 py-1">
            <svg className="w-3 h-3 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            Gemini AI
          </span>
          <button
            onClick={onReset}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white bg-slate-800/80 hover:bg-slate-700 border border-slate-700 hover:border-slate-600 rounded-lg px-3 py-1.5 transition-all"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Reset
          </button>
        </div>
      </div>
    </header>
  );
}

function StatChip({ label, value, color }) {
  const colors = {
    indigo: 'text-indigo-300 bg-indigo-500/10 border-indigo-500/20',
    amber:  'text-amber-300 bg-amber-500/10 border-amber-500/20',
    violet: 'text-violet-300 bg-violet-500/10 border-violet-500/20',
  };
  return (
    <div className={`flex items-center gap-1.5 text-xs font-semibold border rounded-full px-2.5 py-1 ${colors[color]}`}>
      <span className="font-bold">{value}</span>
      <span className="text-[10px] opacity-70">{label}</span>
    </div>
  );
}
