import React, { useEffect, useRef, useState, useCallback } from 'react';
import { playTickSound } from '../utils/audio';
import { Sparkles, Play } from 'lucide-react';

export function WheelCanvas({
  items = [],
  isSpinning = false,
  onSpinStart,
  onSpinEnd,
  spinSpeed = 5200,
}) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const rotationRef = useRef(0);
  const animFrameRef = useRef(null);
  const lastSegmentRef = useRef(-1);
  const [pointerDeflect, setPointerDeflect] = useState(0);
  const [canvasSize, setCanvasSize] = useState(440);

  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        const width = containerRef.current.clientWidth;
        const size = Math.max(260, Math.min(440, width - 24));
        setCanvasSize(size);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const totalItems = Math.max(items.length, 1);
  const sliceAngle = (2 * Math.PI) / totalItems;

  const drawWheel = useCallback(
    (currentAngle) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = window.devicePixelRatio || 1;
      const size = canvasSize;

      if (canvas.width !== size * dpr || canvas.height !== size * dpr) {
        canvas.width = size * dpr;
        canvas.height = size * dpr;
      }

      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, size, size);

      const center = size / 2;
      const radius = center - 2;

      // Draw slices with geometric lines
      items.forEach((item, i) => {
        const startAngle = currentAngle + i * sliceAngle;
        const endAngle = startAngle + sliceAngle;

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(center, center);
        ctx.arc(center, center, radius, startAngle, endAngle);
        ctx.closePath();

        ctx.fillStyle = item.color;
        ctx.fill();

        ctx.lineWidth = 3;
        ctx.strokeStyle = '#0f172a';
        ctx.stroke();
        ctx.restore();

        // Label
        ctx.save();
        ctx.translate(center, center);
        ctx.rotate(startAngle + sliceAngle / 2);
        ctx.textAlign = 'right';
        ctx.textBaseline = 'middle';

        let fontSize = 15;
        if (items.length > 16) fontSize = 11;
        else if (items.length > 10) fontSize = 13;
        else if (items.length <= 4) fontSize = 18;

        ctx.font = `900 ${fontSize}px system-ui, -apple-system, sans-serif`;
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.7)';
        ctx.shadowBlur = 4;
        ctx.shadowOffsetX = 1;
        ctx.shadowOffsetY = 1;

        const maxTextWidth = radius - 45;
        let displayLabel = String(item.label || '').toUpperCase();
        if (ctx.measureText(displayLabel).width > maxTextWidth) {
          while (
            displayLabel.length > 3 &&
            ctx.measureText(displayLabel + '…').width > maxTextWidth
          ) {
            displayLabel = displayLabel.slice(0, -1);
          }
          displayLabel += '…';
        }

        ctx.fillText(displayLabel, radius - 24, 0);
        ctx.restore();
      });

      // Center Hub
      const hubRadius = Math.max(26, size * 0.08);

      ctx.beginPath();
      ctx.arc(center, center, hubRadius, 0, 2 * Math.PI);
      ctx.fillStyle = '#0f172a';
      ctx.fill();
      ctx.lineWidth = 4;
      ctx.strokeStyle = '#fbbf24';
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(center, center, hubRadius * 0.35, 0, 2 * Math.PI);
      ctx.fillStyle = '#fbbf24';
      ctx.fill();

      ctx.restore();
    },
    [items, sliceAngle, canvasSize]
  );

  useEffect(() => {
    drawWheel(rotationRef.current);
  }, [drawWheel]);

  const checkPegTick = useCallback(
    (angle, speedMultiplier) => {
      const normalizedAngle =
        ((3 * Math.PI) / 2 - (angle % (2 * Math.PI)) + 2 * Math.PI) %
        (2 * Math.PI);
      const currentSegment = Math.floor(normalizedAngle / sliceAngle);

      if (currentSegment !== lastSegmentRef.current) {
        playTickSound(Math.min(1.5, Math.max(0.6, speedMultiplier)));
        lastSegmentRef.current = currentSegment;

        setPointerDeflect(-14);
        setTimeout(() => setPointerDeflect(5), 35);
        setTimeout(() => setPointerDeflect(0), 80);
      }
    },
    [sliceAngle]
  );

  const startSpin = () => {
    if (isSpinning || items.length < 2) return;

    if (onSpinStart) onSpinStart();

    const startAngle = rotationRef.current;
    const extraRotations = (Math.floor(Math.random() * 5) + 7) * 2 * Math.PI;
    const randomOffset = Math.random() * 2 * Math.PI;
    const totalSpin = extraRotations + randomOffset;
    const duration = spinSpeed;
    const startTime = performance.now();

    const easeOutQuint = (t) => 1 - Math.pow(1 - t, 5);

    const animate = (currentTime) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = easeOutQuint(progress);

      const currentRotation = startAngle + totalSpin * easedProgress;
      rotationRef.current = currentRotation;

      drawWheel(currentRotation);

      const currentSpeed = 1 - progress;
      checkPegTick(currentRotation, currentSpeed * 2);

      if (progress < 1) {
        animFrameRef.current = requestAnimationFrame(animate);
      } else {
        const finalNormalizedAngle =
          ((3 * Math.PI) / 2 - (currentRotation % (2 * Math.PI)) + 2 * Math.PI) %
          (2 * Math.PI);
        const winningIdx = Math.floor(finalNormalizedAngle / sliceAngle) % items.length;
        const winner = items[winningIdx] || items[0];
        if (onSpinEnd) onSpinEnd(winner);
      }
    };

    animFrameRef.current = requestAnimationFrame(animate);
  };

  useEffect(() => {
    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      id="wheel-stage-container"
      className="flex flex-col items-center justify-center relative w-full select-none"
    >
      <div className="relative flex flex-col items-center">
        {/* Geometric Balance Top Pointer */}
        <div
          id="wheel-pointer-indicator"
          style={{
            transform: `translateX(-50%) rotate(${pointerDeflect}deg)`,
            transformOrigin: 'top center',
            transition: 'transform 0.05s ease-out',
          }}
          className="absolute -top-6 left-1/2 z-20"
        >
          <div className="w-0 h-0 border-l-[20px] border-l-transparent border-r-[20px] border-r-transparent border-t-[36px] border-t-amber-400 drop-shadow-[0_10px_10px_rgba(251,191,36,0.3)]" />
        </div>

        {/* Wheel Frame with Thick Geometric Border */}
        <div className="rounded-full border-[12px] border-slate-800 shadow-[0_0_80px_rgba(0,0,0,0.6)] relative overflow-hidden bg-slate-800">
          <canvas
            ref={canvasRef}
            style={{
              width: `${canvasSize}px`,
              height: `${canvasSize}px`,
            }}
            className="cursor-pointer transition-transform duration-300 active:scale-[0.99] block"
            onClick={!isSpinning && items.length >= 2 ? startSpin : undefined}
            title={isSpinning ? 'Wheel is spinning' : 'Click to spin!'}
          />

          {/* Quick-Click Center button */}
          <button
            id="center-wheel-spin-btn"
            type="button"
            onClick={startSpin}
            disabled={isSpinning || items.length < 2}
            aria-label="Spin the wheel"
            className="absolute inset-0 m-auto w-16 h-16 rounded-full cursor-pointer disabled:cursor-not-allowed"
          />
        </div>

        {/* Geometric Balance Action Button */}
        <button
          id="main-spin-button"
          type="button"
          onClick={startSpin}
          disabled={isSpinning || items.length < 2}
          className={`mt-10 group relative px-10 sm:px-12 py-4 sm:py-5 font-black text-lg sm:text-xl uppercase tracking-widest rounded-full shadow-[0_10px_30px_rgba(251,191,36,0.3)] active:scale-95 transform transition-all ${
            isSpinning
              ? 'bg-amber-500/50 text-slate-900 cursor-not-allowed animate-pulse'
              : items.length < 2
              ? 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed shadow-none'
              : 'bg-amber-400 text-slate-950 hover:bg-amber-300 hover:shadow-[0_10px_35px_rgba(251,191,36,0.45)]'
          }`}
        >
          {isSpinning ? (
            <span className="flex items-center justify-center gap-2">
              <Sparkles className="w-5 h-5 animate-spin" />
              Spinning...
            </span>
          ) : (
            <span className="flex items-center justify-center gap-2">
              <Play className="w-5 h-5 fill-slate-950" />
              Spin the wheel
            </span>
          )}
        </button>

        {items.length < 2 && (
          <p className="text-xs text-amber-400/80 mt-3 text-center uppercase tracking-wider font-semibold">
            Add at least 2 choices to spin
          </p>
        )}
      </div>
    </div>
  );
}
