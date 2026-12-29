import React, { useState, useMemo } from 'react';
import { FaSearch } from 'react-icons/fa';
import { apps } from '../../data/apps';
import { useWindowStore } from '../../store/windowStore';
import { useOSStore } from '../../store/osStore';

const Launchpad = () => {
  const [query, setQuery] = useState('');
  const openWindow = useWindowStore((s) => s.openWindow);
  const setLaunchpadOpen = useOSStore((s) => s.setLaunchpadOpen);

  const launchableApps = useMemo(() => {
    const q = query.trim().toLowerCase();
    return apps
      .filter((a) => !a.isOverlay)
      .filter(
        (a) =>
          !q ||
          a.title.toLowerCase().includes(q) ||
          a.category?.toLowerCase().includes(q),
      );
  }, [query]);

  return (
    <div
      className="fixed inset-0 z-[88] flex flex-col items-center pt-16 pb-28 px-8 bg-black/48 backdrop-blur-3xl select-none"
      onClick={() => setLaunchpadOpen(false)}
    >
      <div
        className="w-full max-w-xs flex items-center gap-2.5 bg-white/12 border border-white/20 rounded-xl px-3.5 py-2 mb-12 text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <FaSearch className="text-xs opacity-65 shrink-0" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search Applications"
          autoFocus
          className="flex-1 bg-transparent outline-none text-sm placeholder:text-white/55"
        />
      </div>

      <div
        className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-x-10 gap-y-9 max-w-5xl w-full justify-items-center overflow-y-auto scrollbar-macos pb-6"
        onClick={(e) => e.stopPropagation()}
      >
        {launchableApps.map((app) => (
          <button
            key={app.id}
            type="button"
            onClick={() => {
              setLaunchpadOpen(false);
              openWindow(app.id, app.title);
            }}
            className="flex flex-col items-center gap-2.5 group focus:outline-none w-24"
          >
            <div className="w-[72px] h-[72px] group-hover:scale-105 group-active:scale-95 transition-transform duration-150">
              {app.icon}
            </div>
            <span className="text-[13px] font-medium text-white/90 text-center leading-tight drop-shadow truncate w-full">
              {app.title}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default Launchpad;
