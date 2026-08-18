import React, { useState, useRef, useEffect } from 'react';
import confetti from 'canvas-confetti';

// Audio Synthesizer via Web Audio API
const playTickSound = () => {
  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(600, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(120, audioCtx.currentTime + 0.04);

    gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.04);

    osc.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start();
    osc.stop(audioCtx.currentTime + 0.04);
  } catch (e) {}
};

const DEFAULT_PRESETS = {
  Food: [
    { label: 'Pizza', color: '#ef4444' },
    { label: 'Tacos', color: '#f97316' },
    { label: 'Sushi', color: '#f59e0b' },
    { label: 'Burgers', color: '#10b981' },
    { label: 'Ramen', color: '#06b6d4' },
    { label: 'Pasta', color: '#6366f1' }
  ],
  Decision: [
    { label: 'Yes', color: '#10b981' },
    { label: 'No', color: '#ef4444' },
    { label: 'Maybe', color: '#f59e0b' }
  ],
  Games: [
    { label: 'Valorant', color: '#ef4444' },
    { label: 'Minecraft', color: '#10b981' },
    { label: 'Apex Legends', color: '#f97316' },
    { label: 'Fortnite', color: '#3b82f6' }
  ]
};

const PALETTE = ['#ef4444', '#f97316', '#f59e0b', '#10b981', '#06b6d4', '#6366f1', '#a855f7', '#ec4899'];

export default function App() {
  const [items, setItems] = useState(DEFAULT_PRESETS.Food);
  const [singleInput, setSingleInput] = useState('');
  const [bulkInput, setBulkInput] = useState('');
  const [inputTab, setInputTab] = useState('single'); // 'single' | 'bulk' | 'presets'
  const [winner, setWinner] = useState(null);
  const [isSpinning, setIsSpinning] = useState(false);

  const canvasRef = useRef(null);
  const rotationRef = useRef(0);
  const animFrameRef = useRef(null);
  const lastSegmentRef = useRef(-1);

  const sliceAngle = (2 * Math.PI) / items.length;

  const drawWheel = (currentAngle) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const radius = canvas.width / 2;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    items.forEach((item, i) => {
      const angle = currentAngle + i * sliceAngle;
      
      ctx.beginPath();
      ctx.moveTo(radius, radius);
      ctx.arc(radius, radius, radius - 8, angle, angle + sliceAngle);
      ctx.closePath();
      ctx.fillStyle = item.color;
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#0f172a';
      ctx.stroke();

      ctx.save();
      ctx.translate(radius, radius);
      ctx.rotate(angle + sliceAngle / 2);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 15px sans-serif';
      ctx.shadowColor = 'rgba(0,0,0,0.6)';
      ctx.shadowBlur = 4;
      ctx.fillText(item.label, radius - 28, 5);
      ctx.restore();
    });

    ctx.beginPath();
    ctx.arc(radius, radius, radius - 4, 0, 2 * Math.PI);
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#334155';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(radius, radius, 28, 0, 2 * Math.PI);
    ctx.fillStyle = '#0f172a';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#fbbf24';
    ctx.stroke();
  };

  useEffect(() => {
    drawWheel(rotationRef.current);
  }, [items]);

  const checkTick = (angle) => {
    const normalizedAngle = (3 * Math.PI / 2 - (angle % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
    const currentSegment = Math.floor(normalizedAngle / sliceAngle);

    if (currentSegment !== lastSegmentRef.current) {
      playTickSound();
      lastSegmentRef.current = currentSegment;
    }
  };

  const spin = () => {
    if (isSpinning || items.length < 2) return;

    setIsSpinning(true);
    setWinner(null);

    const startAngle = rotationRef.current;
    const totalSpin = (Math.floor(Math.random() * 5) + 8) * 2 * Math.PI + Math.random() * 2 * Math.PI;
    const duration = 5000;
    const startTime = performance.now();

    const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

    const animate = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = easeOutCubic(progress);

      const currentRotation = startAngle + totalSpin * easedProgress;
      rotationRef.current = currentRotation;

      drawWheel(currentRotation);
      checkTick(currentRotation);

      if (progress < 1) {
        animFrameRef.current = requestAnimationFrame(animate);
      } else {
        setIsSpinning(false);
        const finalNormalizedAngle = (3 * Math.PI / 2 - (currentRotation % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
        const winningIdx = Math.floor(finalNormalizedAngle / sliceAngle);
        setWinner(items[winningIdx].label);
        confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
      }
    };

    animFrameRef.current = requestAnimationFrame(animate);
  };

  const handleAddSingle = (e) => {
    e.preventDefault();
    if (!singleInput.trim()) return;
    const newColor = PALETTE[items.length % PALETTE.length];
    setItems([...items, { label: singleInput.trim(), color: newColor }]);
    setSingleInput('');
  };

  const handleAddBulk = () => {
    const lines = bulkInput
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.length > 0);

    if (lines.length === 0) return;

    const formatted = lines.map((label, idx) => ({
      label,
      color: PALETTE[(items.length + idx) % PALETTE.length]
    }));

    setItems([...items, ...formatted]);
    setBulkInput('');
    setInputTab('single');
  };

  const handleUpdateColor = (index, color) => {
    const next = [...items];
    next[index].color = color;
    setItems(next);
  };

  const handleRemove = (index) => {
    if (items.length <= 2) return;
    setItems(items.filter((_, i) => i !== index));
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-6">
      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 gap-8 bg-slate-900 border border-slate-800 p-8 rounded-3xl shadow-2xl">
        
        {/* LEFT COLUMN: User Input Acceptor Panel */}
        <div className="lg:col-span-6 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-800 pb-8 lg:pb-0 lg:pr-8">
          <div>
            <h2 className="text-xl font-bold mb-4 text-slate-100">Wheel Options</h2>

            {/* Input Navigation Header */}
            <div className="flex border-b border-slate-800 mb-6">
              <button
                onClick={() => setInputTab('single')}
                className={`pb-3 px-3 font-semibold text-sm transition-colors border-b-2 ${
                  inputTab === 'single'
                    ? 'border-amber-400 text-amber-400'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                + Single Item
              </button>
              <button
                onClick={() => setInputTab('bulk')}
                className={`pb-3 px-3 font-semibold text-sm transition-colors border-b-2 ${
                  inputTab === 'bulk'
                    ? 'border-amber-400 text-amber-400'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                📋 Bulk Add
              </button>
              <button
                onClick={() => setInputTab('presets')}
                className={`pb-3 px-3 font-semibold text-sm transition-colors border-b-2 ${
                  inputTab === 'presets'
                    ? 'border-amber-400 text-amber-400'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                ⚡ Presets
              </button>
            </div>

            {/* Mode 1: Single Option Input */}
            {inputTab === 'single' && (
              <form onSubmit={handleAddSingle} className="flex gap-2 mb-6">
                <input
                  type="text"
                  value={singleInput}
                  onChange={(e) => setSingleInput(e.target.value)}
                  placeholder="Type an option..."
                  className="flex-1 bg-slate-800 border border-slate-700/80 rounded-xl px-4 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-400"
                />
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-500 font-bold px-6 py-3 rounded-xl transition-colors shadow-md"
                >
                  Add
                </button>
              </form>
            )}

            {/* Mode 2: Bulk Option Input */}
            {inputTab === 'bulk' && (
              <div className="space-y-3 mb-6">
                <textarea
                  value={bulkInput}
                  onChange={(e) => setBulkInput(e.target.value)}
                  placeholder="Paste multiple options (one per line)..."
                  rows={4}
                  className="w-full bg-slate-800 border border-slate-700/80 rounded-xl p-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-400 text-sm"
                />
                <button
                  onClick={handleAddBulk}
                  className="w-full bg-indigo-600 hover:bg-indigo-500 font-bold py-2.5 rounded-xl transition-colors text-sm shadow-md"
                >
                  Append Choices
                </button>
              </div>
            )}

            {/* Mode 3: Quick Presets */}
            {inputTab === 'presets' && (
              <div className="grid grid-cols-3 gap-3 mb-6">
                {Object.keys(DEFAULT_PRESETS).map((key) => (
                  <button
                    key={key}
                    onClick={() => setItems(DEFAULT_PRESETS[key])}
                    className="p-3 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl text-xs font-bold text-slate-200 uppercase tracking-wider transition-all"
                  >
                    Load {key}
                  </button>
                ))}
              </div>
            )}

            {/* Manage Slice Items */}
            <div className="flex justify-between items-center mb-2 px-1">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Active Options ({items.length})
              </span>
              <button
                onClick={() => setItems([])}
                className="text-xs text-slate-500 hover:text-red-400 font-semibold transition-colors"
              >
                Clear All
              </button>
            </div>

            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {items.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between bg-slate-800/80 border border-slate-700/60 px-3.5 py-2 rounded-xl group"
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="color"
                      value={item.color}
                      onChange={(e) => handleUpdateColor(idx, e.target.value)}
                      className="w-6 h-6 rounded-md border-0 bg-transparent cursor-pointer p-0"
                    />
                    <span className="font-medium text-sm text-slate-200">{item.label}</span>
                  </div>

                  {items.length > 2 && (
                    <button
                      onClick={() => handleRemove(idx)}
                      className="text-slate-500 hover:text-red-400 font-bold text-sm px-1 transition-colors opacity-80 group-hover:opacity-100"
                    >
                      ✕
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Interactive Canvas Wheel & Output */}
        <div className="lg:col-span-6 flex flex-col items-center justify-center relative">
          {/* Top Pointer */}
          <div className="w-0 h-0 border-l-[16px] border-l-transparent border-r-[16px] border-r-transparent border-t-[28px] border-t-amber-400 z-20 -mb-5 drop-shadow-lg" />

          {/* HTML Canvas Wheel */}
          <canvas ref={canvasRef} width={360} height={360} className="rounded-full shadow-2xl" />

          {/* Spin Trigger */}
          <button
            onClick={spin}
            disabled={isSpinning || items.length < 2}
            className="mt-6 w-52 py-3.5 bg-amber-400 hover:bg-amber-300 disabled:opacity-40 text-slate-950 font-black rounded-xl text-lg uppercase tracking-wider shadow-lg transition-all active:scale-95"
          >
            {isSpinning ? 'Spinning...' : 'Spin Wheel'}
          </button>

          {/* Result Banner */}
          {winner && (
            <div className="mt-6 w-full p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-2xl text-center animate-pulse">
              <span className="text-xs font-semibold text-emerald-400 tracking-wider uppercase">Winner</span>
              <p className="text-3xl font-black text-emerald-300 mt-1">{winner}</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}