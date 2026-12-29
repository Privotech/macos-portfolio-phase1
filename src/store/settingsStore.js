import { create } from 'zustand';

const STORAGE_KEY = 'privotech_macos_settings_v2';

export const ACCENT_COLORS = {
  blue: '#0a84ff',
  purple: '#bf5af2',
  pink: '#ff375f',
  red: '#ff453a',
  orange: '#ff9f0a',
  yellow: '#ffd60a',
  green: '#30d158',
  graphite: '#8e8e93',
};

const defaultState = {
  wallpaper: 'sequoia',
  theme: 'dark',
  accentColor: 'blue',
  animationsEnabled: true,
  dockMagnification: true,
  autoHideDock: false,
  dockSize: 52,
  brightness: 100,
  volume: 70,
  isMuted: false,
  wifiEnabled: true,
  bluetoothEnabled: true,
  airdropEnabled: true,
  focusEnabled: false,
  showDesktopWidgets: true,
  showNotch: true,
};

function loadInitialSettings() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState;
    const parsed = JSON.parse(raw);
    return { ...defaultState, ...parsed };
  } catch {
    return defaultState;
  }
}

function persistSettings(state) {
  try {
    const keys = Object.keys(defaultState);
    const toSave = {};
    keys.forEach((k) => {
      toSave[k] = state[k];
    });
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
  } catch {
    // ignore storage errors
  }
}

function applyThemeToDOM(theme, accentColor) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
    root.classList.remove('light');
  } else {
    root.classList.remove('dark');
    root.classList.add('light');
  }
  root.style.setProperty('--macos-accent', ACCENT_COLORS[accentColor] || ACCENT_COLORS.blue);
}

const initial = typeof window !== 'undefined' ? loadInitialSettings() : defaultState;
if (typeof window !== 'undefined') {
  applyThemeToDOM(initial.theme, initial.accentColor);
}

export const useSettingsStore = create((set, get) => ({
  ...initial,

  setWallpaper: (wallpaper) => {
    set({ wallpaper });
    persistSettings(get());
  },
  setTheme: (theme) => {
    set({ theme });
    applyThemeToDOM(theme, get().accentColor);
    persistSettings(get());
  },
  toggleTheme: () => {
    const next = get().theme === 'dark' ? 'light' : 'dark';
    get().setTheme(next);
  },
  setAccentColor: (accentColor) => {
    set({ accentColor });
    applyThemeToDOM(get().theme, accentColor);
    persistSettings(get());
  },
  setAnimationsEnabled: (animationsEnabled) => {
    set({ animationsEnabled });
    persistSettings(get());
  },
  setDockMagnification: (dockMagnification) => {
    set({ dockMagnification });
    persistSettings(get());
  },
  setAutoHideDock: (autoHideDock) => {
    set({ autoHideDock });
    persistSettings(get());
  },
  setDockSize: (dockSize) => {
    set({ dockSize });
    persistSettings(get());
  },
  setBrightness: (brightness) => {
    set({ brightness: Math.max(35, Math.min(100, brightness)) });
    persistSettings(get());
  },
  setVolume: (volume) => {
    const clamped = Math.max(0, Math.min(100, volume));
    set({ volume: clamped, isMuted: clamped === 0 });
    persistSettings(get());
  },
  setIsMuted: (isMuted) => {
    set({ isMuted });
    persistSettings(get());
  },
  setWifiEnabled: (wifiEnabled) => {
    set({ wifiEnabled });
    persistSettings(get());
  },
  setBluetoothEnabled: (bluetoothEnabled) => {
    set({ bluetoothEnabled });
    persistSettings(get());
  },
  setAirdropEnabled: (airdropEnabled) => {
    set({ airdropEnabled });
    persistSettings(get());
  },
  setFocusEnabled: (focusEnabled) => {
    set({ focusEnabled });
    persistSettings(get());
  },
  setShowDesktopWidgets: (showDesktopWidgets) => {
    set({ showDesktopWidgets });
    persistSettings(get());
  },
  setShowNotch: (showNotch) => {
    set({ showNotch });
    persistSettings(get());
  },
}));
