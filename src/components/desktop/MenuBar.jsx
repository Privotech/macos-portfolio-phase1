import React, { useState, useEffect } from 'react';
import {
  FaApple,
  FaWifi,
  FaBatteryFull,
  FaSearch,
  FaSlidersH,
  FaLock,
  FaCheck,
} from 'react-icons/fa';
import { useWindowStore } from '../../store/windowStore';
import { useOSStore } from '../../store/osStore';
import { useSettingsStore } from '../../store/settingsStore';
import ControlCenter from './ControlCenter';
import NotificationCenter from './NotificationCenter';

const MenuBar = () => {
  const [time, setTime] = useState(new Date());

  const {
    activeWindowId,
    windows,
    openWindow,
    closeWindow,
    minimizeWindow,
    maximizeWindow,
    centerWindow,
    tileWindow,
    minimizeAll,
    closeAll,
  } = useWindowStore();

  const {
    activeMenu,
    setActiveMenu,
    statusPopover,
    setStatusPopover,
    controlCenterOpen,
    setControlCenterOpen,
    notificationCenterOpen,
    setNotificationCenterOpen,
    setMissionControlOpen,
    setSpotlightOpen,
    setLaunchpadOpen,
    setLocked,
    setSleeping,
    restartOS,
    pushNotification,
  } = useOSStore();

  const {
    wifiEnabled,
    setWifiEnabled,
    toggleTheme,
    theme,
    showDesktopWidgets,
    setShowDesktopWidgets,
    autoHideDock,
    setAutoHideDock,
    showNotch,
  } = useSettingsStore();

  const activeWindow = windows.find((w) => w.id === activeWindowId);
  const activeAppName = activeWindow ? activeWindow.title : 'Finder';

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date) =>
    date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

  const formatDate = (date) =>
    date.toLocaleDateString([], { weekday: 'short', month: 'short', day: 'numeric' });

  const menus = {
    apple: [
      { label: 'About This Mac', action: () => openWindow('about-mac', 'About This Mac') },
      { divider: true },
      { label: 'System Settings…', action: () => openWindow('settings', 'System Settings') },
      { label: 'Launchpad', action: () => setLaunchpadOpen(true) },
      { divider: true },
      { label: 'Sleep', action: () => setSleeping(true) },
      { label: 'Restart…', action: () => restartOS() },
      { divider: true },
      { label: 'Lock Screen', shortcut: '⌃⌘Q', action: () => setLocked(true) },
    ],
    File: [
      { label: 'New Finder Window', action: () => openWindow('finder', 'Finder') },
      { label: 'New Note', action: () => openWindow('notes', 'Notes') },
      { label: 'New Calendar Event', action: () => openWindow('calendar', 'Calendar') },
      { label: 'Open Terminal', action: () => openWindow('terminal', 'Terminal') },
      { divider: true },
      {
        label: 'Close Window',
        shortcut: '⌘W',
        disabled: !activeWindowId,
        action: () => activeWindowId && closeWindow(activeWindowId),
      },
      {
        label: 'Close All Windows',
        disabled: windows.length === 0,
        action: () => closeAll(),
      },
    ],
    Edit: [
      { label: 'Spotlight Search…', shortcut: '⌘K', action: () => setSpotlightOpen(true) },
      { divider: true },
      {
        label: 'Copy System Info',
        action: () => {
          navigator.clipboard?.writeText('MacBook Pro 16-inch · Apple M4 Max · macOS Sequoia').catch(() => {});
          pushNotification('Copied', 'System specifications copied to clipboard.');
        },
      },
    ],
    View: [
      { label: 'Mission Control', shortcut: 'F3', action: () => setMissionControlOpen(true) },
      { label: 'Launchpad', action: () => setLaunchpadOpen(true) },
      { divider: true },
      {
        label: theme === 'dark' ? 'Use Light Appearance' : 'Use Dark Appearance',
        action: () => toggleTheme(),
      },
      {
        label: autoHideDock ? 'Keep Dock Visible' : 'Automatically Hide Dock',
        action: () => setAutoHideDock(!autoHideDock),
      },
      {
        label: showDesktopWidgets ? 'Hide Desktop Widgets' : 'Show Desktop Widgets',
        action: () => setShowDesktopWidgets(!showDesktopWidgets),
      },
      { divider: true },
      {
        label: 'Enter Full Screen',
        disabled: !activeWindowId,
        action: () => activeWindowId && maximizeWindow(activeWindowId),
      },
    ],
    Window: [
      {
        label: 'Minimize',
        disabled: !activeWindowId,
        action: () => activeWindowId && minimizeWindow(activeWindowId),
      },
      {
        label: 'Zoom',
        disabled: !activeWindowId,
        action: () => activeWindowId && maximizeWindow(activeWindowId),
      },
      {
        label: 'Center',
        disabled: !activeWindowId,
        action: () => activeWindowId && centerWindow(activeWindowId),
      },
      { divider: true },
      {
        label: 'Tile Window to Left',
        disabled: !activeWindowId,
        action: () => activeWindowId && tileWindow(activeWindowId, 'left'),
      },
      {
        label: 'Tile Window to Right',
        disabled: !activeWindowId,
        action: () => activeWindowId && tileWindow(activeWindowId, 'right'),
      },
      { divider: true },
      {
        label: 'Minimize All',
        disabled: windows.length === 0,
        action: () => minimizeAll(),
      },
    ],
    Help: [
      { label: 'About Privotech', action: () => openWindow('about', 'About Me') },
      { label: 'Open Resume', action: () => openWindow('resume', 'Resume') },
      {
        label: 'Keyboard Shortcuts',
        action: () =>
          pushNotification(
            'Shortcuts',
            '⌘K Spotlight · F3 Mission Control · Alt+Tab App Switcher · ⌘W Close Window',
          ),
      },
    ],
  };

  const renderDropdown = (menuKey) => {
    const items = menus[menuKey];
    if (!items) return null;
    return (
      <div
        className="absolute top-full mt-1 left-0 min-w-[230px] glass-popover rounded-xl p-1.5 z-[95] text-[12px] text-[var(--macos-text)]"
        onClick={(e) => e.stopPropagation()}
      >
        {items.map((item, idx) =>
          item.divider ? (
            <div key={idx} className="h-px my-1 bg-black/10 dark:bg-white/10 mx-2" />
          ) : (
            <button
              key={item.label}
              type="button"
              disabled={item.disabled}
              onClick={() => {
                setActiveMenu(null);
                item.action();
              }}
              className={`w-full flex items-center justify-between gap-4 px-2.5 py-1.5 rounded-lg text-left transition-colors whitespace-nowrap ${
                item.disabled
                  ? 'opacity-35 cursor-default'
                  : 'hover:bg-[var(--macos-accent)] hover:text-white cursor-pointer'
              }`}
            >
              <span>{item.label}</span>
              {item.shortcut && <span className="text-[11px] opacity-60 font-mono">{item.shortcut}</span>}
            </button>
          ),
        )}
      </div>
    );
  };

  return (
    <>
      <div
        className="w-full h-7 glass-menubar flex items-center justify-between px-3 text-[12px] font-medium text-[var(--macos-text)] z-[75] fixed top-0 left-0 right-0 select-none"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Subtle MacBook Pro Hardware Camera Notch */}
        {showNotch && (
          <div
            aria-hidden="true"
            className="hidden lg:flex items-center justify-center w-[148px] h-7 bg-black rounded-b-[14px] fixed top-0 left-1/2 -translate-x-1/2 z-[76] pointer-events-none shadow-sm"
          >
            <div className="w-2.5 h-2.5 rounded-full bg-[#12161f] ring-1 ring-white/10 flex items-center justify-center">
              <div className="w-1 h-1 rounded-full bg-[#1d3557]" />
            </div>
          </div>
        )}

        {/* Left Zone: Apple menu + Active app + hover-slide menus */}
        <div className="flex items-center gap-0.5 min-w-0">
          <div className="relative">
            <button
              type="button"
              aria-label="Apple menu"
              onMouseEnter={() => activeMenu && setActiveMenu('apple')}
              onClick={() => setActiveMenu(activeMenu === 'apple' ? null : 'apple')}
              className={`px-2.5 h-6 flex items-center rounded-md transition-colors ${
                activeMenu === 'apple' ? 'bg-black/15 dark:bg-white/20' : 'hover:bg-black/10 dark:hover:bg-white/12'
              }`}
            >
              <FaApple className="text-[14px]" />
            </button>
            {activeMenu === 'apple' && renderDropdown('apple')}
          </div>

          <button
            type="button"
            onClick={() => setActiveMenu(null)}
            className="px-2.5 h-6 flex items-center font-bold rounded-md hover:bg-black/10 dark:hover:bg-white/12 transition-colors whitespace-nowrap shrink-0"
          >
            {activeAppName}
          </button>

          <div className="hidden md:flex items-center gap-0.5">
            {['File', 'Edit', 'View', 'Window', 'Help'].map((menuName) => (
              <div key={menuName} className="relative">
                <button
                  type="button"
                  onMouseEnter={() => activeMenu && setActiveMenu(menuName)}
                  onClick={() => setActiveMenu(activeMenu === menuName ? null : menuName)}
                  className={`px-2.5 h-6 flex items-center rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    activeMenu === menuName
                      ? 'bg-black/15 dark:bg-white/20'
                      : 'hover:bg-black/10 dark:hover:bg-white/12'
                  }`}
                >
                  {menuName}
                </button>
                {activeMenu === menuName && renderDropdown(menuName)}
              </div>
            ))}
          </div>
        </div>

        {/* Right Zone: Battery, Wi-Fi, Spotlight, Control Center, Clock (Notification Center) */}
        <div className="flex items-center gap-0.5 shrink-0">
          {/* Battery */}
          <div className="relative hidden sm:block">
            <button
              type="button"
              onClick={() => setStatusPopover(statusPopover === 'battery' ? null : 'battery')}
              className={`flex items-center gap-1.5 px-2 h-6 rounded-md transition-colors ${
                statusPopover === 'battery' ? 'bg-black/15 dark:bg-white/20' : 'hover:bg-black/10 dark:hover:bg-white/12'
              }`}
            >
              <span className="text-[11px] tabular-nums opacity-85">100%</span>
              <FaBatteryFull className="text-[14px]" />
            </button>
            {statusPopover === 'battery' && (
              <div className="absolute top-full mt-1 right-0 w-60 glass-popover rounded-2xl p-3.5 text-[12px] text-[var(--macos-text)] z-[95]">
                <div className="flex justify-between items-baseline mb-1">
                  <span className="font-semibold">Battery</span>
                  <span className="tabular-nums opacity-70">100%</span>
                </div>
                <div className="text-[11px] opacity-60 mb-2.5">
                  Power Source: Power Adapter · Fully Charged
                </div>
                <div className="pt-2 border-t border-black/10 dark:border-white/10 text-[11px] opacity-60 mb-2">
                  No Apps Using Significant Energy
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setStatusPopover(null);
                    openWindow('settings', 'System Settings');
                  }}
                  className="w-full text-left px-2 py-1 rounded-lg hover:bg-[var(--macos-accent)] hover:text-white transition-colors"
                >
                  Battery Settings…
                </button>
              </div>
            )}
          </div>

          {/* Wi-Fi */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setStatusPopover(statusPopover === 'wifi' ? null : 'wifi')}
              className={`px-2 h-6 flex items-center rounded-md transition-colors ${
                wifiEnabled ? 'opacity-95' : 'opacity-40'
              } ${statusPopover === 'wifi' ? 'bg-black/15 dark:bg-white/20' : 'hover:bg-black/10 dark:hover:bg-white/12'}`}
            >
              <FaWifi className="text-[13px]" />
            </button>
            {statusPopover === 'wifi' && (
              <div className="absolute top-full mt-1 right-0 w-64 glass-popover rounded-2xl p-3.5 text-[12px] text-[var(--macos-text)] z-[95]">
                <div className="flex items-center justify-between mb-3">
                  <span className="font-semibold">Wi-Fi</span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={wifiEnabled}
                    onClick={() => setWifiEnabled(!wifiEnabled)}
                    className={`w-9 h-5 rounded-full p-0.5 transition-colors flex items-center ${
                      wifiEnabled ? 'bg-[var(--macos-accent)] justify-end' : 'bg-black/20 dark:bg-white/20 justify-start'
                    }`}
                  >
                    <span className="w-4 h-4 rounded-full bg-white block shadow-sm" />
                  </button>
                </div>
                {wifiEnabled && (
                  <div className="space-y-1">
                    <div className="text-[10px] font-semibold opacity-50 px-1">Known Network</div>
                    <div className="flex items-center justify-between px-2 py-1.5 rounded-lg bg-[var(--macos-accent)]/15">
                      <span className="flex items-center gap-2 font-medium">
                        <FaCheck className="text-[10px] text-[var(--macos-accent)]" />
                        Studio Pro 6E
                      </span>
                      <FaLock className="text-[9px] opacity-55" />
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setSpotlightOpen(true)}
            title="Spotlight Search (⌘K)"
            aria-label="Spotlight Search"
            className="px-2 h-6 flex items-center rounded-md hover:bg-black/10 dark:hover:bg-white/12 transition-colors"
          >
            <FaSearch className="text-[12px]" />
          </button>

          <button
            type="button"
            onClick={() => setControlCenterOpen(!controlCenterOpen)}
            title="Control Center"
            aria-label="Control Center"
            className={`px-2 h-6 flex items-center rounded-md transition-colors ${
              controlCenterOpen
                ? 'bg-black/15 dark:bg-white/20'
                : 'hover:bg-black/10 dark:hover:bg-white/12'
            }`}
          >
            <FaSlidersH className="text-[12px]" />
          </button>

          <button
            type="button"
            onClick={() => setNotificationCenterOpen(!notificationCenterOpen)}
            title="Notification Center"
            className={`px-2 h-6 flex items-center gap-2 rounded-md transition-colors tabular-nums whitespace-nowrap shrink-0 ${
              notificationCenterOpen
                ? 'bg-black/15 dark:bg-white/20'
                : 'hover:bg-black/10 dark:hover:bg-white/12'
            }`}
          >
            <span className="hidden sm:inline">{formatDate(time)}</span>
            <span>{formatTime(time)}</span>
          </button>
        </div>
      </div>

      {controlCenterOpen && <ControlCenter />}
      {notificationCenterOpen && <NotificationCenter />}
    </>
  );
};

export default MenuBar;
