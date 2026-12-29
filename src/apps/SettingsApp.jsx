import React, { useState, useMemo } from 'react';
import {
  FaWifi,
  FaBluetooth,
  FaPaintBrush,
  FaVolumeUp,
  FaDesktop,
  FaBatteryFull,
  FaMagic,
  FaSlidersH,
  FaSearch,
  FaSun,
} from 'react-icons/fa';
import { useSettingsStore, ACCENT_COLORS } from '../store/settingsStore';
import { WALLPAPERS } from '../data/wallpapers';

const Toggle = ({ checked, onChange, label }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    onClick={() => onChange(!checked)}
    className={`w-10 h-6 rounded-full p-0.5 transition-colors flex items-center cursor-pointer shrink-0 ${
      checked ? 'bg-[var(--macos-accent)] justify-end' : 'bg-black/20 dark:bg-white/20 justify-start'
    }`}
  >
    <span className="w-5 h-5 rounded-full bg-white shadow-sm block" />
  </button>
);

const SettingsApp = () => {
  const [activeTab, setActiveTab] = useState('Wallpaper');
  const [search, setSearch] = useState('');

  const {
    wallpaper,
    theme,
    accentColor,
    animationsEnabled,
    dockMagnification,
    autoHideDock,
    dockSize,
    brightness,
    volume,
    isMuted,
    wifiEnabled,
    bluetoothEnabled,
    showDesktopWidgets,
    showNotch,
    setWallpaper,
    setTheme,
    setAccentColor,
    setAnimationsEnabled,
    setDockMagnification,
    setAutoHideDock,
    setDockSize,
    setBrightness,
    setVolume,
    setIsMuted,
    setWifiEnabled,
    setBluetoothEnabled,
    setShowDesktopWidgets,
    setShowNotch,
  } = useSettingsStore();

  const navItems = [
    { id: 'Wi-Fi', icon: <FaWifi />, color: 'bg-[#0a84ff]', group: 0 },
    { id: 'Bluetooth', icon: <FaBluetooth />, color: 'bg-[#0a84ff]', group: 0 },
    { id: 'Appearance', icon: <FaPaintBrush />, color: 'bg-[#5e5ce6]', group: 1 },
    { id: 'Wallpaper', icon: <FaDesktop />, color: 'bg-[#30b0c7]', group: 1 },
    { id: 'Desktop & Dock', icon: <FaSlidersH />, color: 'bg-[#636366]', group: 1 },
    { id: 'Displays', icon: <FaSun />, color: 'bg-[#0a84ff]', group: 1 },
    { id: 'Sound', icon: <FaVolumeUp />, color: 'bg-[#ff375f]', group: 1 },
    { id: 'Accessibility', icon: <FaMagic />, color: 'bg-[#bf5af2]', group: 1 },
    { id: 'Battery', icon: <FaBatteryFull />, color: 'bg-[#30d158]', group: 2 },
  ];

  const filteredNav = useMemo(() => {
    const q = search.trim().toLowerCase();
    return q ? navItems.filter((i) => i.id.toLowerCase().includes(q)) : navItems;
  }, [search]);

  const cardClass =
    'rounded-xl border border-black/10 dark:border-white/10 bg-white dark:bg-white/[0.05] overflow-hidden';

  return (
    <div className="w-full h-full flex bg-[#f5f5f7] dark:bg-[#1e1e20] text-[#1d1d1f] dark:text-[#f5f5f7]">
      {/* Sidebar */}
      <div className="w-56 sm:w-60 border-r border-black/10 dark:border-white/10 bg-[#ececef] dark:bg-[#252528] flex flex-col shrink-0">
        <div className="p-3">
          <div className="flex items-center gap-2 bg-black/5 dark:bg-black/25 rounded-lg px-2.5 py-1.5 border border-black/5 dark:border-white/10">
            <FaSearch className="text-[11px] opacity-45 shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search"
              className="flex-1 bg-transparent outline-none text-[12px] min-w-0"
            />
          </div>
        </div>

        <div className="px-3 pb-3 mb-2 border-b border-black/10 dark:border-white/10 flex items-center gap-2.5">
          <img
            src="/privotech.png"
            alt="Privotech"
            className="w-9 h-9 rounded-full object-cover border border-black/10 dark:border-white/15 shrink-0"
          />
          <div className="min-w-0">
            <div className="text-[13px] font-semibold truncate">Privotech</div>
            <div className="text-[10px] opacity-55 truncate">Apple Account · iCloud</div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-2 pb-3 space-y-1 scrollbar-macos">
          {filteredNav.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-[13px] transition-colors ${
                  active
                    ? 'bg-[var(--macos-accent)] text-white font-medium'
                    : 'hover:bg-black/5 dark:hover:bg-white/10'
                }`}
              >
                <span className={`w-6 h-6 rounded-md flex items-center justify-center text-white text-[11px] shrink-0 ${item.color}`}>
                  {item.icon}
                </span>
                <span className="truncate">{item.id}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 p-7 overflow-y-auto scrollbar-macos">
        <h1 className="text-xl font-bold tracking-tight mb-5">{activeTab}</h1>

        {activeTab === 'Wallpaper' && (
          <div className="space-y-5 max-w-2xl">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {WALLPAPERS.map((wp) => {
                const selected = wallpaper === wp.id;
                return (
                  <button
                    key={wp.id}
                    type="button"
                    onClick={() => setWallpaper(wp.id)}
                    className={`group text-left rounded-xl overflow-hidden transition-transform hover:scale-[1.02] focus:outline-none ${
                      selected ? 'ring-2 ring-[var(--macos-accent)] ring-offset-2 ring-offset-[#f5f5f7] dark:ring-offset-[#1e1e20]' : 'border border-black/10 dark:border-white/10'
                    }`}
                  >
                    <div
                      className="h-24 w-full relative overflow-hidden"
                      style={{ background: wp.fallback }}
                    >
                      {wp.src && (
                        <img
                          src={wp.src}
                          alt={wp.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                    <div className="px-2.5 py-2 bg-white dark:bg-white/[0.06]">
                      <div className="text-[12px] font-medium truncate">{wp.name}</div>
                      <div className="text-[10px] opacity-55">{wp.category}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'Appearance' && (
          <div className="space-y-5 max-w-lg">
            <div className={`${cardClass} p-5 flex items-center justify-around`}>
              {['light', 'dark'].map((mode) => {
                const active = theme === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setTheme(mode)}
                    className="flex flex-col items-center gap-2 focus:outline-none"
                  >
                    <div
                      className={`w-24 h-16 rounded-lg overflow-hidden border-2 flex transition-all ${
                        active ? 'border-[var(--macos-accent)] scale-105' : 'border-black/15 dark:border-white/15 opacity-75'
                      }`}
                    >
                      <div className={`w-1/3 ${mode === 'light' ? 'bg-[#e5e5ea]' : 'bg-[#1b1b1d]'}`} />
                      <div className={`flex-1 ${mode === 'light' ? 'bg-white' : 'bg-[#2c2c2e]'}`} />
                    </div>
                    <span className="text-[12px] font-medium capitalize">{mode}</span>
                  </button>
                );
              })}
            </div>

            <div className={`${cardClass} divide-y divide-black/10 dark:divide-white/10`}>
              <div className="p-4 flex items-center justify-between gap-4">
                <span className="text-[13px] font-medium">Accent color</span>
                <div className="flex gap-2">
                  {Object.entries(ACCENT_COLORS).map(([name, hex]) => {
                    const active = accentColor === name;
                    return (
                      <button
                        key={name}
                        type="button"
                        aria-label={name}
                        onClick={() => setAccentColor(name)}
                        className={`w-5 h-5 rounded-full transition-transform ${
                          active ? 'scale-125 ring-2 ring-offset-2 ring-offset-white dark:ring-offset-[#262629] ring-black/40 dark:ring-white/60' : 'hover:scale-110'
                        }`}
                        style={{ backgroundColor: hex }}
                      />
                    );
                  })}
                </div>
              </div>
              <div className="p-4 flex items-center justify-between">
                <div>
                  <div className="text-[13px] font-medium">Show Desktop Widgets</div>
                  <div className="text-[11px] opacity-55">Display Calendar, Clock, and Featured Workspace</div>
                </div>
                <Toggle checked={showDesktopWidgets} onChange={setShowDesktopWidgets} label="Show Desktop Widgets" />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'Desktop & Dock' && (
          <div className={`${cardClass} divide-y divide-black/10 dark:divide-white/10 max-w-lg`}>
            <div className="p-4 space-y-2">
              <div className="flex justify-between text-[13px]">
                <span className="font-medium">Dock Size</span>
                <span className="opacity-60 tabular-nums">{dockSize}px</span>
              </div>
              <input
                type="range"
                min="40"
                max="66"
                value={dockSize}
                onChange={(e) => setDockSize(Number(e.target.value))}
                className="w-full accent-[var(--macos-accent)] cursor-pointer"
              />
            </div>
            <div className="p-4 flex items-center justify-between">
              <span className="text-[13px] font-medium">Magnification</span>
              <Toggle checked={dockMagnification} onChange={setDockMagnification} label="Dock Magnification" />
            </div>
            <div className="p-4 flex items-center justify-between">
              <div>
                <div className="text-[13px] font-medium">Automatically Hide and Show the Dock</div>
                <div className="text-[11px] opacity-55">Move pointer to bottom edge to reveal Dock</div>
              </div>
              <Toggle checked={autoHideDock} onChange={setAutoHideDock} label="Auto-Hide Dock" />
            </div>
            <div className="p-4 flex items-center justify-between">
              <span className="text-[13px] font-medium">Show Desktop Widgets</span>
              <Toggle checked={showDesktopWidgets} onChange={setShowDesktopWidgets} label="Desktop Widgets" />
            </div>
          </div>
        )}

        {activeTab === 'Displays' && (
          <div className={`${cardClass} divide-y divide-black/10 dark:divide-white/10 max-w-lg`}>
            <div className="p-5 space-y-4">
              <div className="flex justify-between text-[13px]">
                <span className="font-medium">Built-in Liquid Retina XDR</span>
                <span className="opacity-60 tabular-nums">{brightness}%</span>
              </div>
              <input
                type="range"
                min="35"
                max="100"
                value={brightness}
                onChange={(e) => setBrightness(Number(e.target.value))}
                className="w-full accent-[var(--macos-accent)] cursor-pointer"
              />
              <div className="text-[11px] opacity-55">
                3456 × 2234 native resolution · ProMotion 120Hz · True Tone enabled
              </div>
            </div>
            <div className="p-4 flex items-center justify-between">
              <div>
                <div className="text-[13px] font-medium">Show MacBook Pro Camera Notch</div>
                <div className="text-[11px] opacity-55">Display hardware camera housing centered in menu bar</div>
              </div>
              <Toggle checked={showNotch} onChange={setShowNotch} label="Show Camera Notch" />
            </div>
          </div>
        )}

        {activeTab === 'Sound' && (
          <div className={`${cardClass} divide-y divide-black/10 dark:divide-white/10 max-w-lg`}>
            <div className="p-4 space-y-2">
              <div className="flex justify-between text-[13px]">
                <span className="font-medium">Output Volume</span>
                <span className="opacity-60 tabular-nums">{isMuted ? 'Muted' : `${volume}%`}</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={isMuted ? 0 : volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                className="w-full accent-[var(--macos-accent)] cursor-pointer"
              />
            </div>
            <div className="p-4 flex items-center justify-between">
              <span className="text-[13px] font-medium">Mute</span>
              <Toggle checked={isMuted} onChange={setIsMuted} label="Mute Output" />
            </div>
            <div className="p-4 flex items-center justify-between text-[13px]">
              <span className="font-medium">Output Device</span>
              <span className="opacity-60">MacBook Pro Speakers</span>
            </div>
          </div>
        )}

        {activeTab === 'Wi-Fi' && (
          <div className={`${cardClass} divide-y divide-black/10 dark:divide-white/10 max-w-lg`}>
            <div className="p-4 flex items-center justify-between">
              <div>
                <div className="text-[13px] font-medium">Wi-Fi</div>
                <div className="text-[11px] opacity-55">
                  {wifiEnabled ? 'Connected to Studio Pro 6E' : 'Turned Off'}
                </div>
              </div>
              <Toggle checked={wifiEnabled} onChange={setWifiEnabled} label="Wi-Fi" />
            </div>
            {wifiEnabled && (
              <div className="p-4 text-[12px] opacity-70 flex justify-between">
                <span>Network Security</span>
                <span>WPA3 Personal</span>
              </div>
            )}
          </div>
        )}

        {activeTab === 'Bluetooth' && (
          <div className={`${cardClass} divide-y divide-black/10 dark:divide-white/10 max-w-lg`}>
            <div className="p-4 flex items-center justify-between">
              <div>
                <div className="text-[13px] font-medium">Bluetooth</div>
                <div className="text-[11px] opacity-55">
                  {bluetoothEnabled ? 'Discoverable as “MacBook Pro”' : 'Turned Off'}
                </div>
              </div>
              <Toggle checked={bluetoothEnabled} onChange={setBluetoothEnabled} label="Bluetooth" />
            </div>
            {bluetoothEnabled && (
              <div className="p-4 text-[12px] flex justify-between">
                <span>AirPods Max</span>
                <span className="opacity-55">Connected</span>
              </div>
            )}
          </div>
        )}

        {activeTab === 'Accessibility' && (
          <div className={`${cardClass} p-4 flex items-center justify-between max-w-lg`}>
            <div>
              <div className="text-[13px] font-medium">Window Animations</div>
              <div className="text-[11px] opacity-55">Smooth spring transitions when opening windows</div>
            </div>
            <Toggle checked={animationsEnabled} onChange={setAnimationsEnabled} label="Window Animations" />
          </div>
        )}

        {activeTab === 'Battery' && (
          <div className={`${cardClass} p-5 space-y-4 max-w-lg`}>
            <div className="flex items-baseline justify-between">
              <span className="text-[13px] font-medium">Battery Level</span>
              <span className="text-2xl font-bold tabular-nums text-[#30d158]">100%</span>
            </div>
            <div className="h-3 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden">
              <div className="h-full w-full bg-[#30d158] rounded-full" />
            </div>
            <div className="grid grid-cols-2 gap-3 text-[12px] pt-2 border-t border-black/10 dark:border-white/10">
              <div>
                <div className="opacity-55">Power Source</div>
                <div className="font-medium mt-0.5">Power Adapter</div>
              </div>
              <div>
                <div className="opacity-55">Battery Health</div>
                <div className="font-medium mt-0.5">Normal · 100%</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SettingsApp;
