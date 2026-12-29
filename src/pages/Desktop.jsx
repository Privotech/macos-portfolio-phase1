import React, { useEffect, useMemo, useState } from 'react';
import MenuBar from '../components/desktop/MenuBar';
import Dock from '../components/desktop/Dock';
import DesktopIcon from '../components/desktop/DesktopIcon';
import DesktopWidgets from '../components/desktop/DesktopWidgets';
import Spotlight from '../components/desktop/Spotlight';
import Launchpad from '../components/desktop/Launchpad';
import MissionControl from '../components/desktop/MissionControl';
import AppSwitcher from '../components/desktop/AppSwitcher';
import LockScreen from '../components/desktop/LockScreen';
import ContextMenu from '../components/desktop/ContextMenu';
import WindowContainer from '../components/window/WindowContainer';
import MacFolderIcon from '../components/icons/MacFolderIcon';
import FileTypeIcon from '../components/icons/FileTypeIcon';
import { apps } from '../data/apps';
import { getWallpaperById } from '../data/wallpapers';
import {
  FILE_TEMPLATES,
  createFileFromTemplate,
  createFolderUnique,
} from '../data/fileTemplates';
import { useSettingsStore } from '../store/settingsStore';
import { useWindowStore } from '../store/windowStore';
import { useOSStore } from '../store/osStore';
import { useFSStore, DESKTOP_DIR } from '../store/fsStore';

const Desktop = () => {
  const desktopApps = apps.filter((app) => app.isDesktop);
  const wallpaperId = useSettingsStore((state) => state.wallpaper);
  const brightness = useSettingsStore((state) => state.brightness);
  const showDesktopWidgets = useSettingsStore((state) => state.showDesktopWidgets);
  const setShowDesktopWidgets = useSettingsStore((state) => state.setShowDesktopWidgets);
  const showNotch = useSettingsStore((state) => state.showNotch);
  const setShowNotch = useSettingsStore((state) => state.setShowNotch);

  const windows = useWindowStore((s) => s.windows);
  const openWindow = useWindowStore((s) => s.openWindow);
  const focusWindow = useWindowStore((s) => s.focusWindow);
  const activeWindowId = useWindowStore((s) => s.activeWindowId);
  const closeWindow = useWindowStore((s) => s.closeWindow);

  const tree = useFSStore((s) => s.tree);
  const listDir = useFSStore((s) => s.listDir);
  const mv = useFSStore((s) => s.mv);
  const duplicate = useFSStore((s) => s.duplicate);
  const moveToTrash = useFSStore((s) => s.moveToTrash);
  const clipboard = useFSStore((s) => s.clipboard);
  const setClipboard = useFSStore((s) => s.setClipboard);
  const pasteClipboard = useFSStore((s) => s.pasteClipboard);
  const setFinderTargetPath = useFSStore((s) => s.setFinderTargetPath);
  const setVSCodeTargetFile = useFSStore((s) => s.setVSCodeTargetFile);

  const [sortBy, setSortBy] = useState('name');
  const [renamingPath, setRenamingPath] = useState(null);
  const [menuState, setMenuState] = useState(null); // { x, y, items }

  const {
    isLocked,
    isSleeping,
    setSleeping,
    spotlightOpen,
    setSpotlightOpen,
    launchpadOpen,
    missionControlOpen,
    setMissionControlOpen,
    appSwitcherOpen,
    appSwitcherIndex,
    setAppSwitcher,
    closeAllOverlays,
    setSelectedDesktopIconId,
    notifications,
    dismissNotification,
    pushNotification,
  } = useOSStore();

  const wp = getWallpaperById(wallpaperId);

  const desktopFSItems = useMemo(() => {
    void tree;
    const raw = (listDir(DESKTOP_DIR, '/') || []).filter((i) => !i.name.startsWith('.'));
    return [...raw].sort((a, b) => {
      if (sortBy === 'date') return (b.modified || 0) - (a.modified || 0);
      if (sortBy === 'kind') {
        if (a.type !== b.type) return a.type === 'dir' ? -1 : 1;
        const extA = a.name.split('.').pop() || '';
        const extB = b.name.split('.').pop() || '';
        return extA.localeCompare(extB);
      }
      return a.name.localeCompare(b.name);
    });
  }, [tree, listDir, sortBy]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSpotlightOpen(!spotlightOpen);
      } else if (e.key === 'F3') {
        e.preventDefault();
        setMissionControlOpen(!missionControlOpen);
      } else if ((e.altKey || e.ctrlKey) && e.key === 'Tab' && windows.length > 0) {
        e.preventDefault();
        const nextIdx = appSwitcherOpen ? (appSwitcherIndex + 1) % windows.length : 0;
        setAppSwitcher(true, nextIdx);
      } else if (e.key === 'Escape') {
        closeAllOverlays();
        setMenuState(null);
        setRenamingPath(null);
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'w' && activeWindowId) {
        e.preventDefault();
        closeWindow(activeWindowId);
      }
    };

    const handleKeyUp = (e) => {
      if ((e.key === 'Alt' || e.key === 'Control') && appSwitcherOpen) {
        const target = windows[appSwitcherIndex];
        setAppSwitcher(false, 0);
        if (target) focusWindow(target.id);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [
    spotlightOpen,
    missionControlOpen,
    appSwitcherOpen,
    appSwitcherIndex,
    windows,
    activeWindowId,
    setSpotlightOpen,
    setMissionControlOpen,
    setAppSwitcher,
    closeAllOverlays,
    closeWindow,
    focusWindow,
  ]);

  const handleDesktopClick = () => {
    closeAllOverlays();
    setMenuState(null);
    setSelectedDesktopIconId(null);
  };

  const handleCreateFile = (templateId) => {
    const res = createFileFromTemplate(useFSStore.getState(), DESKTOP_DIR, templateId);
    if (res.ok) {
      pushNotification('File Created', `Created "${res.name}" on Desktop.`);
      setRenamingPath(res.path);
    }
  };

  const handleDesktopContextMenu = (e) => {
    e.preventDefault();
    closeAllOverlays();
    setMenuState({
      x: e.clientX,
      y: e.clientY,
      items: [
        {
          label: 'New Folder',
          onClick: () => {
            const res = createFolderUnique(useFSStore.getState(), DESKTOP_DIR, 'Untitled Folder');
            if (res.ok) {
              pushNotification('New Folder', `Created "${res.name}" on Desktop.`);
              setRenamingPath(res.path);
            }
          },
        },
        {
          label: 'New File',
          submenu: FILE_TEMPLATES.map((tpl) => ({
            label: tpl.label,
            hint: tpl.ext,
            badge: tpl.badge,
            badgeColor: tpl.color,
            onClick: () => handleCreateFile(tpl.id),
          })),
        },
        {
          label: clipboard ? `Paste "${clipboard.path.split('/').pop()}"` : 'Paste Item',
          disabled: !clipboard,
          onClick: () => {
            const res = pasteClipboard(DESKTOP_DIR, '/');
            if (res.ok) pushNotification('Pasted', `Added "${res.path.split('/').pop()}" to Desktop.`);
          },
        },
        { type: 'divider' },
        {
          label: 'Sort By',
          submenu: [
            { label: sortBy === 'name' ? '✓ Name' : 'Name', onClick: () => setSortBy('name') },
            { label: sortBy === 'kind' ? '✓ Kind' : 'Kind', onClick: () => setSortBy('kind') },
            { label: sortBy === 'date' ? '✓ Date Modified' : 'Date Modified', onClick: () => setSortBy('date') },
          ],
        },
        {
          label: showDesktopWidgets ? 'Hide Desktop Widgets' : 'Show Desktop Widgets',
          onClick: () => setShowDesktopWidgets(!showDesktopWidgets),
        },
        {
          label: showNotch ? 'Hide MacBook Notch' : 'Show MacBook Notch',
          onClick: () => setShowNotch(!showNotch),
        },
        {
          label: 'Get Info',
          onClick: () => openWindow('about-mac', 'About This Mac'),
        },
        { type: 'divider' },
        { label: 'Mission Control', onClick: () => setMissionControlOpen(true) },
        { label: 'Change Wallpaper…', onClick: () => openWindow('settings', 'System Settings') },
        { label: 'Open Terminal', onClick: () => openWindow('terminal', 'Terminal') },
        { label: 'Open Finder', onClick: () => { setFinderTargetPath(DESKTOP_DIR); openWindow('finder', 'Finder'); } },
        { type: 'divider' },
        { label: 'Spotlight Search…', onClick: () => setSpotlightOpen(true) },
      ],
    });
  };

  const handleItemContextMenu = (e, target) => {
    closeAllOverlays();
    if (target.isPortfolioApp) {
      const a = target.app;
      setMenuState({
        x: e.clientX,
        y: e.clientY,
        items: [
          { label: `Open ${a.title}`, onClick: () => openWindow(a.id, a.title) },
          { label: 'Show in Finder', onClick: () => { setFinderTargetPath(DESKTOP_DIR); openWindow('finder', 'Finder'); } },
          { type: 'divider' },
          { label: 'Get Info', onClick: () => openWindow('about-mac', 'About This Mac') },
        ],
      });
      return;
    }

    const item = target;
    setMenuState({
      x: e.clientX,
      y: e.clientY,
      items: [
        {
          label: item.type === 'dir' ? 'Open Folder' : 'Open in VS Code',
          onClick: () => {
            if (item.type === 'dir') {
              setFinderTargetPath(item.path);
              openWindow('finder', 'Finder');
            } else {
              setVSCodeTargetFile(item.path);
              openWindow('vscode', 'VS Code');
            }
          },
        },
        {
          label: 'Show in Finder',
          onClick: () => {
            setFinderTargetPath(DESKTOP_DIR);
            openWindow('finder', 'Finder');
          },
        },
        { type: 'divider' },
        {
          label: 'Rename',
          onClick: () => setRenamingPath(item.path),
        },
        {
          label: 'Duplicate',
          onClick: () => {
            const res = duplicate(item.path, '/');
            if (res.ok) pushNotification('Duplicated', `Created "${res.path.split('/').pop()}".`);
          },
        },
        {
          label: 'Copy',
          onClick: () => {
            setClipboard({ mode: 'copy', path: item.path });
            pushNotification('Copied', `"${item.name}" ready to paste.`);
          },
        },
        {
          label: 'Cut',
          onClick: () => {
            setClipboard({ mode: 'cut', path: item.path });
            pushNotification('Cut', `"${item.name}" ready to move.`);
          },
        },
        {
          label: 'Copy Path',
          onClick: () => {
            try {
              navigator.clipboard?.writeText(item.path);
            } catch {
              // ignore
            }
            pushNotification('Path Copied', item.path);
          },
        },
        { type: 'divider' },
        {
          label: 'Move to Trash',
          danger: true,
          onClick: () => {
            moveToTrash(item.path, '/');
            pushNotification('Moved to Trash', `Moved "${item.name}" to Trash.`);
          },
        },
      ],
    });
  };

  const commitDesktopRename = (oldPath, newName) => {
    const clean = newName.trim().replace(/\//g, '');
    if (clean) {
      const target = `${DESKTOP_DIR}/${clean}`;
      if (target !== oldPath) mv(oldPath, target, '/');
    }
    setRenamingPath(null);
  };

  return (
    <div
      className="w-screen h-screen relative overflow-hidden select-none"
      style={{ background: wp.fallback }}
      onClick={handleDesktopClick}
      onContextMenu={handleDesktopContextMenu}
    >
      {wp.src && (
        <img
          key={wp.id}
          src={wp.src}
          alt={wp.name}
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none z-0 transition-opacity duration-500"
        />
      )}

      <div
        className="absolute inset-0 pointer-events-none z-[1]"
        style={{
          background:
            'linear-gradient(180deg, rgba(0,0,0,0.28) 0%, rgba(0,0,0,0) 14%, rgba(0,0,0,0) 82%, rgba(0,0,0,0.34) 100%)',
        }}
      />

      {brightness < 100 && (
        <div
          className="fixed inset-0 bg-black pointer-events-none z-[180] transition-opacity duration-100"
          style={{ opacity: ((100 - brightness) / 100) * 0.72 }}
        />
      )}

      <MenuBar />

      {showDesktopWidgets && <DesktopWidgets />}

      {/* Right-aligned Desktop Icons synced live with /Users/privotech/Desktop */}
      <div className="absolute top-12 right-4 z-10 grid grid-flow-col grid-rows-[repeat(5,auto)] gap-3 items-start justify-items-center">
        {desktopApps.map((app) => (
          <DesktopIcon
            key={app.id}
            app={app}
            onItemContextMenu={handleItemContextMenu}
          />
        ))}
        {desktopFSItems.map((node) => {
          const icon =
            node.type === 'dir' ? (
              <MacFolderIcon className="w-full h-full drop-shadow-md" />
            ) : (
              <FileTypeIcon name={node.name} size="md" />
            );
          return (
            <DesktopIcon
              key={node.path}
              fsNode={node}
              isRenaming={renamingPath === node.path}
              onCommitRename={(val) => commitDesktopRename(node.path, val)}
              onCancelRename={() => setRenamingPath(null)}
              app={{ id: `fs:${node.path}`, title: node.name, icon }}
              onItemContextMenu={handleItemContextMenu}
            />
          );
        })}
      </div>

      <WindowContainer />
      <Dock />

      {menuState && (
        <ContextMenu
          x={menuState.x}
          y={menuState.y}
          items={menuState.items}
          onClose={() => setMenuState(null)}
        />
      )}

      {/* Live Toast Notifications */}
      {notifications.length > 0 && (
        <div className="fixed top-10 right-3 z-[80] flex flex-col gap-2 w-[310px] pointer-events-none">
          {notifications.map((n) => (
            <button
              key={n.id}
              type="button"
              onClick={() => dismissNotification(n.id)}
              className="pointer-events-auto glass-popover rounded-2xl p-3.5 text-left text-[var(--macos-text)] flex items-start gap-3 hover:scale-[1.01] transition-transform"
            >
              <img
                src="/privotech.png"
                alt="System"
                className="w-8 h-8 rounded-lg object-cover shrink-0"
              />
              <div className="min-w-0 flex-1">
                <div className="flex justify-between items-baseline gap-2">
                  <span className="text-[12px] font-semibold truncate">{n.title}</span>
                  <span className="text-[10px] opacity-55 shrink-0 tabular-nums">{n.time}</span>
                </div>
                <p className="text-[11px] opacity-75 leading-snug mt-0.5">{n.body}</p>
              </div>
            </button>
          ))}
        </div>
      )}

      {spotlightOpen && <Spotlight />}
      {launchpadOpen && <Launchpad />}
      {missionControlOpen && <MissionControl />}
      {appSwitcherOpen && <AppSwitcher />}
      {isLocked && <LockScreen />}

      {isSleeping && (
        <button
          type="button"
          onClick={() => setSleeping(false)}
          className="fixed inset-0 bg-black z-[250] flex items-center justify-center text-white/40 text-xs cursor-pointer"
        >
          Click anywhere to wake MacBook Pro
        </button>
      )}
    </div>
  );
};

export default Desktop;
