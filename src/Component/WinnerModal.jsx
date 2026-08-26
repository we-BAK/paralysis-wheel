import React, { useEffect } from 'react';
import confetti from 'canvas-confetti';
import { playWinFanfare, playClickFeedback } from '../utils/audio';
import { RotateCw, X, Trash2 } from 'lucide-react';

export function WinnerModal({
  winner = null,
  onClose,
  onSpinAgain,
  onRemoveWinner,
}) {
  useEffect(() => {
    if (!winner) return;

    playWinFanfare();

    const end = Date.now() + 1000;
    const colors = ['#f59e0b', '#10b981', '#6366f1', '#ec4899', '#f97316', '#38bdf8'];

    (function frame() {
      confetti({
        particleCount: 6,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.7 },
        colors,
      });
      confetti({
        particleCount: 6,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.7 },
        colors,
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    })();
  }, [winner]);

  if (!winner) return null;

  return (
    <div
      id="winner-celebration-overlay"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200"
    >
      <div
        id="winner-modal-card"
        className="relative w-full max-w-md bg-slate-900 border-2 border-slate-800 rounded-3xl p-8 shadow-[0_0_80px_rgba(0,0,0,0.8)] text-center transform transition-all animate-in zoom-in-95 duration-200"
      >
        <button
          type="button"
          onClick={() => {
            playClickFeedback();
            if (onClose) onClose();
          }}
          className="absolute top-5 right-5 p-2 text-slate-500 hover:text-white bg-slate-950 rounded-full border border-slate-800 transition-colors"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Geometric Winner Card Banner */}
        <div className="flex items-center justify-center gap-3 bg-emerald-500/10 border border-emerald-500/30 px-6 py-3 rounded-2xl mb-6">
          <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-400">
            Winner Selected
          </span>
        </div>

        <div
          style={{ borderColor: winner.color }}
          className="p-6 my-4 rounded-2xl bg-slate-950 border-2 shadow-inner"
        >
          <p className="text-3xl sm:text-4xl font-black text-white uppercase tracking-tight break-words">
            {winner.label}
          </p>
        </div>

        <p className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-8">
          The Fortune Engine has decided
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-3">
          <button
            type="button"
            onClick={() => {
              playClickFeedback();
              if (onSpinAgain) onSpinAgain();
            }}
            className="w-full sm:flex-1 py-4 px-6 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm uppercase tracking-widest flex items-center justify-center gap-2 shadow-[0_10px_25px_rgba(251,191,36,0.3)] transition-all active:scale-95"
          >
            <RotateCw className="w-4 h-4" />
            <span>Spin Again</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playClickFeedback();
              if (onRemoveWinner) onRemoveWinner(winner);
            }}
            className="w-full sm:w-auto py-4 px-6 rounded-full bg-slate-950 hover:bg-red-950/70 border border-slate-800 hover:border-red-700 text-slate-400 hover:text-red-300 font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all"
            title="Remove from wheel"
          >
            <Trash2 className="w-4 h-4" />
            <span>Remove</span>
          </button>
        </div>
      </div>
    </div>
  );
}
