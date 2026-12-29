import React, { useState, useEffect, useMemo, useRef } from 'react';
import { FaSearch, FaCalculator, FaArrowRight } from 'react-icons/fa';
import { apps } from '../../data/apps';
import { useWindowStore } from '../../store/windowStore';
import { useOSStore } from '../../store/osStore';

function safeEvaluateMath(expr) {
  const cleaned = expr.trim();
  if (!cleaned || !/^[0-9+\-*/().\s%^]+$/.test(cleaned)) return null;
  if (!/[+\-*/^%]/.test(cleaned)) return null;
  try {
    const jsExpr = cleaned.replace(/\^/g, '**');
    const result = Function(`"use strict"; return (${jsExpr});`)();
    if (typeof result === 'number' && Number.isFinite(result)) {
      return Number.isInteger(result) ? String(result) : String(Number(result.toFixed(6)));
    }
    return null;
  } catch {
    return null;
  }
}

const Spotlight = () => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);

  const openWindow = useWindowStore((s) => s.openWindow);
  const { setSpotlightOpen, setLaunchpadOpen, setLocked } = useOSStore();

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const mathResult = useMemo(() => safeEvaluateMath(query), [query]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = [];

    if (mathResult !== null) {
      list.push({
        id: 'calc-result',
        type: 'math',
        title: `${query.trim()} = ${mathResult}`,
        subtitle: 'Calculator · Press Enter to open Calculator',
        action: () => openWindow('calculator', 'Calculator'),
      });
    }

    const appMatches = apps.filter((app) => {
      if (!q) return ['finder', 'safari', 'terminal', 'notes', 'settings', 'projects'].includes(app.id);
      return (
        app.title.toLowerCase().includes(q) ||
        app.category?.toLowerCase().includes(q) ||
        app.keywords?.some((k) => k.includes(q))
      );
    });

    appMatches.forEach((app) => {
      list.push({
        id: app.id,
        type: 'app',
        title: app.title,
        subtitle: app.category || 'Application',
        icon: app.icon,
        action: () => {
          if (app.isOverlay) {
            setLaunchpadOpen(true);
          } else {
            openWindow(app.id, app.title);
          }
        },
      });
    });

    if (!q || 'about this mac'.includes(q) || 'macbook'.includes(q) || 'specs'.includes(q)) {
      list.push({
        id: 'about-mac',
        type: 'action',
        title: 'About This Mac',
        subtitle: 'MacBook Pro · Apple M4 Max · macOS Sequoia',
        action: () => openWindow('about-mac', 'About This Mac'),
      });
    }

    if (q && 'lock screen'.includes(q)) {
      list.push({
        id: 'lock',
        type: 'action',
        title: 'Lock Screen',
        subtitle: 'System Action',
        action: () => setLocked(true),
      });
    }

    return list.slice(0, 8);
  }, [query, mathResult, openWindow, setLaunchpadOpen, setLocked]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const executeItem = (item) => {
    if (!item) return;
    setSpotlightOpen(false);
    item.action();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setSpotlightOpen(false);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % Math.max(1, results.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + Math.max(1, results.length)) % Math.max(1, results.length));
    } else if (e.key === 'Enter' && results[selectedIndex]) {
      e.preventDefault();
      executeItem(results[selectedIndex]);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[90] flex items-start justify-center pt-[16vh] px-4 bg-black/25 backdrop-blur-[2px]"
      onClick={() => setSpotlightOpen(false)}
    >
      <div
        className="w-full max-w-[600px] glass-popover rounded-2xl overflow-hidden text-[var(--macos-text)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-black/10 dark:border-white/10">
          <FaSearch className="text-lg opacity-55 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Spotlight Search — apps, specs, or math (e.g. 24 * 60)"
            className="flex-1 bg-transparent border-none outline-none text-[18px] font-medium placeholder:opacity-40"
          />
          <button
            type="button"
            onClick={() => setSpotlightOpen(false)}
            className="text-[11px] opacity-50 hover:opacity-80 px-1.5 py-0.5 rounded bg-black/10 dark:bg-white/10 font-mono"
          >
            esc
          </button>
        </div>

        <div className="max-h-[340px] overflow-y-auto p-2 scrollbar-macos">
          {results.length === 0 ? (
            <div className="py-10 text-center text-sm opacity-50">
              No results found for “{query}”
            </div>
          ) : (
            results.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={() => executeItem(item)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-colors ${
                    isSelected
                      ? 'bg-[var(--macos-accent)] text-white'
                      : 'hover:bg-black/5 dark:hover:bg-white/8'
                  }`}
                >
                  <div className="w-8 h-8 shrink-0 flex items-center justify-center">
                    {item.icon ? (
                      item.icon
                    ) : (
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                          isSelected ? 'bg-white/20' : 'bg-black/10 dark:bg-white/10'
                        }`}
                      >
                        <FaCalculator className="text-sm" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className={`text-sm font-medium truncate ${item.type === 'math' ? 'font-mono tabular-nums text-base' : ''}`}>
                      {item.title}
                    </div>
                    <div className={`text-[11px] truncate ${isSelected ? 'text-white/80' : 'opacity-55'}`}>
                      {item.subtitle}
                    </div>
                  </div>
                  {isSelected && <FaArrowRight className="text-xs opacity-80 shrink-0" />}
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

export default Spotlight;
