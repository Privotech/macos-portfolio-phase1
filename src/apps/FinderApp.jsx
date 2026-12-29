import React, { useState, useMemo, useEffect } from 'react';
import {
  FaDesktop,
  FaFolder,
  FaFolderPlus,
  FaFileMedical,
  FaFileAlt,
  FaImage,
  FaChevronLeft,
  FaChevronRight,
  FaThLarge,
  FaList,
  FaSearch,
  FaAppStore,
  FaHome,
  FaMusic,
  FaTrashAlt,
  FaUndo,
  FaEdit,
} from 'react-icons/fa';
import { getAppById } from '../data/apps';
import {
  FILE_TEMPLATES,
  createFileFromTemplate,
  createFolderUnique,
  getTemplateMetaByName,
} from '../data/fileTemplates';
import FileTypeIcon from '../components/icons/FileTypeIcon';
import ContextMenu from '../components/desktop/ContextMenu';
import { useOSStore } from '../store/osStore';
import { useSettingsStore } from '../store/settingsStore';
import { useWindowStore } from '../store/windowStore';
import {
  useFSStore,
  HOME_DIR,
  DESKTOP_DIR,
  TRASH_DIR,
  normalizePath,
} from '../store/fsStore';

const SIDEBAR_ITEMS = [
  { label: 'Desktop', path: DESKTOP_DIR, icon: <FaDesktop className="text-[#0a84ff]" /> },
  { label: 'Applications', path: '/Applications', icon: <FaAppStore className="text-[#0a84ff]" /> },
  { label: 'Documents', path: `${HOME_DIR}/Documents`, icon: <FaFolder className="text-[#30b0c7]" /> },
  { label: 'Downloads', path: `${HOME_DIR}/Downloads`, icon: <FaFileAlt className="text-[#30d158]" /> },
  { label: 'Pictures', path: `${HOME_DIR}/Pictures/Wallpapers`, icon: <FaImage className="text-[#ff9f0a]" /> },
  { label: 'Music', path: `${HOME_DIR}/Music`, icon: <FaMusic className="text-[#ff375f]" /> },
  { label: 'Home', path: HOME_DIR, icon: <FaHome className="text-[#8e8e93]" /> },
  { label: 'Trash', path: TRASH_DIR, icon: <FaTrashAlt className="text-[#ff453a]" /> },
];

function formatBytes(node) {
  if (node.type === 'dir') {
    const count = Object.keys(node.children || {}).length;
    return `${count} item${count === 1 ? '' : 's'}`;
  }
  const len = (node.content || '').length;
  if (node.mime === 'app') return 'App';
  if (node.mime === 'image/jpeg') return 'Image';
  if (len < 1024) return `${len} B`;
  return `${(len / 1024).toFixed(1)} KB`;
}

function formatMod(ts) {
  if (!ts) return '—';
  return new Date(ts).toLocaleDateString([], { month: 'short', day: 'numeric' });
}

const FinderApp = () => {
  const tree = useFSStore((s) => s.tree);
  const finderTargetPath = useFSStore((s) => s.finderTargetPath);
  const listDir = useFSStore((s) => s.listDir);
  const mv = useFSStore((s) => s.mv);
  const duplicate = useFSStore((s) => s.duplicate);
  const clipboard = useFSStore((s) => s.clipboard);
  const setClipboard = useFSStore((s) => s.setClipboard);
  const pasteClipboard = useFSStore((s) => s.pasteClipboard);
  const moveToTrash = useFSStore((s) => s.moveToTrash);
  const restoreFromTrash = useFSStore((s) => s.restoreFromTrash);
  const emptyTrash = useFSStore((s) => s.emptyTrash);
  const setVSCodeTargetFile = useFSStore((s) => s.setVSCodeTargetFile);

  const pushNotification = useOSStore((s) => s.pushNotification);
  const setWallpaper = useSettingsStore((s) => s.setWallpaper);
  const openWindow = useWindowStore((s) => s.openWindow);

  const [history, setHistory] = useState([finderTargetPath || DESKTOP_DIR]);
  const [historyIdx, setHistoryIdx] = useState(0);
  const [selectedPath, setSelectedPath] = useState(null);
  const [viewMode, setViewMode] = useState('grid');
  const [sortBy, setSortBy] = useState('name');
  const [search, setSearch] = useState('');
  const [renamingPath, setRenamingPath] = useState(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [menuState, setMenuState] = useState(null);
  const [newFileOpen, setNewFileOpen] = useState(false);

  const currentPath = history[historyIdx] || DESKTOP_DIR;
  const isTrashView = currentPath === TRASH_DIR;
  const isReadOnly = currentPath === '/Applications';

  const navigate = (targetPath) => {
    const abs = normalizePath(targetPath, '/');
    if (abs === currentPath) return;
    setHistory((prev) => {
      const next = prev.slice(0, historyIdx + 1);
      next.push(abs);
      setHistoryIdx(next.length - 1);
      return next;
    });
    setSelectedPath(null);
    setRenamingPath(null);
    setNewFileOpen(false);
  };

  useEffect(() => {
    if (finderTargetPath && finderTargetPath !== currentPath) {
      navigate(finderTargetPath);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finderTargetPath]);

  const currentItems = useMemo(() => {
    void tree;
    const raw = listDir(currentPath, '/') || [];
    const visible = raw.filter((it) => isTrashView || !it.name.startsWith('.'));
    const q = search.trim().toLowerCase();
    const filtered = q
      ? visible.filter((f) => f.name.toLowerCase().includes(q) || (f.desc || '').toLowerCase().includes(q))
      : visible;
    return filtered.sort((a, b) => {
      if (sortBy === 'date') return (b.modified || 0) - (a.modified || 0);
      if (sortBy === 'kind') {
        if (a.type !== b.type) return a.type === 'dir' ? -1 : 1;
        return getTemplateMetaByName(a.name).badge.localeCompare(getTemplateMetaByName(b.name).badge);
      }
      if (a.type !== b.type) return a.type === 'dir' ? -1 : 1;
      return a.name.localeCompare(b.name);
    });
  }, [tree, listDir, currentPath, isTrashView, search, sortBy]);

  const selectedFile = currentItems.find((i) => i.path === selectedPath) || null;

  const handleCreateFolder = () => {
    if (isTrashView || isReadOnly) return;
    const res = createFolderUnique(useFSStore.getState(), currentPath, 'Untitled Folder');
    if (res.ok) {
      setSelectedPath(res.path);
      setRenamingPath(res.path);
      setRenameDraft(res.name);
      pushNotification('Folder Created', `Added "${res.name}".`);
    }
  };

  const handleCreateFile = (templateId) => {
    if (isTrashView || isReadOnly) return;
    const res = createFileFromTemplate(useFSStore.getState(), currentPath, templateId);
    if (res.ok) {
      setSelectedPath(res.path);
      setRenamingPath(res.path);
      setRenameDraft(res.name);
      pushNotification('File Created', `Created "${res.name}".`);
    }
    setNewFileOpen(false);
  };

  const commitRename = () => {
    if (!renamingPath) return;
    const clean = renameDraft.trim().replace(/\//g, '');
    if (clean) {
      const target = `${currentPath}/${clean}`;
      if (target !== renamingPath) {
        const res = mv(renamingPath, target, '/');
        if (res.ok) setSelectedPath(res.path);
      }
    }
    setRenamingPath(null);
  };

  const handleOpenItem = (item) => {
    if (item.type === 'dir') {
      navigate(item.path);
    } else if (item.mime === 'app' && item.appId) {
      openWindow(item.appId, item.name.replace(/\.app$/, ''));
    } else if (item.wallpaperId) {
      setWallpaper(item.wallpaperId);
      pushNotification('Wallpaper Updated', `Set desktop to ${item.desc || item.name}.`);
    } else if (item.mime === 'image/jpeg') {
      setSelectedPath(item.path);
    } else {
      setVSCodeTargetFile(item.path);
      openWindow('vscode', 'VS Code');
    }
  };

  const openBlankContextMenu = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const items = [];
    if (isTrashView) {
      items.push({
        label: 'Empty Trash',
        danger: true,
        disabled: currentItems.length === 0,
        onClick: () => {
          emptyTrash();
          setSelectedPath(null);
          pushNotification('Trash Emptied', 'Removed all items from Trash.');
        },
      });
    } else if (!isReadOnly) {
      items.push({ label: 'New Folder', onClick: handleCreateFolder });
      items.push({
        label: 'New File',
        submenu: FILE_TEMPLATES.map((tpl) => ({
          label: tpl.label,
          hint: tpl.ext,
          badge: tpl.badge,
          badgeColor: tpl.color,
          onClick: () => handleCreateFile(tpl.id),
        })),
      });
      items.push({
        label: clipboard ? `Paste "${clipboard.path.split('/').pop()}"` : 'Paste Item',
        disabled: !clipboard,
        onClick: () => {
          const res = pasteClipboard(currentPath, '/');
          if (res.ok) pushNotification('Pasted', `Added "${res.path.split('/').pop()}".`);
        },
      });
      items.push({ type: 'divider' });
    }
    items.push({
      label: 'View',
      submenu: [
        { label: viewMode === 'grid' ? '✓ As Icons' : 'As Icons', onClick: () => setViewMode('grid') },
        { label: viewMode === 'list' ? '✓ As List' : 'As List', onClick: () => setViewMode('list') },
      ],
    });
    items.push({
      label: 'Sort By',
      submenu: [
        { label: sortBy === 'name' ? '✓ Name' : 'Name', onClick: () => setSortBy('name') },
        { label: sortBy === 'kind' ? '✓ Kind' : 'Kind', onClick: () => setSortBy('kind') },
        { label: sortBy === 'date' ? '✓ Date Modified' : 'Date Modified', onClick: () => setSortBy('date') },
      ],
    });
    items.push({ type: 'divider' });
    items.push({ label: 'Open Terminal', onClick: () => openWindow('terminal', 'Terminal') });
    setMenuState({ x: e.clientX, y: e.clientY, items });
  };

  const openItemContextMenu = (e, item) => {
    e.preventDefault();
    e.stopPropagation();
    setSelectedPath(item.path);
    const items = [];

    if (isTrashView) {
      items.push({
        label: 'Put Back',
        onClick: () => {
          restoreFromTrash(item.name);
          setSelectedPath(null);
          pushNotification('Put Back', `Restored "${item.name}".`);
        },
      });
      items.push({ type: 'divider' });
      items.push({
        label: 'Delete Permanently',
        danger: true,
        onClick: () => {
          moveToTrash(item.path, '/');
          setSelectedPath(null);
        },
      });
    } else {
      items.push({
        label: item.type === 'dir' ? 'Open Folder' : item.mime === 'app' ? 'Launch App' : 'Open in VS Code',
        onClick: () => handleOpenItem(item),
      });
      if (item.wallpaperId) {
        items.push({
          label: 'Set Desktop Picture',
          onClick: () => {
            setWallpaper(item.wallpaperId);
            pushNotification('Wallpaper Updated', `Set desktop to ${item.desc || item.name}.`);
          },
        });
      }
      if (!isReadOnly) {
        items.push({ type: 'divider' });
        items.push({
          label: 'Rename',
          onClick: () => {
            setRenamingPath(item.path);
            setRenameDraft(item.name);
          },
        });
        items.push({
          label: 'Duplicate',
          onClick: () => {
            const res = duplicate(item.path, '/');
            if (res.ok) {
              setSelectedPath(res.path);
              pushNotification('Duplicated', `Created "${res.path.split('/').pop()}".`);
            }
          },
        });
        items.push({
          label: 'Copy',
          onClick: () => {
            setClipboard({ mode: 'copy', path: item.path });
            pushNotification('Copied', `"${item.name}" ready to paste.`);
          },
        });
        items.push({
          label: 'Cut',
          onClick: () => {
            setClipboard({ mode: 'cut', path: item.path });
            pushNotification('Cut', `"${item.name}" ready to move.`);
          },
        });
        items.push({
          label: 'Copy Path',
          onClick: () => {
            try {
              navigator.clipboard?.writeText(item.path);
            } catch {
              // ignore
            }
            pushNotification('Path Copied', item.path);
          },
        });
        items.push({ type: 'divider' });
        items.push({
          label: 'Move to Trash',
          danger: true,
          onClick: () => {
            moveToTrash(item.path, '/');
            setSelectedPath(null);
            pushNotification('Moved to Trash', `Moved "${item.name}" to Trash.`);
          },
        });
      }
    }
    setMenuState({ x: e.clientX, y: e.clientY, items });
  };

  const breadcrumbs = useMemo(() => {
    const parts = currentPath.split('/').filter(Boolean);
    const list = [{ label: 'Macintosh HD', path: '/' }];
    let acc = '';
    parts.forEach((p) => {
      acc += `/${p}`;
      list.push({ label: p === '.Trash' ? 'Trash' : p, path: acc });
    });
    return list;
  }, [currentPath]);

  const trashCount = (listDir(TRASH_DIR, '/') || []).length;

  return (
    <div
      className="w-full h-full flex bg-white dark:bg-[#1e1e20] text-[#1d1d1f] dark:text-[#f5f5f7] overflow-hidden relative"
      onClick={() => setNewFileOpen(false)}
    >
      {/* Sidebar */}
      <div className="w-44 sm:w-48 bg-[#ececef] dark:bg-[#252528] border-r border-black/10 dark:border-white/10 p-2.5 flex flex-col gap-0.5 shrink-0 overflow-y-auto scrollbar-macos">
        <div className="px-2.5 py-1.5 text-[11px] font-semibold opacity-45">Favorites</div>
        {SIDEBAR_ITEMS.map((section) => {
          const active = currentPath === section.path;
          return (
            <button
              key={section.path}
              type="button"
              onClick={() => navigate(section.path)}
              className={`px-2.5 py-1.5 text-[13px] font-medium flex items-center gap-2.5 rounded-lg transition-colors ${
                active ? 'bg-[var(--macos-accent)] text-white' : 'hover:bg-black/5 dark:hover:bg-white/10'
              }`}
            >
              <span className={active ? 'text-white' : ''}>{section.icon}</span>
              <span className="truncate flex-1 text-left">{section.label}</span>
              {section.path === TRASH_DIR && trashCount > 0 && (
                <span className={`text-[10px] tabular-nums ${active ? 'text-white/90' : 'opacity-55'}`}>
                  {trashCount}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Toolbar */}
        <div className="h-12 border-b border-black/10 dark:border-white/10 flex items-center justify-between px-4 bg-[#fafafa] dark:bg-white/[0.03] gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex items-center gap-0.5">
              <button
                type="button"
                disabled={historyIdx === 0}
                onClick={() => { setHistoryIdx((i) => Math.max(0, i - 1)); setSelectedPath(null); }}
                aria-label="Back"
                className="p-1.5 rounded-md hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-30"
              >
                <FaChevronLeft className="text-xs" />
              </button>
              <button
                type="button"
                disabled={historyIdx >= history.length - 1}
                onClick={() => { setHistoryIdx((i) => Math.min(history.length - 1, i + 1)); setSelectedPath(null); }}
                aria-label="Forward"
                className="p-1.5 rounded-md hover:bg-black/5 dark:hover:bg-white/10 disabled:opacity-30"
              >
                <FaChevronRight className="text-xs" />
              </button>
            </div>
            <span className="text-[13px] font-semibold truncate">
              {breadcrumbs[breadcrumbs.length - 1]?.label}
            </span>
          </div>

          <div className="flex items-center gap-1.5 relative">
            {isTrashView ? (
              <button
                type="button"
                disabled={trashCount === 0}
                onClick={() => {
                  emptyTrash();
                  setSelectedPath(null);
                  pushNotification('Trash Emptied', 'Removed all items from Trash.');
                }}
                className="px-2.5 py-1 rounded-md text-[11px] font-medium bg-[#ff453a]/15 text-[#ff453a] hover:bg-[#ff453a]/25 disabled:opacity-35 transition-colors"
              >
                Empty Trash
              </button>
            ) : !isReadOnly ? (
              <>
                <button
                  type="button"
                  title="New Folder"
                  onClick={handleCreateFolder}
                  className="p-1.5 rounded-md hover:bg-black/8 dark:hover:bg-white/10 text-xs opacity-75 hover:opacity-100"
                >
                  <FaFolderPlus />
                </button>
                <div className="relative">
                  <button
                    type="button"
                    title="New File (choose type)"
                    onClick={(e) => {
                      e.stopPropagation();
                      setNewFileOpen((v) => !v);
                    }}
                    className="px-2 py-1 rounded-md hover:bg-black/8 dark:hover:bg-white/10 text-[11px] font-medium flex items-center gap-1 opacity-85 hover:opacity-100"
                  >
                    <FaFileMedical /> <span className="hidden md:inline">New File ▾</span>
                  </button>
                  {newFileOpen && (
                    <div
                      onClick={(e) => e.stopPropagation()}
                      className="absolute right-0 top-full mt-1.5 w-52 max-h-72 overflow-y-auto scrollbar-macos glass-popover rounded-xl p-1.5 z-40 shadow-2xl text-[12px]"
                    >
                      {FILE_TEMPLATES.map((tpl) => (
                        <button
                          key={tpl.id}
                          type="button"
                          onClick={() => handleCreateFile(tpl.id)}
                          className="w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg hover:bg-[var(--macos-accent)] hover:text-white transition-colors"
                        >
                          <span className="flex items-center gap-2 truncate">
                            <span
                              className="inline-flex items-center justify-center min-w-[30px] px-1 py-0.5 rounded text-[8px] font-bold text-white leading-none"
                              style={{ backgroundColor: tpl.color }}
                            >
                              {tpl.badge}
                            </span>
                            <span className="truncate">{tpl.label}</span>
                          </span>
                          <span className="text-[10px] opacity-55">{tpl.ext}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </>
            ) : null}

            <div className="hidden sm:flex items-center bg-black/5 dark:bg-white/10 rounded-lg p-0.5 ml-1">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Grid View"
                className={`p-1.5 rounded-md text-xs ${viewMode === 'grid' ? 'bg-white dark:bg-white/20 shadow-sm' : 'opacity-60'}`}
              >
                <FaThLarge />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                aria-label="List View"
                className={`p-1.5 rounded-md text-xs ${viewMode === 'list' ? 'bg-white dark:bg-white/20 shadow-sm' : 'opacity-60'}`}
              >
                <FaList />
              </button>
            </div>

            <div className="flex items-center gap-1.5 bg-black/5 dark:bg-black/25 rounded-lg px-2.5 py-1 border border-black/5 dark:border-white/10 w-28 sm:w-36">
              <FaSearch className="text-[10px] opacity-45 shrink-0" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search"
                className="bg-transparent outline-none text-[12px] w-full"
              />
            </div>
          </div>
        </div>

        <div className="flex-1 flex overflow-hidden">
          <div
            className="flex-1 overflow-y-auto p-5 scrollbar-macos"
            onClick={() => setSelectedPath(null)}
            onContextMenu={openBlankContextMenu}
          >
            {currentItems.length === 0 ? (
              <div className="w-full h-full flex flex-col items-center justify-center opacity-40 text-sm">
                <FaFolder className="text-4xl mb-2" />
                <span>
                  {isTrashView ? 'Trash is empty' : 'Right-click to create a folder or any file type'}
                </span>
              </div>
            ) : viewMode === 'grid' ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 content-start">
                {currentItems.map((item) => {
                  const isSelected = selectedPath === item.path;
                  const appMeta = item.appId ? getAppById(item.appId) : null;
                  return (
                    <div
                      key={item.path}
                      onClick={(e) => { e.stopPropagation(); setSelectedPath(item.path); }}
                      onDoubleClick={(e) => { e.stopPropagation(); handleOpenItem(item); }}
                      onContextMenu={(e) => openItemContextMenu(e, item)}
                      className={`flex flex-col items-center gap-2 p-3 rounded-xl cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-[var(--macos-accent)]/15 ring-1 ring-[var(--macos-accent)]/40'
                          : 'hover:bg-black/5 dark:hover:bg-white/5'
                      }`}
                    >
                      {appMeta?.icon ? (
                        <div className="w-14 h-14">{appMeta.icon}</div>
                      ) : item.mime === 'image/jpeg' ? (
                        <img
                          src={item.content}
                          alt={item.name}
                          referrerPolicy="no-referrer"
                          className="w-16 h-12 object-cover rounded-lg shadow border border-black/10 dark:border-white/15"
                        />
                      ) : item.type === 'dir' ? (
                        <FaFolder className="text-5xl text-[#47a8ff] drop-shadow-sm" />
                      ) : (
                        <FileTypeIcon name={item.name} size="md" />
                      )}

                      {renamingPath === item.path ? (
                        <input
                          type="text"
                          value={renameDraft}
                          autoFocus
                          onChange={(e) => setRenameDraft(e.target.value)}
                          onBlur={commitRename}
                          onClick={(e) => e.stopPropagation()}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') commitRename();
                            if (e.key === 'Escape') setRenamingPath(null);
                          }}
                          className="w-full text-center text-[12px] px-1 py-0.5 rounded bg-white dark:bg-black/40 border border-[var(--macos-accent)] outline-none"
                        />
                      ) : (
                        <span
                          className={`text-[12px] font-medium px-2 py-0.5 rounded truncate max-w-full ${
                            isSelected ? 'bg-[var(--macos-accent)] text-white' : ''
                          }`}
                        >
                          {item.name}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="divide-y divide-black/5 dark:divide-white/5">
                <div className="grid grid-cols-[1fr_90px_80px] px-3 py-1.5 text-[11px] font-semibold opacity-50">
                  <span>Name</span>
                  <span>Modified</span>
                  <span className="text-right">Size</span>
                </div>
                {currentItems.map((item) => {
                  const isSelected = selectedPath === item.path;
                  return (
                    <div
                      key={item.path}
                      onClick={(e) => { e.stopPropagation(); setSelectedPath(item.path); }}
                      onDoubleClick={(e) => { e.stopPropagation(); handleOpenItem(item); }}
                      onContextMenu={(e) => openItemContextMenu(e, item)}
                      className={`w-full grid grid-cols-[1fr_90px_80px] px-3 py-2 text-[12px] rounded-lg items-center text-left cursor-pointer transition-colors ${
                        isSelected
                          ? 'bg-[var(--macos-accent)] text-white'
                          : 'hover:bg-black/5 dark:hover:bg-white/5'
                      }`}
                    >
                      <span className="flex items-center gap-2 truncate font-medium">
                        {item.type === 'dir' ? (
                          <FaFolder className={isSelected ? 'text-white' : 'text-[#47a8ff]'} />
                        ) : (
                          <FileTypeIcon name={item.name} size="sm" />
                        )}
                        <span className="truncate">{item.name}</span>
                      </span>
                      <span className="opacity-70">{formatMod(item.modified)}</span>
                      <span className="opacity-70 text-right tabular-nums">{formatBytes(item)}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Preview Inspector */}
          {selectedFile && (
            <div className="w-60 bg-[#fafafa] dark:bg-white/[0.03] border-l border-black/10 dark:border-white/10 p-4 flex flex-col shrink-0 overflow-y-auto scrollbar-macos">
              {selectedFile.mime === 'image/jpeg' ? (
                <img
                  src={selectedFile.content}
                  alt={selectedFile.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-32 object-cover rounded-xl shadow mb-4 border border-black/10 dark:border-white/15"
                />
              ) : selectedFile.appId && getAppById(selectedFile.appId)?.icon ? (
                <div className="w-16 h-16 mx-auto mb-4">{getAppById(selectedFile.appId).icon}</div>
              ) : selectedFile.type === 'dir' ? (
                <div className="w-full h-24 rounded-xl bg-black/5 dark:bg-white/10 flex items-center justify-center mb-4">
                  <FaFolder className="text-5xl text-[#47a8ff]" />
                </div>
              ) : (
                <div className="w-full h-24 rounded-xl bg-black/5 dark:bg-white/10 flex items-center justify-center mb-4">
                  <FileTypeIcon name={selectedFile.name} size="lg" />
                </div>
              )}

              <h3 className="text-[14px] font-semibold truncate">{selectedFile.name}</h3>
              <p className="text-[11px] opacity-55 mb-4">
                {selectedFile.type === 'dir' ? 'Folder' : getTemplateMetaByName(selectedFile.name).label} · {formatBytes(selectedFile)}
              </p>

              <div className="flex flex-col gap-1.5 mb-4">
                {selectedFile.wallpaperId && (
                  <button
                    type="button"
                    onClick={() => {
                      setWallpaper(selectedFile.wallpaperId);
                      pushNotification('Wallpaper Updated', `Set desktop to ${selectedFile.desc || selectedFile.name}.`);
                    }}
                    className="w-full py-1.5 rounded-lg bg-[var(--macos-accent)] text-white text-xs font-medium hover:opacity-90"
                  >
                    Set Desktop Picture
                  </button>
                )}

                {!isTrashView && (
                  <button
                    type="button"
                    onClick={() => handleOpenItem(selectedFile)}
                    className="w-full py-1.5 rounded-lg bg-[var(--macos-accent)] text-white text-xs font-medium hover:opacity-90"
                  >
                    {selectedFile.type === 'dir'
                      ? 'Open Folder'
                      : selectedFile.mime === 'app'
                        ? 'Launch App'
                        : 'Open in VS Code'}
                  </button>
                )}

                {isTrashView ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        restoreFromTrash(selectedFile.name);
                        setSelectedPath(null);
                        pushNotification('Put Back', `Restored "${selectedFile.name}".`);
                      }}
                      className="w-full py-1.5 rounded-lg bg-black/10 dark:bg-white/10 hover:bg-black/15 dark:hover:bg-white/15 text-xs font-medium flex items-center justify-center gap-1.5"
                    >
                      <FaUndo className="text-[10px]" /> Put Back
                    </button>
                    <button
                      type="button"
                      onClick={() => { moveToTrash(selectedFile.path, '/'); setSelectedPath(null); }}
                      className="w-full py-1.5 rounded-lg bg-[#ff453a]/15 text-[#ff453a] hover:bg-[#ff453a]/25 text-xs font-medium"
                    >
                      Delete Permanently
                    </button>
                  </>
                ) : (
                  !isReadOnly && (
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => { setRenamingPath(selectedFile.path); setRenameDraft(selectedFile.name); }}
                        className="flex-1 py-1.5 rounded-lg bg-black/8 dark:bg-white/10 hover:bg-black/12 dark:hover:bg-white/15 text-xs font-medium flex items-center justify-center gap-1"
                      >
                        <FaEdit className="text-[10px]" /> Rename
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          moveToTrash(selectedFile.path, '/');
                          setSelectedPath(null);
                          pushNotification('Moved to Trash', `Moved "${selectedFile.name}" to Trash.`);
                        }}
                        className="flex-1 py-1.5 rounded-lg bg-[#ff453a]/12 text-[#ff453a] hover:bg-[#ff453a]/20 text-xs font-medium"
                      >
                        Trash
                      </button>
                    </div>
                  )
                )}
              </div>

              {selectedFile.type === 'file' &&
                selectedFile.mime !== 'image/jpeg' &&
                selectedFile.mime !== 'app' && (
                  <div className="text-[11px] leading-relaxed font-mono bg-black/5 dark:bg-black/30 p-2.5 rounded-lg whitespace-pre-wrap break-words select-text max-h-56 overflow-y-auto scrollbar-macos">
                    {selectedFile.content || '(empty file)'}
                  </div>
                )}
            </div>
          )}
        </div>

        {/* Interactive Path Bar */}
        <div className="h-7 border-t border-black/10 dark:border-white/10 bg-[#f4f4f6] dark:bg-[#232326] px-4 flex items-center justify-between text-[11px] opacity-75 shrink-0 gap-2">
          <div className="flex items-center gap-1 truncate min-w-0">
            {breadcrumbs.map((crumb, idx) => (
              <React.Fragment key={crumb.path}>
                {idx > 0 && <span className="opacity-45">›</span>}
                <button
                  type="button"
                  onClick={() => navigate(crumb.path)}
                  className="hover:text-[var(--macos-accent)] hover:underline truncate"
                >
                  {crumb.label}
                </button>
              </React.Fragment>
            ))}
          </div>
          <span className="tabular-nums shrink-0 opacity-75">
            {currentItems.length} item{currentItems.length === 1 ? '' : 's'}
          </span>
        </div>
      </div>

      {menuState && (
        <ContextMenu
          x={menuState.x}
          y={menuState.y}
          items={menuState.items}
          onClose={() => setMenuState(null)}
        />
      )}
    </div>
  );
};

export default FinderApp;
