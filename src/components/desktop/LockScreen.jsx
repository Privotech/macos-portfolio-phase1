import React, { useState, useEffect } from 'react';
import { FaArrowRight } from 'react-icons/fa';
import { getWallpaperById } from '../../data/wallpapers';
import { useSettingsStore } from '../../store/settingsStore';
import { useOSStore } from '../../store/osStore';

const LockScreen = () => {
  const [time, setTime] = useState(new Date());
  const [password, setPassword] = useState('');
  const wallpaperId = useSettingsStore((s) => s.wallpaper);
  const setLocked = useOSStore((s) => s.setLocked);

  const wp = getWallpaperById(wallpaperId);

  useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const handleUnlock = (e) => {
    e?.preventDefault();
    setLocked(false);
  };

  return (
    <div
      className="fixed inset-0 z-[200] flex flex-col items-center justify-between py-16 px-6 text-white select-none"
      style={{ background: wp.fallback }}
    >
      {wp.src && (
        <img
          src={wp.src}
          alt={wp.name}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover scale-105"
        />
      )}
      <div className="absolute inset-0 bg-black/28 backdrop-blur-md" />

      {/* Top Date & Large Clock */}
      <div className="relative z-10 text-center mt-8">
        <div className="text-lg sm:text-xl font-semibold text-white/90 drop-shadow">
          {time.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })}
        </div>
        <div className="text-[76px] sm:text-[96px] font-bold tracking-tight leading-none tabular-nums drop-shadow-[0_4px_24px_rgba(0,0,0,0.45)]">
          {time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })}
        </div>
      </div>

      {/* Bottom User Avatar & Password Input */}
      <form onSubmit={handleUnlock} className="relative z-10 flex flex-col items-center gap-4 mb-4">
        <img
          src="/privotech.png"
          alt="Privotech"
          className="w-20 h-20 rounded-full object-cover border-2 border-white/30 shadow-2xl"
        />
        <div className="text-lg font-semibold tracking-tight drop-shadow">Privotech</div>
        <div className="flex items-center gap-2 bg-white/20 backdrop-blur-xl border border-white/30 rounded-full pl-4 pr-1.5 py-1.5 shadow-xl w-60">
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter Password"
            autoFocus
            className="flex-1 bg-transparent outline-none text-sm text-white placeholder:text-white/65 min-w-0"
          />
          <button
            type="submit"
            aria-label="Unlock"
            className="w-7 h-7 rounded-full bg-white/25 hover:bg-white/40 flex items-center justify-center transition-colors shrink-0"
          >
            <FaArrowRight className="text-xs" />
          </button>
        </div>
        <div className="text-[11px] text-white/65">Press Enter or click arrow to unlock</div>
      </form>
    </div>
  );
};

export default LockScreen;
