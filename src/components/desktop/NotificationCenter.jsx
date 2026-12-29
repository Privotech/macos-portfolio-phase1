import React, { useMemo } from 'react';
import { FaTimes } from 'react-icons/fa';
import { useOSStore } from '../../store/osStore';
import { useWindowStore } from '../../store/windowStore';

const NotificationCenter = () => {
  const notificationHistory = useOSStore((s) => s.notificationHistory);
  const clearNotificationHistory = useOSStore((s) => s.clearNotificationHistory);
  const setNotificationCenterOpen = useOSStore((s) => s.setNotificationCenterOpen);
  const openWindow = useWindowStore((s) => s.openWindow);

  const now = new Date();
  const monthLabel = now.toLocaleDateString([], { month: 'long', year: 'numeric' });
  const todayDate = now.getDate();

  const miniDays = useMemo(() => {
    const first = new Date(now.getFullYear(), now.getMonth(), 1).getDay();
    const total = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const arr = [];
    for (let i = 0; i < first; i++) arr.push(null);
    for (let d = 1; d <= total; d++) arr.push(d);
    return arr;
  }, [now.getFullYear(), now.getMonth()]);

  return (
    <div
      className="fixed top-9 right-2.5 bottom-24 w-[316px] flex flex-col gap-3 z-[82] select-none pointer-events-none"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Mini Calendar Widget */}
      <button
        type="button"
        onClick={() => {
          openWindow('calendar', 'Calendar');
          setNotificationCenterOpen(false);
        }}
        className="pointer-events-auto glass-popover rounded-2xl p-4 text-left text-[var(--macos-text)] hover:scale-[1.01] transition-transform"
      >
        <div className="flex items-center justify-between mb-2.5">
          <span className="text-[13px] font-bold">{monthLabel}</span>
          <span className="text-[11px] opacity-55">Open Calendar</span>
        </div>
        <div className="grid grid-cols-7 gap-y-1 text-center text-[10px] font-semibold opacity-50 mb-1">
          {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
            <span key={i}>{d}</span>
          ))}
        </div>
        <div className="grid grid-cols-7 gap-y-1 text-center text-[11px] tabular-nums">
          {miniDays.map((d, i) => (
            <span
              key={i}
              className={`mx-auto w-6 h-6 flex items-center justify-center rounded-full ${
                d === todayDate ? 'bg-[#ff3b30] text-white font-semibold' : d ? 'opacity-85' : ''
              }`}
            >
              {d || ''}
            </span>
          ))}
        </div>
      </button>

      {/* Notifications List */}
      <div className="pointer-events-auto glass-popover rounded-2xl p-3.5 text-[var(--macos-text)] flex flex-col flex-1 min-h-0 overflow-hidden">
        <div className="flex items-center justify-between mb-2.5 px-1">
          <span className="text-[12px] font-semibold opacity-80">Notifications</span>
          {notificationHistory.length > 0 && (
            <button
              type="button"
              onClick={clearNotificationHistory}
              className="text-[11px] opacity-60 hover:opacity-100 flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/8 dark:bg-white/10 transition-opacity"
            >
              <FaTimes className="text-[9px]" /> Clear All
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto space-y-2 scrollbar-macos">
          {notificationHistory.length === 0 ? (
            <div className="h-full flex items-center justify-center text-xs opacity-45 py-8">
              No Older Notifications
            </div>
          ) : (
            notificationHistory.map((item) => (
              <div
                key={item.id}
                className="p-3 rounded-xl bg-black/5 dark:bg-white/8 border border-black/5 dark:border-white/10 flex items-start gap-2.5"
              >
                <img
                  src="/privotech.png"
                  alt="System"
                  className="w-7 h-7 rounded-lg object-cover shrink-0 mt-0.5"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex justify-between items-baseline gap-2">
                    <span className="text-[12px] font-semibold truncate">{item.title}</span>
                    <span className="text-[10px] opacity-50 shrink-0 tabular-nums">{item.time}</span>
                  </div>
                  <p className="text-[11px] opacity-75 leading-snug mt-0.5">{item.body}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default NotificationCenter;
