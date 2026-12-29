import { create } from 'zustand';
import { WALLPAPERS, ALBUM_ART } from '../data/wallpapers';

const STORAGE_KEY = 'privotech_macos_vfs_v1';
export const HOME_DIR = '/Users/privotech';
export const TRASH_DIR = '/Users/privotech/.Trash';
export const DESKTOP_DIR = '/Users/privotech/Desktop';

export function normalizePath(inputPath, cwd = HOME_DIR) {
  if (!inputPath || inputPath === '~') return HOME_DIR;
  let expanded = inputPath;
  if (expanded.startsWith('~/')) {
    expanded = HOME_DIR + expanded.slice(1);
  } else if (!expanded.startsWith('/')) {
    expanded = (cwd === '/' ? '' : cwd) + '/' + expanded;
  }

  const parts = expanded.split('/');
  const resolved = [];
  for (const part of parts) {
    if (!part || part === '.') continue;
    if (part === '..') {
      resolved.pop();
    } else {
      resolved.push(part);
    }
  }
  return '/' + resolved.join('/');
}

export function parentPath(p) {
  const norm = normalizePath(p, '/');
  if (norm === '/') return '/';
  const idx = norm.lastIndexOf('/');
  return idx <= 0 ? '/' : norm.slice(0, idx);
}

export function baseName(p) {
  const norm = normalizePath(p, '/');
  if (norm === '/') return '/';
  return norm.slice(norm.lastIndexOf('/') + 1);
}

function makeFile(content, meta = {}) {
  return {
    type: 'file',
    content,
    modified: meta.modified || Date.now(),
    mime: meta.mime || 'text/plain',
    ...meta,
  };
}

function makeDir(children = {}, meta = {}) {
  return {
    type: 'dir',
    children,
    modified: meta.modified || Date.now(),
  };
}

function buildInitialTree() {
  const wallpaperFiles = {};
  WALLPAPERS.filter((w) => w.src).forEach((w) => {
    wallpaperFiles[`${w.name}.jpg`] = makeFile(w.src, {
      mime: 'image/jpeg',
      wallpaperId: w.id,
      desc: `${w.name} Wallpaper`,
    });
  });
  wallpaperFiles['Coding Desk.jpg'] = makeFile(ALBUM_ART.lofiDesk, {
    mime: 'image/jpeg',
    desc: 'Late Night Workspace',
  });

  return makeDir({
    Applications: makeDir({
      'Finder.app': makeFile('finder', { mime: 'app', appId: 'finder' }),
      'Safari.app': makeFile('safari', { mime: 'app', appId: 'safari' }),
      'Messages.app': makeFile('messages', { mime: 'app', appId: 'messages' }),
      'Mail.app': makeFile('mail', { mime: 'app', appId: 'mail' }),
      'Calendar.app': makeFile('calendar', { mime: 'app', appId: 'calendar' }),
      'Notes.app': makeFile('notes', { mime: 'app', appId: 'notes' }),
      'Music.app': makeFile('music', { mime: 'app', appId: 'music' }),
      'Visual Studio Code.app': makeFile('vscode', { mime: 'app', appId: 'vscode' }),
      'Terminal.app': makeFile('terminal', { mime: 'app', appId: 'terminal' }),
      'Calculator.app': makeFile('calculator', { mime: 'app', appId: 'calculator' }),
      'System Settings.app': makeFile('settings', { mime: 'app', appId: 'settings' }),
    }),
    Users: makeDir({
      privotech: makeDir({
        Desktop: makeDir({
          'README.txt': makeFile(
            'Welcome to MacBook Pro OS (macOS Sequoia 15.4)\n\nThis Desktop is synced live with Finder, Terminal, and VS Code.\nTry running `mkdir ~/Desktop/Demo` in Terminal to watch it appear here instantly!\n',
          ),
        }),
        Documents: makeDir({
          'bio.txt': makeFile(
            "Hi! I'm Privotech, a Software Engineer & UI Designer focused on building responsive, tactile web applications with clean system architecture.\n",
          ),
          'skills.json': makeFile(
            '{\n  "frontend": ["React", "TypeScript", "Tailwind CSS", "Framer Motion"],\n  "backend": ["Node.js", "Python", "PostgreSQL", "GraphQL"],\n  "design": ["Figma", "Design Systems", "Motion Design"]\n}\n',
          ),
          portfolio: makeDir({
            'App.jsx': makeFile(
              "import React from 'react';\nimport Desktop from './pages/Desktop';\n\nexport default function App() {\n  return <Desktop />;\n}\n",
            ),
            'index.css': makeFile(
              ":root {\n  --macos-accent: #0a84ff;\n  --macos-bg: #1c1c1e;\n}\n\nbody {\n  font-family: -apple-system, BlinkMacSystemFont, sans-serif;\n}\n",
            ),
            'utils.js': makeFile(
              "export const clamp = (val, min, max) => Math.min(Math.max(val, min), max);\n\nexport const formatTime = (date) =>\n  date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });\n",
            ),
            'README.md': makeFile(
              '# Privotech Portfolio OS\n\nInteractive MacBook Pro operating system built with React, Tailwind CSS, Framer Motion, and Zustand.\n',
            ),
          }),
        }),
        Downloads: makeDir({
          'Privotech_Resume.txt': makeFile(
            'PRIVOTECH — Software Engineer & UI Designer\nhello@privotech.dev · github.com/privotech · Remote / Global\n\nEXPERIENCE\n- Senior Frontend Developer @ Tech Solutions Inc. (2021 - Present)\n- Web Developer @ Creative Digital Agency (2018 - 2021)\n\nEDUCATION\n- B.S. Computer Science · University of Technology (2014 - 2018)\n',
          ),
        }),
        Pictures: makeDir({
          Wallpapers: makeDir(wallpaperFiles),
        }),
        Music: makeDir({
          'playlist.m3u': makeFile(
            '#EXTM3U\nMidnight Compiler - Chillhop Essentials\nCoastal Highway Dusk - Studio Analog\nNordic Silence - Fjord Audio\n',
          ),
        }),
        '.Trash': makeDir({}),
        '.zshrc': makeFile(
          '# macOS Sequoia Zsh Configuration\nexport USER=privotech\nexport HOME=/Users/privotech\nexport SHELL=/bin/zsh\nalias ll="ls -la"\n',
        ),
      }),
    }),
    etc: makeDir({
      hostname: makeFile('MacBook-Pro.local\n'),
      hosts: makeFile('127.0.0.1\tlocalhost\n255.255.255.255\tbroadcasthost\n::1\t\tlocalhost\n'),
    }),
    tmp: makeDir({}),
  });
}

function cloneTree(tree) {
  return JSON.parse(JSON.stringify(tree));
}

function loadTree() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return buildInitialTree();
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.type !== 'dir' || !parsed.children?.Users?.children?.privotech) {
      return buildInitialTree();
    }
    // Re-hydrate image URLs in Wallpapers in case asset hashes changed across builds
    const picDir = parsed.children.Users.children.privotech.children.Pictures;
    if (picDir?.children?.Wallpapers) {
      WALLPAPERS.filter((w) => w.src).forEach((w) => {
        picDir.children.Wallpapers.children[`${w.name}.jpg`] = makeFile(w.src, {
          mime: 'image/jpeg',
          wallpaperId: w.id,
          desc: `${w.name} Wallpaper`,
        });
      });
      picDir.children.Wallpapers.children['Coding Desk.jpg'] = makeFile(ALBUM_ART.lofiDesk, {
        mime: 'image/jpeg',
        desc: 'Late Night Workspace',
      });
    }
    return parsed;
  } catch {
    return buildInitialTree();
  }
}

function saveTree(tree) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tree));
  } catch {
    // ignore quota errors
  }
}

function getNodeInternal(tree, absPath) {
  const norm = normalizePath(absPath, '/');
  if (norm === '/') return tree;
  const parts = norm.split('/').filter(Boolean);
  let curr = tree;
  for (const part of parts) {
    if (!curr || curr.type !== 'dir' || !Object.prototype.hasOwnProperty.call(curr.children, part)) {
      return null;
    }
    curr = curr.children[part];
  }
  return curr;
}

export const useFSStore = create((set, get) => ({
  tree: typeof window !== 'undefined' ? loadTree() : buildInitialTree(),
  finderTargetPath: DESKTOP_DIR,
  vscodeTargetFile: null,
  clipboard: null, // { mode: 'copy' | 'cut', path: string }
  trashOriginMap: {}, // maps trash entry name -> original full path

  setFinderTargetPath: (path) => set({ finderTargetPath: normalizePath(path) }),
  setVSCodeTargetFile: (path) => set({ vscodeTargetFile: path ? normalizePath(path) : null }),
  setClipboard: (entry) => set({ clipboard: entry }),

  duplicate: (path, cwd = HOME_DIR) => {
    const abs = normalizePath(path, cwd);
    const parent = parentPath(abs);
    const origName = baseName(abs);
    const siblings = new Set((get().listDir(parent, '/') || []).map((i) => i.name));
    const dot = origName.lastIndexOf('.');
    const node = get().getNode(abs, '/');
    const isFile = node?.type === 'file';
    const stem = isFile && dot > 0 ? origName.slice(0, dot) : origName;
    const ext = isFile && dot > 0 ? origName.slice(dot) : '';
    let copyName = `${stem} copy${ext}`;
    let idx = 2;
    while (siblings.has(copyName)) {
      copyName = `${stem} copy ${idx++}${ext}`;
    }
    const target = `${parent === '/' ? '' : parent}/${copyName}`;
    return get().cp(abs, target, '/', true);
  },

  pasteClipboard: (destDir, cwd = HOME_DIR) => {
    const clip = get().clipboard;
    if (!clip) return { ok: false, error: 'Clipboard is empty' };
    const dirAbs = normalizePath(destDir, cwd);
    const srcName = baseName(clip.path);
    const siblings = new Set((get().listDir(dirAbs, '/') || []).map((i) => i.name));
    const node = get().getNode(clip.path, '/');
    if (!node) {
      set({ clipboard: null });
      return { ok: false, error: 'Source item no longer exists' };
    }
    let targetName = srcName;
    if (siblings.has(targetName)) {
      const dot = srcName.lastIndexOf('.');
      const stem = node.type === 'file' && dot > 0 ? srcName.slice(0, dot) : srcName;
      const ext = node.type === 'file' && dot > 0 ? srcName.slice(dot) : '';
      targetName = `${stem} copy${ext}`;
      let idx = 2;
      while (siblings.has(targetName)) {
        targetName = `${stem} copy ${idx++}${ext}`;
      }
    }
    const destAbs = `${dirAbs === '/' ? '' : dirAbs}/${targetName}`;
    if (clip.mode === 'cut') {
      const res = get().mv(clip.path, destAbs, '/');
      if (res.ok) set({ clipboard: null });
      return res;
    }
    return get().cp(clip.path, destAbs, '/', true);
  },

  getNode: (path, cwd = HOME_DIR) => {
    const abs = normalizePath(path, cwd);
    return getNodeInternal(get().tree, abs);
  },

  listDir: (path, cwd = HOME_DIR) => {
    const abs = normalizePath(path, cwd);
    const node = getNodeInternal(get().tree, abs);
    if (!node || node.type !== 'dir') return null;
    return Object.entries(node.children).map(([name, item]) => ({
      name,
      path: abs === '/' ? `/${name}` : `${abs}/${name}`,
      ...item,
    }));
  },

  readFile: (path, cwd = HOME_DIR) => {
    const abs = normalizePath(path, cwd);
    const node = getNodeInternal(get().tree, abs);
    if (!node || node.type !== 'file') return null;
    return node.content;
  },

  writeFile: (path, content, cwd = HOME_DIR, meta = {}) => {
    const abs = normalizePath(path, cwd);
    const parent = parentPath(abs);
    const name = baseName(abs);
    if (!name || name === '/') return { ok: false, error: 'Invalid path' };

    const next = cloneTree(get().tree);
    const pNode = getNodeInternal(next, parent);
    if (!pNode || pNode.type !== 'dir') {
      return { ok: false, error: `${parent}: No such directory` };
    }
    const existing = pNode.children[name];
    if (existing && existing.type === 'dir') {
      return { ok: false, error: `${name}: Is a directory` };
    }
    pNode.children[name] = {
      type: 'file',
      content: String(content),
      modified: Date.now(),
      mime: meta.mime || existing?.mime || (name.endsWith('.jpg') ? 'image/jpeg' : 'text/plain'),
      ...(existing || {}),
      ...meta,
    };
    pNode.children[name].content = String(content);
    pNode.children[name].modified = Date.now();
    pNode.modified = Date.now();
    saveTree(next);
    set({ tree: next });
    return { ok: true, path: abs };
  },

  appendFile: (path, content, cwd = HOME_DIR) => {
    const abs = normalizePath(path, cwd);
    const existing = get().readFile(abs);
    return get().writeFile(abs, (existing ?? '') + String(content), '/');
  },

  mkdir: (path, cwd = HOME_DIR, recursive = false) => {
    const abs = normalizePath(path, cwd);
    if (abs === '/') return { ok: false, error: 'File exists' };
    const next = cloneTree(get().tree);

    if (recursive) {
      const parts = abs.split('/').filter(Boolean);
      let curr = next;
      for (const part of parts) {
        if (!curr.children[part]) {
          curr.children[part] = makeDir({});
        } else if (curr.children[part].type !== 'dir') {
          return { ok: false, error: `${part}: Not a directory` };
        }
        curr = curr.children[part];
      }
      saveTree(next);
      set({ tree: next });
      return { ok: true, path: abs };
    }

    const parent = parentPath(abs);
    const name = baseName(abs);
    const pNode = getNodeInternal(next, parent);
    if (!pNode || pNode.type !== 'dir') {
      return { ok: false, error: `${parent}: No such file or directory` };
    }
    if (pNode.children[name]) {
      return { ok: false, error: `${name}: File exists` };
    }
    pNode.children[name] = makeDir({});
    pNode.modified = Date.now();
    saveTree(next);
    set({ tree: next });
    return { ok: true, path: abs };
  },

  touch: (path, cwd = HOME_DIR) => {
    const abs = normalizePath(path, cwd);
    const existing = get().getNode(abs, '/');
    if (existing) {
      if (existing.type === 'file') {
        return get().writeFile(abs, existing.content, '/');
      }
      return { ok: true, path: abs };
    }
    return get().writeFile(abs, '', '/');
  },

  rm: (path, cwd = HOME_DIR, recursive = false) => {
    const abs = normalizePath(path, cwd);
    if (abs === '/' || abs === HOME_DIR) {
      return { ok: false, error: `Refusing to remove protected path: ${abs}` };
    }
    const parent = parentPath(abs);
    const name = baseName(abs);
    const next = cloneTree(get().tree);
    const pNode = getNodeInternal(next, parent);
    if (!pNode || pNode.type !== 'dir' || !pNode.children[name]) {
      return { ok: false, error: `${path}: No such file or directory` };
    }
    if (pNode.children[name].type === 'dir' && !recursive) {
      return { ok: false, error: `${path}: is a directory` };
    }
    delete pNode.children[name];
    pNode.modified = Date.now();
    saveTree(next);
    set({ tree: next });
    return { ok: true };
  },

  mv: (src, dest, cwd = HOME_DIR) => {
    const srcAbs = normalizePath(src, cwd);
    let destAbs = normalizePath(dest, cwd);
    if (srcAbs === '/' || srcAbs === HOME_DIR) {
      return { ok: false, error: `Cannot move protected path: ${srcAbs}` };
    }
    const next = cloneTree(get().tree);
    const srcParent = getNodeInternal(next, parentPath(srcAbs));
    const srcName = baseName(srcAbs);
    if (!srcParent || !srcParent.children[srcName]) {
      return { ok: false, error: `mv: ${src}: No such file or directory` };
    }
    const existingDest = getNodeInternal(next, destAbs);
    if (existingDest && existingDest.type === 'dir') {
      destAbs = `${destAbs === '/' ? '' : destAbs}/${srcName}`;
    }
    const destParent = getNodeInternal(next, parentPath(destAbs));
    if (!destParent || destParent.type !== 'dir') {
      return { ok: false, error: `mv: ${dest}: No such directory` };
    }
    const node = srcParent.children[srcName];
    delete srcParent.children[srcName];
    destParent.children[baseName(destAbs)] = { ...node, modified: Date.now() };
    saveTree(next);
    set({ tree: next });
    return { ok: true, path: destAbs };
  },

  cp: (src, dest, cwd = HOME_DIR, recursive = false) => {
    const srcAbs = normalizePath(src, cwd);
    let destAbs = normalizePath(dest, cwd);
    const next = cloneTree(get().tree);
    const srcNode = getNodeInternal(next, srcAbs);
    if (!srcNode) return { ok: false, error: `cp: ${src}: No such file or directory` };
    if (srcNode.type === 'dir' && !recursive) {
      return { ok: false, error: `cp: ${src} is a directory (not copied).` };
    }
    const existingDest = getNodeInternal(next, destAbs);
    if (existingDest && existingDest.type === 'dir') {
      destAbs = `${destAbs === '/' ? '' : destAbs}/${baseName(srcAbs)}`;
    }
    const destParent = getNodeInternal(next, parentPath(destAbs));
    if (!destParent || destParent.type !== 'dir') {
      return { ok: false, error: `cp: ${dest}: No such directory` };
    }
    destParent.children[baseName(destAbs)] = { ...cloneTree(srcNode), modified: Date.now() };
    saveTree(next);
    set({ tree: next });
    return { ok: true, path: destAbs };
  },

  moveToTrash: (path, cwd = HOME_DIR) => {
    const abs = normalizePath(path, cwd);
    if (abs.startsWith(TRASH_DIR)) return get().rm(abs, '/', true);
    const name = baseName(abs);
    let trashName = name;
    const trashItems = get().listDir(TRASH_DIR, '/') || [];
    let counter = 2;
    while (trashItems.some((i) => i.name === trashName)) {
      trashName = `${name} ${counter++}`;
    }
    const res = get().mv(abs, `${TRASH_DIR}/${trashName}`, '/');
    if (res.ok) {
      set((s) => ({
        trashOriginMap: { ...s.trashOriginMap, [trashName]: abs },
      }));
    }
    return res;
  },

  restoreFromTrash: (trashName) => {
    const orig = get().trashOriginMap[trashName] || `${DESKTOP_DIR}/${trashName}`;
    const res = get().mv(`${TRASH_DIR}/${trashName}`, orig, '/');
    if (res.ok) {
      set((s) => {
        const nextMap = { ...s.trashOriginMap };
        delete nextMap[trashName];
        return { trashOriginMap: nextMap };
      });
    }
    return res;
  },

  emptyTrash: () => {
    const next = cloneTree(get().tree);
    const trash = getNodeInternal(next, TRASH_DIR);
    if (trash && trash.type === 'dir') {
      trash.children = {};
      trash.modified = Date.now();
    }
    saveTree(next);
    set({ tree: next, trashOriginMap: {} });
  },

  resetFilesystem: () => {
    const fresh = buildInitialTree();
    saveTree(fresh);
    set({ tree: fresh, trashOriginMap: {} });
  },
}));
