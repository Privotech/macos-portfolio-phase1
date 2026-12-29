import React, { useState, useMemo } from 'react';
import { motion, useMotionValue } from 'framer-motion';
import { FaTrash, FaTrashAlt } from 'react-icons/fa';
import DockItem from './DockItem';
import ContextMenu from './ContextMenu';
import { apps, getAppById } from '../../data/apps';
import { useWindowStore } from '../../store/windowStore';
import { useSettingsStore } from '../../store/settingsStore';
import { useOSStore } from '../../store/osStore';
import { useFSStore, TRASH_DIR } from '../../store/fsStore';

const Dock = () => {
  const mouseX = useMotionValue(Infinity);
  const [hoverEdge, setHoverEdge] = useState(false);
  const [dockMenu, setDockMenu] = useState(null);

  const windows = useWindowStore((s) => s.windows);
  const openWindow = useWindowStore((s) => s.openWindow);
  const minimizeWindow = useWindowStore((s) => s.minimizeWindow);
  const closeWindow = useWindowStore((s) => s.closeWindow);
  const autoHideDock = useSettingsStore((s) => s.autoHideDock);
  const setAutoHideDock = useSettingsStore((s) => s.setAutoHideDock);
  const dockMagnification = useSettingsStore((s) => s.dockMagnification);
  const setDockMagnification = useSettingsStore((s) => s.setDockMagnification);
  const pushNotification = useOSStore((s) => s.pushNotification);
  const setLaunchpadOpen = useOSStore((s) => s.setLaunchpadOpen);

  const tree = useFSStore((s) => s.tree);
  const listDir = useFSStore((s) => s.listDir);
  const emptyTrash = useFSStore((s) => s.emptyTrash);
  const setFinderTargetPath = useFSStore((s) => s.setFinderTargetPath);

  const primaryApps = apps.filter((app) => app.isDock && app.dockGroup === 'primary');
  const utilityApps = apps.filter((app) => app.isDock && app.dockGroup === 'utility');
  const minimizedWindows = windows.filter((w) => w.isMinimized);

  const trashCount = useMemo(() => {
    void tree;
    return (listDir(TRASH_DIR, '/') || []).length;
  }, [tree, listDir]);

  const isHidden = autoHideDock && !hoverEdge && !dockMenu;

  const handleOpenTrash = () => {
    setFinderTargetPath(TRASH_DIR);
    openWindow('finder', 'Finder');
  };

  const handleAppContextMenu = (e, app, isRunning) => {
    const items = [];
    if (app.isOverlay) {
      items.push({ label: 'Open Launchpad', onClick: () => setLaunchpadOpen(true) });
    } else {
      items.push({ label: isRunning ? 'Show Window' : 'Open', onClick: () => openWindow(app.id, app.title) });
      if (isRunning) {
        items.push({ label: 'Minimize', onClick: () => minimizeWindow(app.id) });
        items.push({ type: 'divider' });
        items.push({ label: 'Quit', danger: true, onClick: () => closeWindow(app.id) });
      }
    }
    items.push({ type: 'divider' });
    items.push({
      label: autoHideDock ? 'Turn Hiding Off' : 'Turn Hiding On',
      onClick: () => setAutoHideDock(!autoHideDock),
    });
    items.push({
      label: dockMagnification ? 'Turn Magnification Off' : 'Turn Magnification On',
      onClick: () => setDockMagnification(!dockMagnification),
    });
    setDockMenu({ x: e.clientX, y: e.clientY - 120, items });
  };

  const handleTrashContextMenu = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDockMenu({
      x: e.clientX,
      y: e.clientY - 85,
      items: [
        { label: 'Open Trash', onClick: handleOpenTrash },
        { type: 'divider' },
        {
          label: 'Empty Trash',
          danger: true,
          disabled: trashCount === 0,
          onClick: () => {
            emptyTrash();
            pushNotification('Trash Emptied', 'Removed all items from Trash.');
          },
        },
      ],
    });
  };

  return (
    <div
      className="fixed bottom-0 left-0 right-0 z-[70] flex flex-col items-center justify-end pointer-events-none"
      style={{ height: autoHideDock ? '18px' : 'auto' }}
      onMouseEnter={() => setHoverEdge(true)}
      onMouseLeave={() => setHoverEdge(false)}
    >
      {autoHideDock && (
        <div
          className="fixed bottom-0 inset-x-0 h-3 pointer-events-auto z-[69]"
          onMouseEnter={() => setHoverEdge(true)}
        />
      )}

      <div
        className={`mb-2.5 max-w-full overflow-x-auto scrollbar-none px-3 pointer-events-auto transition-transform duration-250 ease-out ${
          isHidden ? 'translate-y-[120%] opacity-0' : 'translate-y-0 opacity-100'
        }`}
      >
        <motion.div
          onMouseMove={(e) => mouseX.set(e.pageX)}
          onMouseLeave={() => mouseX.set(Infinity)}
          className="flex items-end px-2.5 pt-2 pb-1 gap-1.5 glass-dock rounded-[22px] mx-auto min-w-max"
        >
          {primaryApps.map((app) => (
            <DockItem key={app.id} app={app} mouseX={mouseX} onContextMenu={handleAppContextMenu} />
          ))}

          <div className="w-px h-10 bg-black/15 dark:bg-white/20 mx-1 mb-2 self-center shrink-0" />

          {utilityApps.map((app) => (
            <DockItem key={app.id} app={app} mouseX={mouseX} onContextMenu={handleAppContextMenu} />
          ))}

          {minimizedWindows.length > 0 && (
            <>
              <div className="w-px h-10 bg-black/15 dark:bg-white/20 mx-1 mb-2 self-center shrink-0" />
              {minimizedWindows.map((win) => {
                const meta = getAppById(win.id);
                return (
                  <button
                    key={win.id}
                    type="button"
                    onClick={() => openWindow(win.id, win.title)}
                    aria-label={`Restore ${win.title}`}
                    className="relative w-[44px] flex flex-col items-center justify-end group cursor-pointer shrink-0 focus:outline-none mb-1.5"
                  >
                    <div className="absolute -top-10 opacity-0 group-hover:opacity-100 transition-opacity bg-[#1e1e22]/90 text-white text-[11px] font-medium px-2 py-0.5 rounded-md whitespace-nowrap pointer-events-none border border-white/15">
                      Restore {win.title}
                    </div>
                    <div className="w-full h-10 rounded-lg bg-white/15 border border-white/25 flex items-center justify-center p-1.5 hover:scale-105 transition-transform shadow-md">
                      {meta?.icon}
                    </div>
                  </button>
                );
              })}
            </>
          )}

          <div className="w-px h-10 bg-black/15 dark:bg-white/20 mx-1 mb-2 self-center shrink-0" />

          <button
            type="button"
            onClick={handleOpenTrash}
            onContextMenu={handleTrashContextMenu}
            aria-label={trashCount > 0 ? `Trash (${trashCount} items)` : 'Trash (empty)'}
            className="relative w-[46px] flex flex-col items-center justify-end group cursor-pointer shrink-0 focus:outline-none"
          >
            <div className="absolute -top-11 opacity-0 group-hover:opacity-100 transition-opacity duration-150 bg-[#1e1e22]/90 text-white text-[11px] font-medium px-2.5 py-1 rounded-md whitespace-nowrap pointer-events-none border border-white/15 shadow-lg">
              {trashCount > 0 ? `Trash (${trashCount})` : 'Trash'}
            </div>
            <div
              className={`relative w-full aspect-square rounded-[22.5%] border flex items-center justify-center shadow-[0_6px_16px_rgba(0,0,0,0.3)] hover:scale-105 transition-transform ${
                trashCount > 0
                  ? 'bg-gradient-to-b from-[#d8e0eb]/80 to-[#8a96a6]/75 border-white/60'
                  : 'bg-gradient-to-b from-white/35 to-white/12 border-white/30'
              }`}
            >
              {trashCount > 0 ? (
                <FaTrash className="text-[#1c1c1e]/85 text-lg" />
              ) : (
                <FaTrashAlt className="text-white/85 text-lg" />
              )}
              {trashCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#ff453a] text-white text-[9px] font-bold flex items-center justify-center tabular-nums shadow">
                  {trashCount}
                </span>
              )}
            </div>
            <div className="h-1.5 mt-0.5" />
          </button>
        </motion.div>
      </div>

      {dockMenu && (
        <ContextMenu
          x={dockMenu.x}
          y={dockMenu.y}
          items={dockMenu.items}
          onClose={() => setDockMenu(null)}
        />
      )}
    </div>
  );
};

export default Dock;
