import React, { useState } from 'react';

function FixCard({ fix }) {
  const movedTime    = fix.oldEntry.time    !== fix.newEntry.time;
  const movedFaculty = fix.oldEntry.faculty !== fix.newEntry.faculty;
  const movedRoom    = fix.oldEntry.room    !== fix.newEntry.room;

  return (
    <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 space-y-3 glow-emerald animate-fadein">
      <div className="flex items-center gap-2">
        <div className="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center flex-shrink-0 border border-emerald-500/30">
          <svg className="w-3.5 h-3.5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <p className="text-sm font-bold text-emerald-300">
          {fix.newEntry.class} — {fix.newEntry.subject}
        </p>
        <span className="ml-auto text-[10px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-full px-2 py-0.5 uppercase tracking-wide">
          Fixed
        </span>
      </div>

      {/* Delta chips */}
      <div className="flex flex-wrap gap-2">
        {movedTime && <DeltaChip icon="🕐" label="Slot"    from={fix.oldEntry.time}    to={fix.newEntry.time} />}
        {movedFaculty && <DeltaChip icon="👨‍🏫" label="Faculty" from={fix.oldEntry.faculty} to={fix.newEntry.faculty} />}
        {movedRoom && <DeltaChip icon="🚪" label="Room"   from={fix.oldEntry.room}    to={fix.newEntry.room} />}
      </div>

      <p className="text-xs text-slate-400 leading-relaxed bg-slate-900/50 rounded-lg px-3 py-2 border border-slate-800/60">
        <span className="text-slate-600 font-medium">Why: </span>{fix.reason}
      </p>
    </div>
  );
}

function DeltaChip({ icon, label, from, to }) {
  return (
    <div className="inline-flex items-center gap-1.5 text-xs bg-slate-900/80 border border-slate-700/60 rounded-lg px-2.5 py-1.5">
      <span>{icon}</span>
      <span className="text-slate-500">{label}:</span>
      <span className="text-slate-400 line-through text-[11px]">{from}</span>
      <svg className="w-3 h-3 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
      </svg>
      <span className="text-emerald-300 font-semibold">{to}</span>
    </div>
  );
}

function FailCard({ failure }) {
  return (
    <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4 flex items-start gap-3 animate-fadein">
      <div className="w-6 h-6 rounded-full bg-red-500/20 flex items-center justify-center flex-shrink-0 border border-red-500/30 mt-0.5">
        <svg className="w-3.5 h-3.5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </div>
      <div>
        {failure.entry && (
          <p className="text-sm font-bold text-red-300">
            {failure.entry.class} — {failure.entry.subject}
            <span className="ml-2 text-xs font-normal text-red-400/60">@ {failure.entry.time}</span>
          </p>
        )}
        <p className="mt-1 text-xs text-red-400/70 leading-relaxed">{failure.reason}</p>
      </div>
    </div>
  );
}

function NoticeBox({ fixes }) {
  const [copied, setCopied] = useState(false);

  if (!fixes || fixes.length === 0) return null;

  const lines = fixes.map(fix => {
    const parts = [];
    if (fix.oldEntry.faculty !== fix.newEntry.faculty)
      parts.push(`Faculty: ${fix.oldEntry.faculty} → ${fix.newEntry.faculty}`);
    if (fix.oldEntry.room !== fix.newEntry.room)
      parts.push(`Room: ${fix.oldEntry.room} → ${fix.newEntry.room}`);
    if (fix.oldEntry.time !== fix.newEntry.time)
      parts.push(`Rescheduled: ${fix.oldEntry.time} → ${fix.newEntry.time}`);
    return `📢 ${fix.newEntry.class} | ${fix.newEntry.subject} (${fix.newEntry.time}): ${parts.join(', ')}.`;
  });

  const notice = [
    '🏫 *ClassRescue Notice*',
    "📅 Today's timetable update:",
    '',
    ...lines,
    '',
    'Please note the changes. 🙏',
  ].join('\n');

  function copyNotice() {
    navigator.clipboard.writeText(notice).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    });
  }

  return (
    <div className="rounded-2xl overflow-hidden border border-slate-700/60 glass animate-fadein">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 bg-slate-800/50 border-b border-slate-700/50">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center">
            <svg className="w-3.5 h-3.5 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
          </div>
          <div>
            <p className="text-xs font-bold text-slate-200">Student Notice</p>
            <p className="text-[10px] text-slate-500">WhatsApp-ready</p>
          </div>
        </div>
        <button
          onClick={copyNotice}
          className={`flex items-center gap-1.5 text-xs font-bold rounded-lg px-3 py-1.5 border transition-all duration-200 ${
            copied
              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 glow-emerald'
              : 'bg-slate-700/70 hover:bg-slate-600/80 text-slate-200 border-slate-600/60 hover:border-slate-500'
          }`}
        >
          {copied ? (
            <>
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
              Copied!
            </>
          ) : (
            <>
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round"
                  d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
              </svg>
              Copy Notice
            </>
          )}
        </button>
      </div>

      {/* Notice preview */}
      <pre className="px-4 py-4 text-xs text-slate-300 font-mono whitespace-pre-wrap leading-relaxed bg-slate-950/50">
        {notice}
      </pre>
    </div>
  );
}

export default function ResultPanel({ result }) {
  if (!result) return null;

  const { type, data } = result;

  if (type === 'clarify') {
    return (
      <div className="rounded-2xl border border-amber-500/25 bg-amber-500/5 p-5 flex items-start gap-3 glow-amber animate-fadein">
        <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/25 flex items-center justify-center flex-shrink-0">
          <svg className="w-5 h-5 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round"
              d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <div>
          <p className="text-sm font-bold text-amber-300 mb-1.5">Need more info</p>
          <p className="text-sm text-slate-300 leading-relaxed">{data.clarifyingQuestion}</p>
        </div>
      </div>
    );
  }

  if (type === 'error') {
    return (
      <div className="rounded-2xl border border-red-500/25 bg-red-500/5 p-5 flex items-start gap-3 glow-red animate-fadein">
        <div className="w-9 h-9 rounded-xl bg-red-500/15 border border-red-500/25 flex items-center justify-center flex-shrink-0">
          <svg className="w-5 h-5 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round"
              d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <div>
          <p className="text-sm font-bold text-red-300 mb-1.5">Error</p>
          <p className="text-xs text-red-400/80 leading-relaxed">{data.message}</p>
        </div>
      </div>
    );
  }

  if (type === 'solve') {
    const { fixes, failures, clashes, message } = data;

    return (
      <div className="space-y-3 animate-fadein">
        {message && fixes.length === 0 && failures.length === 0 && (
          <div className="rounded-2xl border border-blue-500/20 bg-blue-500/5 p-4 flex items-start gap-3">
            <svg className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-sm text-blue-300">{message}</p>
          </div>
        )}

        {fixes.length > 0 && (
          <div className="space-y-2">
            <SectionLabel color="emerald" icon="✓" label={`${fixes.length} Fix${fixes.length !== 1 ? 'es' : ''} Applied`} />
            {fixes.map((fix, i) => <FixCard key={i} fix={fix} />)}
          </div>
        )}

        {failures.length > 0 && (
          <div className="space-y-2">
            <SectionLabel color="red" icon="✕" label="Could Not Fix" />
            {failures.map((f, i) => <FailCard key={i} failure={f} />)}
          </div>
        )}

        {clashes?.length > 0 && (
          <div className="rounded-xl border border-red-500/25 bg-red-500/5 p-4 glow-red">
            <p className="text-xs font-bold text-red-400 uppercase tracking-widest mb-2">
              ⚠ Clash Verification Failed — Changes Rolled Back
            </p>
            {clashes.map((c, i) => (
              <p key={i} className="text-xs text-red-400/70 leading-relaxed mt-1">{c}</p>
            ))}
          </div>
        )}

        {fixes.length > 0 && <NoticeBox fixes={fixes} />}
      </div>
    );
  }

  return null;
}

function SectionLabel({ color, icon, label }) {
  const styles = {
    emerald: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
    red:     'text-red-400 bg-red-500/10 border-red-500/20',
  };
  return (
    <div className={`inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest border rounded-full px-2.5 py-1 ${styles[color]}`}>
      {icon} {label}
    </div>
  );
}
