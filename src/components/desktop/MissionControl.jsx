import React from 'react';
import { FaTimes } from 'react-icons/fa';
import { useWindowStore } from '../../store/windowStore';
import { useOSStore } from '../../store/osStore';
import { getAppById } from '../../data/apps';

const MissionControl = () => {
  const { windows, focusWindow, closeWindow } = useWindowStore();
  const setMissionControlOpen = useOSStore((s) => s.setMissionControlOpen);

  return (
    <div
      className="fixed inset-0 z-[89] bg-black/42 backdrop-blur-2xl flex flex-col pt-12 pb-28 px-8 select-none"
      onClick={() => setMissionControlOpen(false)}
    >
      {/* Top Desktop Space Strip */}
      <div className="flex items-center justify-center gap-4 mb-10">
        <button
          type="button"
          onClick={() => setMissionControlOpen(false)}
          className="px-5 py-2 rounded-xl bg-white/15 border border-white/25 text-white text-xs font-medium shadow-lg"
        >
          Desktop 1
        </button>
      </div>

      {windows.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-white/60 text-sm">
          No open windows. Click anywhere to return to Desktop.
        </div>
      ) : (
        <div
          className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl w-full mx-auto content-center overflow-y-auto scrollbar-macos p-2"
          onClick={(e) => e.stopPropagation()}
        >
          {windows.map((win) => {
            const app = getAppById(win.id);
            return (
              <div
                key={win.id}
                className="group relative rounded-2xl bg-white/10 border border-white/20 p-4 flex flex-col gap-3 hover:bg-white/18 hover:scale-[1.02] transition-all cursor-pointer shadow-2xl"
                onClick={() => {
                  focusWindow(win.id);
                  setMissionControlOpen(false);
                }}
              >
                <button
                  type="button"
                  aria-label={`Close ${win.title}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    closeWindow(win.id);
                  }}
                  className="absolute -top-2 -left-2 w-6 h-6 rounded-full bg-neutral-800 border border-white/25 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-[#ff5f57]"
                >
                  <FaTimes className="text-[10px]" />
                </button>

                <div className="h-32 rounded-xl bg-[#1c1c1e]/75 border border-white/10 flex flex-col items-center justify-center gap-2">
                  <div className="w-12 h-12">{app?.icon}</div>
                  <span className="text-xs text-white/55">
                    {win.isMinimized ? 'Minimized' : win.isMaximized ? 'Full Screen' : win.tiled ? `Tiled ${win.tiled}` : 'Open'}
                  </span>
                </div>

                <div className="text-center text-sm font-medium text-white truncate">
                  {win.title}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default MissionControl;
