import { create } from 'zustand';

const FOLDERS_KEY = 'privotech_macos_folders_v1';

function loadFolders() {
  try {
    const raw = window.localStorage.getItem(FOLDERS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveFolders(folders) {
  try {
    window.localStorage.setItem(FOLDERS_KEY, JSON.stringify(folders));
  } catch {
    // ignore storage errors
  }
}

export const useOSStore = create((set, get) => ({
  isBooting: true,
  isLocked: false,
  isSleeping: false,
  spotlightOpen: false,
  launchpadOpen: false,
  controlCenterOpen: false,
  notificationCenterOpen: false,
  missionControlOpen: false,
  appSwitcherOpen: false,
  appSwitcherIndex: 0,
  activeMenu: null,
  statusPopover: null, // 'wifi' | 'battery' | null
  selectedDesktopIconId: null,
  contextMenu: null,
  dragSnapPreview: null, // 'left' | 'right' | 'top' | null
  notifications: [],
  notificationHistory: [
    {
      id: 'welcome-notif',
      title: 'macOS Sequoia',
      body: 'Tip: Drag a window to screen edges to tile it, or press ⌘K for Spotlight.',
      time: 'Now',
    },
  ],
  mailUnreadCount: 1,
  customFolders: typeof window !== 'undefined' ? loadFolders() : [],

  musicState: {
    isPlaying: false,
    trackIndex: 0,
    title: 'Midnight Compiler',
    artist: 'Chillhop Essentials',
    commandSeq: 0,
    pendingAction: null,
  },

  setBooting: (isBooting) => set({ isBooting }),
  setLocked: (isLocked) =>
    set({
      isLocked,
      spotlightOpen: false,
      launchpadOpen: false,
      controlCenterOpen: false,
      notificationCenterOpen: false,
      missionControlOpen: false,
      appSwitcherOpen: false,
      activeMenu: null,
      statusPopover: null,
      contextMenu: null,
    }),
  setSleeping: (isSleeping) =>
    set({
      isSleeping,
      controlCenterOpen: false,
      notificationCenterOpen: false,
      missionControlOpen: false,
      activeMenu: null,
      statusPopover: null,
      contextMenu: null,
    }),

  restartOS: () => {
    set({
      isBooting: true,
      isLocked: false,
      isSleeping: false,
      spotlightOpen: false,
      launchpadOpen: false,
      controlCenterOpen: false,
      notificationCenterOpen: false,
      missionControlOpen: false,
      appSwitcherOpen: false,
      activeMenu: null,
      statusPopover: null,
      contextMenu: null,
    });
  },

  setSpotlightOpen: (spotlightOpen) =>
    set({
      spotlightOpen,
      launchpadOpen: false,
      controlCenterOpen: false,
      notificationCenterOpen: false,
      missionControlOpen: false,
      activeMenu: null,
      statusPopover: null,
      contextMenu: null,
    }),
  setLaunchpadOpen: (launchpadOpen) =>
    set({
      launchpadOpen,
      spotlightOpen: false,
      controlCenterOpen: false,
      notificationCenterOpen: false,
      missionControlOpen: false,
      activeMenu: null,
      statusPopover: null,
      contextMenu: null,
    }),
  setControlCenterOpen: (controlCenterOpen) =>
    set({
      controlCenterOpen,
      spotlightOpen: false,
      notificationCenterOpen: false,
      missionControlOpen: false,
      activeMenu: null,
      statusPopover: null,
      contextMenu: null,
    }),
  setNotificationCenterOpen: (notificationCenterOpen) =>
    set({
      notificationCenterOpen,
      controlCenterOpen: false,
      spotlightOpen: false,
      missionControlOpen: false,
      activeMenu: null,
      statusPopover: null,
      contextMenu: null,
    }),
  setMissionControlOpen: (missionControlOpen) =>
    set({
      missionControlOpen,
      launchpadOpen: false,
      spotlightOpen: false,
      controlCenterOpen: false,
      notificationCenterOpen: false,
      activeMenu: null,
      statusPopover: null,
      contextMenu: null,
    }),
  setAppSwitcher: (appSwitcherOpen, appSwitcherIndex = 0) =>
    set({ appSwitcherOpen, appSwitcherIndex }),
  setActiveMenu: (activeMenu) =>
    set({
      activeMenu,
      controlCenterOpen: false,
      notificationCenterOpen: false,
      statusPopover: null,
      contextMenu: null,
    }),
  setStatusPopover: (statusPopover) =>
    set({
      statusPopover,
      controlCenterOpen: false,
      notificationCenterOpen: false,
      activeMenu: null,
      contextMenu: null,
    }),
  setSelectedDesktopIconId: (selectedDesktopIconId) => set({ selectedDesktopIconId }),
  setContextMenu: (contextMenu) =>
    set({
      contextMenu,
      activeMenu: null,
      controlCenterOpen: false,
      notificationCenterOpen: false,
      statusPopover: null,
    }),
  setDragSnapPreview: (dragSnapPreview) => set({ dragSnapPreview }),
  setMailUnreadCount: (mailUnreadCount) => set({ mailUnreadCount }),

  closeAllOverlays: () =>
    set({
      spotlightOpen: false,
      launchpadOpen: false,
      controlCenterOpen: false,
      notificationCenterOpen: false,
      missionControlOpen: false,
      appSwitcherOpen: false,
      activeMenu: null,
      statusPopover: null,
      contextMenu: null,
    }),

  pushNotification: (title, body) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const entry = {
      id,
      title,
      body,
      time: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
    };
    set((state) => ({
      notifications: [entry, ...state.notifications].slice(0, 3),
      notificationHistory: [entry, ...state.notificationHistory].slice(0, 12),
    }));
    setTimeout(() => {
      set((state) => ({
        notifications: state.notifications.filter((n) => n.id !== id),
      }));
    }, 3600);
  },

  dismissNotification: (id) => {
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    }));
  },

  clearNotificationHistory: () => set({ notificationHistory: [] }),

  addCustomFolder: (name) => {
    const existing = get().customFolders;
    const baseName = name || 'Untitled Folder';
    let finalName = baseName;
    let counter = 2;
    while (existing.some((f) => f.title === finalName)) {
      finalName = `${baseName} ${counter++}`;
    }
    const next = [...existing, { id: `folder-${Date.now()}`, title: finalName }];
    set({ customFolders: next });
    saveFolders(next);
    return finalName;
  },

  removeCustomFolder: (id) => {
    const next = get().customFolders.filter((f) => f.id !== id);
    set({ customFolders: next });
    saveFolders(next);
  },

  renameCustomFolder: (id, newTitle) => {
    const clean = newTitle.trim();
    if (!clean) return;
    const next = get().customFolders.map((f) => (f.id === id ? { ...f, title: clean } : f));
    set({ customFolders: next });
    saveFolders(next);
  },

  clearCustomFolders: () => {
    set({ customFolders: [] });
    saveFolders([]);
  },

  updateMusicState: (partial) =>
    set((state) => ({ musicState: { ...state.musicState, ...partial } })),

  dispatchMusicAction: (action) =>
    set((state) => ({
      musicState: {
        ...state.musicState,
        pendingAction: action,
        commandSeq: state.musicState.commandSeq + 1,
      },
    })),
}));
