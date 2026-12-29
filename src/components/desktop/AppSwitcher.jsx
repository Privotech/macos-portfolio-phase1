import React from 'react';
import { useWindowStore } from '../../store/windowStore';
import { useOSStore } from '../../store/osStore';
import { getAppById } from '../../data/apps';

const AppSwitcher = () => {
  const { windows, focusWindow } = useWindowStore();
  const { appSwitcherIndex, setAppSwitcher } = useOSStore();

  if (windows.length === 0) return null;

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center px-4 select-none"
      onClick={() => setAppSwitcher(false, 0)}
    >
      <div
        className="glass-popover rounded-3xl px-5 py-4 flex items-center gap-3 max-w-full overflow-x-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {windows.map((win, idx) => {
          const app = getAppById(win.id);
          const selected = idx === appSwitcherIndex;
          return (
            <button
              key={win.id}
              type="button"
              onClick={() => {
                focusWindow(win.id);
                setAppSwitcher(false, 0);
              }}
              className={`w-24 p-3 rounded-2xl flex flex-col items-center gap-2 transition-colors ${
                selected
                  ? 'bg-black/15 dark:bg-white/20 ring-1 ring-white/30'
                  : 'hover:bg-black/8 dark:hover:bg-white/10'
              }`}
            >
              <div className="w-14 h-14">{app?.icon}</div>
              <span className="text-[11px] font-medium text-[var(--macos-text)] truncate w-full text-center">
                {win.title}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default AppSwitcher;
