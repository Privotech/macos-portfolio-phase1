import { create } from 'zustand';

const APP_WINDOW_DEFAULTS = {
  finder: { width: 900, height: 550 },
  safari: { width: 980, height: 610 },
  vscode: { width: 980, height: 600 },
  terminal: { width: 700, height: 440 },
  settings: { width: 840, height: 560 },
  messages: { width: 780, height: 520 },
  mail: { width: 950, height: 560 },
  notes: { width: 840, height: 520 },
  calendar: { width: 860, height: 570 },
  calculator: { width: 292, height: 452, noResize: true },
  music: { width: 860, height: 540 },
  about: { width: 740, height: 500 },
  projects: { width: 900, height: 580 },
  skills: { width: 780, height: 540 },
  resume: { width: 840, height: 600 },
  contact: { width: 800, height: 520 },
  'about-mac': { width: 500, height: 380, noResize: true },
};

function getInitialPosition(id, existingCount) {
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 760;
  const usableH = Math.max(320, vh - 28 - 84);
  const def = APP_WINDOW_DEFAULTS[id] || { width: 780, height: 500 };
  const w = Math.min(def.width, vw - 24);
  const h = Math.min(def.height, usableH - 16);
  const offset = (existingCount % 6) * 28;
  const x = Math.max(12, Math.min(vw - w - 12, Math.round((vw - w) / 2 - 40 + offset)));
  const y = Math.max(10, Math.min(usableH - h - 4, Math.round((usableH - h) / 2 - 14 + offset)));
  return { x, y, width: w, height: h };
}

function getNextActiveWindowId(windows) {
  const visible = windows.filter((w) => !w.isMinimized);
  if (visible.length === 0) return null;
  return visible.reduce((top, curr) => (curr.zIndex > top.zIndex ? curr : top)).id;
}

export const useWindowStore = create((set, get) => ({
  windows: [],
  activeWindowId: null,
  highestZIndex: 20,

  openWindow: (id, title) => {
    const { windows, highestZIndex } = get();
    const existing = windows.find((w) => w.id === id);
    const nextZ = highestZIndex + 1;

    if (existing) {
      set({
        windows: windows.map((w) =>
          w.id === id ? { ...w, isMinimized: false, zIndex: nextZ } : w,
        ),
        activeWindowId: id,
        highestZIndex: nextZ,
      });
      return;
    }

    const pos = getInitialPosition(id, windows.length);
    const def = APP_WINDOW_DEFAULTS[id] || {};
    set({
      windows: [
        ...windows,
        {
          id,
          title,
          isMinimized: false,
          isMaximized: false,
          tiled: null,
          zIndex: nextZ,
          x: pos.x,
          y: pos.y,
          width: pos.width,
          height: pos.height,
          noResize: Boolean(def.noResize),
        },
      ],
      activeWindowId: id,
      highestZIndex: nextZ,
    });
  },

  closeWindow: (id) => {
    set((state) => {
      const remaining = state.windows.filter((w) => w.id !== id);
      return {
        windows: remaining,
        activeWindowId:
          state.activeWindowId === id ? getNextActiveWindowId(remaining) : state.activeWindowId,
      };
    });
  },

  minimizeWindow: (id) => {
    set((state) => {
      const updated = state.windows.map((w) =>
        w.id === id ? { ...w, isMinimized: true } : w,
      );
      return {
        windows: updated,
        activeWindowId:
          state.activeWindowId === id ? getNextActiveWindowId(updated) : state.activeWindowId,
      };
    });
  },

  maximizeWindow: (id) => {
    set((state) => ({
      windows: state.windows.map((w) =>
        w.id === id
          ? { ...w, isMaximized: !w.isMaximized, tiled: null, isMinimized: false }
          : w,
      ),
      activeWindowId: id,
    }));
  },

  centerWindow: (id) => {
    const win = get().windows.find((w) => w.id === id);
    if (!win) return;
    const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
    const vh = typeof window !== 'undefined' ? window.innerHeight : 760;
    const usableH = Math.max(320, vh - 28 - 84);
    const x = Math.max(8, Math.round((vw - win.width) / 2));
    const y = Math.max(8, Math.round((usableH - win.height) / 2));
    set((state) => ({
      windows: state.windows.map((w) =>
        w.id === id ? { ...w, x, y, isMaximized: false, tiled: null, isMinimized: false } : w,
      ),
      activeWindowId: id,
    }));
  },

  tileWindow: (id, side) => {
    const { highestZIndex } = get();
    const nextZ = highestZIndex + 1;
    set((state) => ({
      windows: state.windows.map((w) =>
        w.id === id
          ? {
              ...w,
              isMinimized: false,
              isMaximized: side === 'top',
              tiled: side === 'top' ? null : w.tiled === side ? null : side,
              zIndex: nextZ,
            }
          : w,
      ),
      activeWindowId: id,
      highestZIndex: nextZ,
    }));
  },

  focusWindow: (id) => {
    const { windows, activeWindowId, highestZIndex } = get();
    if (activeWindowId === id) return;
    const target = windows.find((w) => w.id === id);
    if (!target) return;
    const nextZ = highestZIndex + 1;
    set({
      windows: windows.map((w) => (w.id === id ? { ...w, zIndex: nextZ, isMinimized: false } : w)),
      activeWindowId: id,
      highestZIndex: nextZ,
    });
  },

  updateWindowBounds: (id, bounds) => {
    set((state) => ({
      windows: state.windows.map((w) => (w.id === id ? { ...w, ...bounds } : w)),
    }));
  },

  minimizeAll: () => {
    set((state) => ({
      windows: state.windows.map((w) => ({ ...w, isMinimized: true })),
      activeWindowId: null,
    }));
  },

  closeAll: () => {
    set({ windows: [], activeWindowId: null });
  },
}));
