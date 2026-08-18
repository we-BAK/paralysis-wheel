import React, { useState } from 'react';
import { COLOR_PALETTES, PRESETS } from '../utils/presets';
import { playClickFeedback } from '../utils/audio';
import {
  Shuffle,
  ArrowDownAZ,
  Trash2,
  Copy,
  Check,
  Flame,
} from 'lucide-react';

export function InputAcceptorPanel({
  items = [],
  setItems,
  activePalette,
  setActivePalette,
  onApplyPreset,
}) {
  const [tab, setTab] = useState('single');
  const [singleInput, setSingleInput] = useState('');
  const [bulkInput, setBulkInput] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editingText, setEditingText] = useState('');
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const handleAddSingle = (e) => {
    e.preventDefault();
    if (!singleInput.trim()) return;

    playClickFeedback();
    const colors = activePalette?.colors || COLOR_PALETTES[0].colors;
    const nextColor = colors[items.length % colors.length] || '#f59e0b';

    const newItem = {
      id: 'item_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
      label: singleInput.trim(),
      color: nextColor,
    };

    setItems((prev) => [...prev, newItem]);
    setSingleInput('');
  };

  const handleAddBulk = () => {
    const lines = bulkInput
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.length > 0);

    if (lines.length === 0) return;

    playClickFeedback();
    const colors = activePalette?.colors || COLOR_PALETTES[0].colors;
    const newItems = lines.map((label, idx) => ({
      id: 'item_' + Date.now() + '_' + idx + '_' + Math.random().toString(36).substring(2, 6),
      label,
      color: colors[(items.length + idx) % colors.length],
    }));

    setItems((prev) => [...prev, ...newItems]);
    setBulkInput('');
    setTab('single');
  };

  const handleShuffle = () => {
    playClickFeedback();
    setItems((prev) => [...prev].sort(() => Math.random() - 0.5));
  };

  const handleSort = () => {
    playClickFeedback();
    setItems((prev) =>
      [...prev].sort((a, b) => a.label.localeCompare(b.label, undefined, { sensitivity: 'base' }))
    );
  };

  const handleDuplicate = (item, index) => {
    playClickFeedback();
    const colors = activePalette?.colors || COLOR_PALETTES[0].colors;
    const nextColor = colors[(index + 1) % colors.length];
    const dup = {
      id: 'item_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
      label: `${item.label} (Copy)`,
      color: nextColor,
    };
    const next = [...items];
    next.splice(index + 1, 0, dup);
    setItems(next);
  };

  const handleDelete = (id) => {
    if (items.length <= 1) return;
    playClickFeedback();
    setItems((prev) => prev.filter((it) => it.id !== id));
  };

  const handleColorChange = (id, color) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, color } : item))
    );
  };

  const startEdit = (item) => {
    setEditingId(item.id);
    setEditingText(item.label);
  };

  const saveEdit = () => {
    if (!editingId) return;
    if (editingText.trim()) {
      setItems((prev) =>
        prev.map((item) =>
          item.id === editingId ? { ...item, label: editingText.trim() } : item
        )
      );
    }
    setEditingId(null);
  };

  const applyPaletteToItems = (palette) => {
    setActivePalette(palette);
    playClickFeedback();
    setItems((prev) =>
      prev.map((item, idx) => ({
        ...item,
        color: palette.colors[idx % palette.colors.length],
      }))
    );
  };

  const handleClearAll = () => {
    playClickFeedback();
    setItems([]);
    setShowClearConfirm(false);
  };

  return (
    <div
      id="user-acceptor-panel"
      className="w-full bg-slate-900 border border-slate-800 flex flex-col shadow-[-20px_0_40px_rgba(0,0,0,0.3)] rounded-3xl overflow-hidden"
    >
      {/* Configuration Header & Tab Selector */}
      <div className="p-6 sm:p-8 border-b border-slate-800 bg-slate-900/50 backdrop-blur">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-slate-500">
            Configuration
          </h2>
          <div className="text-[10px] font-black uppercase tracking-widest text-amber-400/90 bg-slate-950 px-2 py-1 rounded-md border border-slate-800">
            {items.length} SLICES
          </div>
        </div>

        <div className="flex bg-slate-950 p-1 rounded-xl gap-1">
          <button
            id="tab-single-add"
            type="button"
            onClick={() => {
              setTab('single');
              playClickFeedback();
            }}
            className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${
              tab === 'single'
                ? 'bg-slate-800 text-amber-400 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Single
          </button>
          <button
            id="tab-bulk-add"
            type="button"
            onClick={() => {
              setTab('bulk');
              playClickFeedback();
            }}
            className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${
              tab === 'bulk'
                ? 'bg-slate-800 text-amber-400 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Bulk
          </button>
          <button
            id="tab-presets"
            type="button"
            onClick={() => {
              setTab('presets');
              playClickFeedback();
            }}
            className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${
              tab === 'presets'
                ? 'bg-slate-800 text-amber-400 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Presets
          </button>
          <button
            id="tab-palettes"
            type="button"
            onClick={() => {
              setTab('palettes');
              playClickFeedback();
            }}
            className={`flex-1 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${
              tab === 'palettes'
                ? 'bg-slate-800 text-amber-400 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Colors
          </button>
        </div>
      </div>

      {/* Input Action Container */}
      <div className="p-6 sm:p-8 pb-4">
        {tab === 'single' && (
          <form onSubmit={handleAddSingle} className="relative group">
            <input
              id="input-single-option"
              type="text"
              value={singleInput}
              onChange={(e) => setSingleInput(e.target.value)}
              placeholder="Add custom option..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-5 py-3.5 pr-20 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:border-amber-400 transition-all placeholder-slate-600 text-slate-100"
            />
            <button
              id="btn-add-single-option"
              type="submit"
              disabled={!singleInput.trim()}
              className="absolute right-2 top-2 bottom-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 disabled:hover:bg-indigo-600 text-white px-4 rounded-lg font-bold text-xs uppercase tracking-wider transition-colors"
            >
              Add
            </button>
          </form>
        )}

        {tab === 'bulk' && (
          <div className="space-y-3">
            <textarea
              id="textarea-bulk-input"
              value={bulkInput}
              onChange={(e) => setBulkInput(e.target.value)}
              placeholder="Paste multiple options (one per line)..."
              rows={3}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-amber-400/50 focus:border-amber-400 transition-all placeholder-slate-600 text-slate-100"
            />
            <button
              id="btn-append-bulk-options"
              type="button"
              onClick={handleAddBulk}
              disabled={!bulkInput.trim()}
              className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-40 text-white font-bold py-3 rounded-xl text-xs uppercase tracking-wider transition-colors"
            >
              Append Choices
            </button>
          </div>
        )}

        {tab === 'presets' && (
          <div className="grid grid-cols-2 gap-2.5 max-h-48 overflow-y-auto pr-1 custom-scrollbar">
            {PRESETS.map((preset) => (
              <button
                key={preset.name}
                type="button"
                onClick={() => {
                  if (onApplyPreset) onApplyPreset(preset);
                  playClickFeedback();
                }}
                className="flex flex-col text-left p-3 bg-slate-950 border border-slate-800 hover:border-amber-400/60 rounded-xl transition-all group"
              >
                <span className="text-xs font-bold text-slate-200 group-hover:text-amber-400 transition-colors">
                  {preset.name}
                </span>
                <span className="text-[10px] text-slate-500 mt-1 uppercase tracking-wider">
                  {preset.category} • {preset.items.length} items
                </span>
              </button>
            ))}
          </div>
        )}

        {tab === 'palettes' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1 custom-scrollbar">
            {COLOR_PALETTES.map((palette) => {
              const isSelected = activePalette?.id === palette.id;
              return (
                <button
                  key={palette.id}
                  type="button"
                  onClick={() => applyPaletteToItems(palette)}
                  className={`p-3 rounded-xl border flex flex-col gap-2 transition-all ${
                    isSelected
                      ? 'bg-slate-950 border-amber-400'
                      : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-200">
                      {palette.name}
                    </span>
                    {isSelected && <Check className="w-3.5 h-3.5 text-amber-400" />}
                  </div>
                  <div className="flex h-2.5 w-full rounded-full overflow-hidden">
                    {palette.colors.map((c, i) => (
                      <div
                        key={i}
                        style={{ backgroundColor: c }}
                        className="flex-1 h-full"
                      />
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Slices List Header */}
      <div className="px-6 sm:px-8 pb-2 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">
            Active Slices ({items.length})
          </span>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleShuffle}
              title="Shuffle"
              className="p-1 text-slate-500 hover:text-amber-400 transition-colors"
            >
              <Shuffle className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleSort}
              title="Sort A-Z"
              className="p-1 text-slate-500 hover:text-amber-400 transition-colors"
            >
              <ArrowDownAZ className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {showClearConfirm ? (
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold text-red-400">Clear?</span>
            <button
              type="button"
              onClick={handleClearAll}
              className="text-[10px] font-black uppercase tracking-widest text-red-400 hover:text-white"
            >
              Yes
            </button>
            <button
              type="button"
              onClick={() => setShowClearConfirm(false)}
              className="text-[10px] text-slate-500 hover:text-slate-300"
            >
              No
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setShowClearConfirm(true)}
            className="text-[10px] font-black uppercase tracking-widest text-red-400 hover:text-red-300 transition-colors"
          >
            Clear All
          </button>
        )}
      </div>

      {/* Slices List with Geometric styling */}
      <div className="flex-1 overflow-y-auto px-6 sm:px-8 space-y-2.5 custom-scrollbar max-h-[320px] min-h-[160px] pb-4">
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-10 text-center border border-dashed border-slate-800 rounded-2xl">
            <Flame className="w-6 h-6 text-slate-600 mb-2" />
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
              No slices on the wheel
            </p>
          </div>
        ) : (
          items.map((item, idx) => (
            <div
              key={item.id}
              className="flex items-center justify-between bg-slate-800/40 p-3.5 rounded-xl border border-slate-800 group hover:border-slate-700 transition-colors"
            >
              <div className="flex items-center gap-3.5 flex-1 min-w-0 mr-2">
                <label className="cursor-pointer shrink-0">
                  <div
                    style={{ backgroundColor: item.color }}
                    className="w-4 h-4 rounded-full ring-4 ring-white/10 transition-transform hover:scale-110"
                  />
                  <input
                    type="color"
                    value={item.color}
                    onChange={(e) => handleColorChange(item.id, e.target.value)}
                    className="sr-only"
                  />
                </label>

                {editingId === item.id ? (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      saveEdit();
                    }}
                    className="flex-1"
                  >
                    <input
                      type="text"
                      value={editingText}
                      onChange={(e) => setEditingText(e.target.value)}
                      onBlur={saveEdit}
                      autoFocus
                      className="w-full bg-slate-950 border border-amber-400 rounded-lg px-2.5 py-1 text-xs text-slate-100 focus:outline-none font-bold"
                    />
                  </form>
                ) : (
                  <button
                    type="button"
                    onClick={() => startEdit(item)}
                    className="text-left text-sm font-bold text-slate-200 truncate flex-1 hover:text-amber-400 transition-colors"
                    title="Click to rename"
                  >
                    {item.label}
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-all">
                <button
                  type="button"
                  onClick={() => handleDuplicate(item, idx)}
                  title="Duplicate"
                  className="text-slate-500 hover:text-amber-400 p-1 transition-colors"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
                {items.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    title="Remove"
                    className="text-slate-500 hover:text-red-400 p-1 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Fairness Engine Status Bar */}
      <div className="p-6 sm:p-8 bg-slate-950/40 border-t border-slate-800 mt-auto">
        <div className="flex justify-between text-[10px] font-bold text-slate-500 uppercase mb-2">
          <span>Fairness Engine</span>
          <span>V2.4 Stable</span>
        </div>
        <div className="h-1 w-full bg-slate-800 rounded-full overflow-hidden">
          <div className="h-full w-2/3 bg-indigo-600 shadow-[0_0_10px_rgba(79,70,229,0.5)]" />
        </div>
      </div>
    </div>
  );
}
