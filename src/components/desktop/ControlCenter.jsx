import React from 'react';
import {
  FaWifi,
  FaBluetooth,
  FaSun,
  FaVolumeUp,
  FaVolumeMute,
  FaMoon,
  FaPlay,
  FaPause,
  FaStepForward,
  FaBroadcastTower,
  FaAdjust,
} from 'react-icons/fa';
import { useSettingsStore } from '../../store/settingsStore';
import { useOSStore } from '../../store/osStore';
import { useWindowStore } from '../../store/windowStore';

const ControlCenter = () => {
  const {
    theme,
    toggleTheme,
    brightness,
    setBrightness,
    volume,
    setVolume,
    isMuted,
    setIsMuted,
    wifiEnabled,
    setWifiEnabled,
    bluetoothEnabled,
    setBluetoothEnabled,
    airdropEnabled,
    setAirdropEnabled,
    focusEnabled,
    setFocusEnabled,
  } = useSettingsStore();

  const { musicState, dispatchMusicAction, setControlCenterOpen } = useOSStore();
  const openWindow = useWindowStore((s) => s.openWindow);

  const toggleBtnClass = (active) =>
    `flex items-center gap-2.5 p-2.5 rounded-xl transition-colors text-left cursor-pointer ${
      active
        ? 'bg-[var(--macos-accent)] text-white'
        : 'bg-black/10 dark:bg-white/10 hover:bg-black/15 dark:hover:bg-white/15'
    }`;

  const iconCircleClass = (active) =>
    `w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-xs ${
      active ? 'bg-white/25 text-white' : 'bg-black/10 dark:bg-white/15'
    }`;

  return (
    <div
      className="fixed top-9 right-2.5 w-[316px] glass-popover rounded-2xl p-3 z-[80] text-[var(--macos-text)] select-none"
      onClick={(e) => e.stopPropagation()}
    >
      <div className="grid grid-cols-2 gap-2.5 mb-2.5">
        {/* Connectivity Block */}
        <div className="bg-black/5 dark:bg-white/8 rounded-2xl p-2 flex flex-col gap-1 border border-black/5 dark:border-white/10">
          <button
            type="button"
            onClick={() => setWifiEnabled(!wifiEnabled)}
            className="flex items-center gap-2.5 p-1.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 transition-colors text-left"
          >
            <span
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs transition-colors ${
                wifiEnabled
                  ? 'bg-[var(--macos-accent)] text-white'
                  : 'bg-black/15 dark:bg-white/15 opacity-70'
              }`}
            >
              <FaWifi />
            </span>
            <div className="min-w-0">
              <div className="text-[12px] font-semibold leading-tight">Wi-Fi</div>
              <div className="text-[10px] opacity-60 truncate">
                {wifiEnabled ? 'Studio Pro 6E' : 'Off'}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setBluetoothEnabled(!bluetoothEnabled)}
            className="flex items-center gap-2.5 p-1.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 transition-colors text-left"
          >
            <span
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs transition-colors ${
                bluetoothEnabled
                  ? 'bg-[var(--macos-accent)] text-white'
                  : 'bg-black/15 dark:bg-white/15 opacity-70'
              }`}
            >
              <FaBluetooth />
            </span>
            <div className="min-w-0">
              <div className="text-[12px] font-semibold leading-tight">Bluetooth</div>
              <div className="text-[10px] opacity-60 truncate">
                {bluetoothEnabled ? 'AirPods Max' : 'Off'}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={() => setAirdropEnabled(!airdropEnabled)}
            className="flex items-center gap-2.5 p-1.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 transition-colors text-left"
          >
            <span
              className={`w-7 h-7 rounded-full flex items-center justify-center text-xs transition-colors ${
                airdropEnabled
                  ? 'bg-[var(--macos-accent)] text-white'
                  : 'bg-black/15 dark:bg-white/15 opacity-70'
              }`}
            >
              <FaBroadcastTower />
            </span>
            <div className="min-w-0">
              <div className="text-[12px] font-semibold leading-tight">AirDrop</div>
              <div className="text-[10px] opacity-60 truncate">
                {airdropEnabled ? 'Contacts Only' : 'Receiving Off'}
              </div>
            </div>
          </button>
        </div>

        {/* Right Quick Controls */}
        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => setFocusEnabled(!focusEnabled)}
            className={`${toggleBtnClass(focusEnabled)} flex-1`}
          >
            <span className={iconCircleClass(focusEnabled)}>
              <FaMoon />
            </span>
            <div className="min-w-0">
              <div className="text-[12px] font-semibold leading-tight">Focus</div>
              <div className="text-[10px] opacity-75">
                {focusEnabled ? 'Do Not Disturb' : 'Off'}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            className={`${toggleBtnClass(theme === 'dark')} flex-1`}
          >
            <span className={iconCircleClass(theme === 'dark')}>
              <FaAdjust />
            </span>
            <div className="min-w-0">
              <div className="text-[12px] font-semibold leading-tight">Appearance</div>
              <div className="text-[10px] opacity-75">
                {theme === 'dark' ? 'Dark Mode' : 'Light Mode'}
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Display Brightness */}
      <div className="bg-black/5 dark:bg-white/8 rounded-2xl p-3 mb-2.5 border border-black/5 dark:border-white/10">
        <div className="flex justify-between items-center mb-1.5">
          <span className="text-[11px] font-semibold opacity-80">Display</span>
          <span className="text-[10px] opacity-55 tabular-nums">{brightness}%</span>
        </div>
        <div className="relative h-6 bg-black/15 dark:bg-black/40 rounded-full overflow-hidden flex items-center">
          <div
            className="absolute inset-y-0 left-0 bg-white dark:bg-white/90 rounded-full transition-[width] duration-75"
            style={{ width: `${brightness}%` }}
          />
          <FaSun className="relative z-10 ml-2.5 text-[11px] text-neutral-700 pointer-events-none" />
          <input
            type="range"
            min="35"
            max="100"
            value={brightness}
            onChange={(e) => setBrightness(Number(e.target.value))}
            aria-label="Display Brightness"
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
          />
        </div>
      </div>

      {/* Sound Volume */}
      <div className="bg-black/5 dark:bg-white/8 rounded-2xl p-3 mb-2.5 border border-black/5 dark:border-white/10">
        <div className="flex justify-between items-center mb-1.5">
          <span className="text-[11px] font-semibold opacity-80">Sound</span>
          <span className="text-[10px] opacity-55 tabular-nums">
            {isMuted ? 'Muted' : `${volume}%`}
          </span>
        </div>
        <div className="relative h-6 bg-black/15 dark:bg-black/40 rounded-full overflow-hidden flex items-center">
          <div
            className="absolute inset-y-0 left-0 bg-white dark:bg-white/90 rounded-full transition-[width] duration-75"
            style={{ width: `${isMuted ? 0 : volume}%` }}
          />
          <button
            type="button"
            onClick={() => setIsMuted(!isMuted)}
            aria-label="Toggle Mute"
            className="relative z-30 ml-2.5 text-[11px] text-neutral-700"
          >
            {isMuted || volume === 0 ? <FaVolumeMute /> : <FaVolumeUp />}
          </button>
          <input
            type="range"
            min="0"
            max="100"
            value={isMuted ? 0 : volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            aria-label="Sound Volume"
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
          />
        </div>
      </div>

      {/* Now Playing */}
      <div className="bg-black/5 dark:bg-white/8 rounded-2xl p-2.5 flex items-center justify-between gap-2 border border-black/5 dark:border-white/10">
        <button
          type="button"
          onClick={() => {
            openWindow('music', 'Music');
            setControlCenterOpen(false);
          }}
          className="flex items-center gap-2.5 min-w-0 text-left flex-1"
        >
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-[#ff5d78] to-[#fa243c] flex items-center justify-center text-white shrink-0 shadow-sm">
            <FaPlay className="text-xs ml-0.5" />
          </div>
          <div className="min-w-0">
            <div className="text-[12px] font-semibold truncate">{musicState.title}</div>
            <div className="text-[10px] opacity-60 truncate">{musicState.artist}</div>
          </div>
        </button>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => {
              openWindow('music', 'Music');
              dispatchMusicAction('toggle');
            }}
            aria-label={musicState.isPlaying ? 'Pause' : 'Play'}
            className="w-7 h-7 rounded-full hover:bg-black/10 dark:hover:bg-white/15 flex items-center justify-center text-xs transition-colors"
          >
            {musicState.isPlaying ? <FaPause /> : <FaPlay className="ml-0.5" />}
          </button>
          <button
            type="button"
            onClick={() => {
              openWindow('music', 'Music');
              dispatchMusicAction('next');
            }}
            aria-label="Next Track"
            className="w-7 h-7 rounded-full hover:bg-black/10 dark:hover:bg-white/15 flex items-center justify-center text-xs transition-colors"
          >
            <FaStepForward />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ControlCenter;
