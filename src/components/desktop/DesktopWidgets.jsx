import React, { useState, useEffect } from 'react';
import { useWindowStore } from '../../store/windowStore';

const DesktopWidgets = () => {
  const [now, setNow] = useState(new Date());
  const openWindow = useWindowStore((s) => s.openWindow);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000 * 30);
    return () => clearInterval(t);
  }, []);

  const month = now.toLocaleDateString([], { month: 'short' }).toUpperCase();
  const day = now.getDate();
  const weekday = now.toLocaleDateString([], { weekday: 'long' });
  const timeStr = now.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

  return (
    <div className="absolute top-12 left-5 z-10 hidden sm:flex flex-col gap-3.5 pointer-events-auto select-none">
      {/* Calendar + Clock pair */}
      <div className="flex gap-3.5">
        <button
          type="button"
          onClick={() => openWindow('about-mac', 'About This Mac')}
          className="w-[152px] h-[152px] glass-widget rounded-[22px] p-4 flex flex-col justify-between text-left text-white hover:scale-[1.02] transition-transform cursor-pointer"
        >
          <div>
            <div className="text-[11px] font-semibold tracking-wide text-[#ff5f57]">{month}</div>
            <div className="text-[52px] font-bold leading-none tabular-nums mt-0.5">{day}</div>
          </div>
          <div className="text-[12px] text-white/75 truncate">{weekday}</div>
        </button>

        <button
          type="button"
          onClick={() => openWindow('notes', 'Notes')}
          className="w-[152px] h-[152px] glass-widget rounded-[22px] p-4 flex flex-col justify-between text-left text-white hover:scale-[1.02] transition-transform cursor-pointer"
        >
          <div className="text-[11px] font-semibold text-white/65">MacBook Pro</div>
          <div>
            <div className="text-[28px] font-bold tracking-tight tabular-nums leading-tight">
              {timeStr}
            </div>
            <div className="text-[11px] text-white/70 mt-1">Apple M4 Max · 64 GB</div>
          </div>
        </button>
      </div>

      {/* Quick Portfolio Summary Widget */}
      <button
        type="button"
        onClick={() => openWindow('projects', 'Projects')}
        className="w-[318px] glass-widget rounded-[22px] p-4 text-left text-white hover:scale-[1.015] transition-transform cursor-pointer"
      >
        <div className="text-[11px] font-semibold text-white/65 mb-1">Featured Workspace</div>
        <div className="text-[15px] font-semibold leading-snug">Privotech Portfolio OS</div>
        <div className="text-[12px] text-white/70 mt-1 flex items-center gap-1.5">
          <span>macOS Sequoia</span>
          <span aria-hidden="true">·</span>
          <span>⌘K to search</span>
        </div>
      </button>
    </div>
  );
};

export default DesktopWidgets;
