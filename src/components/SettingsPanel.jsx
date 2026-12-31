import React, { useState } from 'react';

export default function SettingsPanel() {
  const [open, setOpen] = useState(false);
  const hasKey = !!(import.meta.env.VITE_GEMINI_API_KEY &&
    import.meta.env.VITE_GEMINI_API_KEY !== 'your_gemini_api_key_here');

  return (
    <div className="rounded-2xl glass overflow-hidden">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-5 py-4 hover:bg-slate-800/30 transition-colors"
      >
        <span className="flex items-center gap-2.5">
          <div className="w-6 h-6 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center">
            <svg className="w-3.5 h-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round"
                d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <span className="text-sm font-bold text-slate-200">Settings & Setup</span>
        </span>
        <div className="flex items-center gap-2">
          <span className={`text-[9px] font-bold uppercase tracking-widest rounded-full px-2.5 py-1 border ${
            hasKey
              ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
              : 'text-red-400 bg-red-500/10 border-red-500/20'
          }`}>
            {hasKey ? '● API Ready' : '● No Key'}
          </span>
          <svg
            className={`w-4 h-4 text-slate-500 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
            fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </button>

      {open && (
        <div className="border-t border-slate-800/60 p-5 space-y-5 text-sm">

          {/* API key */}
          <div>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2.5">Gemini API Key</p>
            <div className={`rounded-xl border p-3.5 ${hasKey ? 'border-emerald-500/20 bg-emerald-500/5' : 'border-red-500/20 bg-red-500/5'}`}>
              {hasKey ? (
                <p className="text-sm text-emerald-300 flex items-center gap-2">
                  <svg className="w-4 h-4 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                  <code className="font-mono text-xs">VITE_GEMINI_API_KEY</code> is configured ✓
                </p>
              ) : (
                <div className="space-y-2.5">
                  <p className="text-red-300 font-semibold text-sm">API key not found</p>
                  <p className="text-slate-400 text-xs leading-relaxed">
                    Create a <code className="font-mono bg-slate-800 px-1 rounded text-amber-300">.env</code> file in the project root:
                  </p>
                  <code className="block font-mono text-xs bg-slate-900 border border-slate-700 rounded-lg px-3 py-2.5 text-amber-300">
                    VITE_GEMINI_API_KEY=your_key_here
                  </code>
                  <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs text-indigo-400 hover:text-indigo-300 underline">
                    Get a free key at aistudio.google.com →
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* Free Slots Reference */}
          <div>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2.5">Free Slots Reference</p>
            <div className="rounded-xl border border-slate-700/50 overflow-hidden">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-slate-800/60 border-b border-slate-700/50">
                    <th className="px-3 py-2 text-left text-slate-500 font-semibold">Resource</th>
                    <th className="px-3 py-2 text-left text-slate-500 font-semibold">Type</th>
                    <th className="px-3 py-2 text-left text-slate-500 font-semibold">Free Slots</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/40">
                  {[
                    ['Joshi',    'Faculty',   '10-11, 11-12'],
                    ['Deshmukh', 'Faculty',   '11-12, 12-1'],
                    ['Kulkarni', 'Faculty',   '12-1'],
                    ['Room 303', 'Classroom', '10-11, 11-12, 12-1'],
                    ['Lab 1',    'Lab',       '12-1'],
                  ].map(([name, type, slots]) => (
                    <tr key={name} className="hover:bg-slate-800/20 transition-colors">
                      <td className="px-3 py-2 text-slate-300 font-semibold">{name}</td>
                      <td className="px-3 py-2">
                        <span className={`text-[10px] font-semibold rounded-full px-2 py-0.5 border ${
                          type === 'Lab' ? 'text-purple-300 bg-purple-500/10 border-purple-500/20'
                          : type === 'Classroom' ? 'text-blue-300 bg-blue-500/10 border-blue-500/20'
                          : 'text-slate-400 bg-slate-800 border-slate-700'
                        }`}>{type}</span>
                      </td>
                      <td className="px-3 py-2 text-slate-400 font-mono">{slots}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Demo scenarios */}
          <div>
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-2.5">Demo Scenarios</p>
            <div className="space-y-2">
              {[
                ['Patil sir is on leave after 11', 'Deshmukh replaces Patil for SY-B DSA at 11-12'],
                ['Lab 2 PCs are down today',        'DBMS Lab moves to Lab 1 at 12-1'],
                ['Patil sir is absent today',       'Fixes both SY-A (10-11) and SY-B (11-12) DSA'],
              ].map(([prompt, outcome], i) => (
                <div key={i} className="flex items-start gap-2.5 rounded-lg bg-slate-800/40 border border-slate-700/40 px-3 py-2.5">
                  <span className="text-[10px] font-bold text-indigo-400 font-mono mt-0.5 flex-shrink-0">{i + 1}.</span>
                  <div>
                    <p className="text-xs text-slate-300 font-medium">"{prompt}"</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">→ {outcome}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
