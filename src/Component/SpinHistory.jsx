import React from 'react';
import { History, Trash2 } from 'lucide-react';

export function SpinHistory({
  history = [],
  onClearHistory,
}) {
  if (history.length === 0) return null;

  return (
    <div
      id="spin-history-section"
      className="w-full bg-slate-950/60 border border-slate-800 rounded-2xl p-4 flex flex-col gap-2 mt-6"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-widest">
          <History className="w-3.5 h-3.5 text-amber-400" />
          <span>Recent Spins ({history.length})</span>
        </div>
        <button
          type="button"
          onClick={onClearHistory}
          className="text-[10px] font-black uppercase tracking-wider text-slate-500 hover:text-red-400 transition-colors flex items-center gap-1"
        >
          <Trash2 className="w-3 h-3" />
          <span>Clear</span>
        </button>
      </div>

      <div className="flex items-center gap-2 overflow-x-auto py-1 custom-scrollbar">
        {history.map((item, idx) => (
          <div
            key={item.id || idx}
            className="flex items-center gap-2 bg-slate-900 border border-slate-800 px-3.5 py-1.5 rounded-xl shrink-0 text-xs font-bold"
          >
            <span className="text-[10px] text-slate-600 font-mono">#{idx + 1}</span>
            <span
              style={{ backgroundColor: item.color }}
              className="w-2.5 h-2.5 rounded-full"
            />
            <span className="text-slate-200">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
