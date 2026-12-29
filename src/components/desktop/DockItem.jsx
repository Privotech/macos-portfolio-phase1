import React, { useRef, useState } from 'react';
import { motion, useTransform, useSpring } from 'framer-motion';
import { useWindowStore } from '../../store/windowStore';
import { useSettingsStore } from '../../store/settingsStore';
import { useOSStore } from '../../store/osStore';

const DockItem = ({ app, mouseX, onContextMenu }) => {
  const ref = useRef(null);
  const [bouncing, setBouncing] = useState(false);

  const openWindow = useWindowStore((state) => state.openWindow);
  const isAppRunning = useWindowStore((state) => state.windows.some((w) => w.id === app.id));
  const activeWindowId = useWindowStore((state) => state.activeWindowId);
  const dockMagnification = useSettingsStore((state) => state.dockMagnification);
  const dockSize = useSettingsStore((state) => state.dockSize);
  const setLaunchpadOpen = useOSStore((state) => state.setLaunchpadOpen);
  const launchpadOpen = useOSStore((state) => state.launchpadOpen);
  const mailUnreadCount = useOSStore((state) => state.mailUnreadCount);

  const distance = useTransform(mouseX, (val) => {
    const bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return val - bounds.x - bounds.width / 2;
  });

  const widthSync = useTransform(
    distance,
    [-140, 0, 140],
    [dockSize, dockMagnification ? Math.round(dockSize * 1.48) : dockSize, dockSize],
  );
  const width = useSpring(widthSync, {
    mass: 0.12,
    stiffness: 200,
    damping: 16,
  });

  const handleClick = () => {
    if (app.isOverlay) {
      setLaunchpadOpen(!launchpadOpen);
      return;
    }
    if (!isAppRunning) {
      setBouncing(true);
      setTimeout(() => setBouncing(false), 680);
    }
    openWindow(app.id, app.title);
  };

  const handleContext = (e) => {
    e.preventDefault();
    e.stopPropagation();
    onContextMenu?.(e, app, isAppRunning);
  };

  const showBadge = app.id === 'mail' && mailUnreadCount > 0;

  return (
    <motion.button
      type="button"
      ref={ref}
      style={{ width }}
      onClick={handleClick}
      onContextMenu={handleContext}
      aria-label={app.title}
      className="relative flex flex-col items-center justify-end cursor-pointer group focus:outline-none shrink-0"
    >
      <div className="absolute -top-11 opacity-0 group-hover:opacity-100 transition-opacity duration-150 bg-[#1e1e22]/90 text-white text-[11px] font-medium px-2.5 py-1 rounded-md whitespace-nowrap pointer-events-none border border-white/15 shadow-lg backdrop-blur-xl">
        {app.title}
      </div>

      <motion.div
        className={`relative w-full aspect-square flex items-center justify-center ${
          bouncing ? 'animate-dock-bounce' : ''
        }`}
        whileTap={{ scale: 0.88 }}
      >
        {app.icon}
        {showBadge && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#ff3b30] text-white text-[10px] font-bold flex items-center justify-center shadow-md tabular-nums">
            {mailUnreadCount}
          </span>
        )}
      </motion.div>

      <div className="h-1.5 mt-0.5 flex items-center justify-center">
        {(isAppRunning || (app.id === 'finder' && !activeWindowId)) && (
          <div className="w-1 h-1 rounded-full bg-black/60 dark:bg-white/85" />
        )}
      </div>
    </motion.button>
  );
};

export default DockItem;
