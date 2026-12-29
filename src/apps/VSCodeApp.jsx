import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  VscFiles,
  VscSearch,
  VscSourceControl,
  VscBug,
  VscExtensions,
  VscSettingsGear,
  VscAccount,
  VscClose,
  VscChevronDown,
  VscChevronRight,
  VscTerminal,
  VscLayoutSidebarLeftOff,
  VscCheck,
  VscBell,
  VscNewFile,
  VscNewFolder,
  VscTrash,
  VscSave,
} from 'react-icons/vsc';
import { FaFolderOpen } from 'react-icons/fa';
import Editor from 'react-simple-code-editor';
import Prism from 'prismjs';
import 'prismjs/components/prism-clike';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-jsx';
import 'prismjs/components/prism-css';
import 'prismjs/themes/prism-tomorrow.css';
import { useFSStore, HOME_DIR, baseName, parentPath } from '../store/fsStore';
import { useWindowStore } from '../store/windowStore';
import { useOSStore } from '../store/osStore';
import {
  FILE_TEMPLATES,
  createFileFromTemplate,
  getTemplateMetaByName,
} from '../data/fileTemplates';
import ContextMenu from '../components/desktop/ContextMenu';
import {
  DEFAULT_ENV,
  DEFAULT_ALIASES,
  executeCommandLine,
  formatShortPath,
} from '../lib/shellEngine';

const PORTFOLIO_ROOT = `${HOME_DIR}/Documents/portfolio`;

function FileBadge({ name }) {
  const meta = getTemplateMetaByName(name);
  return (
    <span
      className="inline-flex items-center justify-center min-w-[24px] px-1 py-[1px] rounded text-[7px] font-bold text-white leading-none shrink-0"
      style={{ backgroundColor: meta.color }}
    >
      {meta.badge}
    </span>
  );
}

function getLang(name) {
  if (/\.jsx$|\.tsx$/i.test(name)) return 'jsx';
  if (/\.css$/i.test(name)) return 'css';
  return 'javascript';
}

function collectTextFiles(fs, rootPath, depth = 0, out = []) {
  if (depth > 4) return out;
  const items = (fs.listDir(rootPath, '/') || []).sort((a, b) => {
    if (a.type !== b.type) return a.type === 'dir' ? -1 : 1;
    return a.name.localeCompare(b.name);
  });
  for (const item of items) {
    if (item.name.startsWith('.')) continue;
    if (item.type === 'dir') {
      collectTextFiles(fs, item.path, depth + 1, out);
    } else if (item.mime !== 'image/jpeg' && item.mime !== 'app') {
      out.push(item);
    }
  }
  return out;
}

const VSCodeApp = () => {
  const tree = useFSStore((s) => s.tree);
  const vscodeTargetFile = useFSStore((s) => s.vscodeTargetFile);
  const setVSCodeTargetFile = useFSStore((s) => s.setVSCodeTargetFile);
  const setFinderTargetPath = useFSStore((s) => s.setFinderTargetPath);
  const readFile = useFSStore((s) => s.readFile);
  const writeFile = useFSStore((s) => s.writeFile);
  const mkdir = useFSStore((s) => s.mkdir);
  const mv = useFSStore((s) => s.mv);
  const duplicate = useFSStore((s) => s.duplicate);
  const moveToTrash = useFSStore((s) => s.moveToTrash);
  const openWindow = useWindowStore((s) => s.openWindow);
  const pushNotification = useOSStore((s) => s.pushNotification);

  const [rootPath, setRootPath] = useState(PORTFOLIO_ROOT);
  const [activeSidebar, setActiveSidebar] = useState('explorer');
  const [isBottomPanelOpen, setIsBottomPanelOpen] = useState(true);
  const [openPaths, setOpenPaths] = useState([
    `${PORTFOLIO_ROOT}/App.jsx`,
    `${PORTFOLIO_ROOT}/index.css`,
    `${PORTFOLIO_ROOT}/README.md`,
  ]);
  const [activePath, setActivePath] = useState(`${PORTFOLIO_ROOT}/App.jsx`);
  const [drafts, setDrafts] = useState({});
  const [savedThisSession, setSavedThisSession] = useState([]);
  const [creating, setCreating] = useState(null);
  const [createName, setCreateName] = useState('');
  const [renamingPath, setRenamingPath] = useState(null);
  const [renameDraft, setRenameDraft] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [menuState, setMenuState] = useState(null);

  const [termCwd, setTermCwd] = useState(PORTFOLIO_ROOT);
  const [termPrevCwd, setTermPrevCwd] = useState(PORTFOLIO_ROOT);
  const [termEnv, setTermEnv] = useState({ ...DEFAULT_ENV });
  const [termAliases, setTermAliases] = useState({ ...DEFAULT_ALIASES });
  const [termHistory, setTermHistory] = useState([]);
  const [termInput, setTermInput] = useState('');
  const [termLines, setTermLines] = useState([
    { type: 'system', text: 'Integrated zsh terminal — live filesystem synced with Explorer & Terminal.app.' },
  ]);
  const termEndRef = useRef(null);

  useEffect(() => {
    termEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [termLines.length]);

  useEffect(() => {
    if (vscodeTargetFile) {
      setOpenPaths((prev) => (prev.includes(vscodeTargetFile) ? prev : [...prev, vscodeTargetFile]));
      setActivePath(vscodeTargetFile);
      setVSCodeTargetFile(null);
    }
  }, [vscodeTargetFile, setVSCodeTargetFile]);

  const workspaceFiles = useMemo(() => {
    void tree;
    return collectTextFiles(useFSStore.getState(), rootPath);
  }, [tree, rootPath]);

  const activeSavedContent = activePath ? (readFile(activePath, '/') ?? '') : '';
  const activeContent = activePath
    ? Object.prototype.hasOwnProperty.call(drafts, activePath)
      ? drafts[activePath]
      : activeSavedContent
    : '';
  const dirtyPaths = Object.keys(drafts).filter((p) => drafts[p] !== (readFile(p, '/') ?? ''));

  const saveFile = (path = activePath) => {
    if (!path || !Object.prototype.hasOwnProperty.call(drafts, path)) return;
    writeFile(path, drafts[path], '/');
    setDrafts((prev) => {
      const next = { ...prev };
      delete next[path];
      return next;
    });
    setSavedThisSession((prev) => (prev.includes(path) ? prev : [...prev, path]));
    pushNotification('File Saved', `Saved ${baseName(path)} to disk.`);
  };

  const handleSaveAll = () => {
    dirtyPaths.forEach((p) => writeFile(p, drafts[p], '/'));
    setSavedThisSession((prev) => [...new Set([...prev, ...dirtyPaths])]);
    setDrafts({});
    pushNotification('Saved All', `Saved ${dirtyPaths.length} file(s).`);
  };

  const handleOpenPath = (p) => {
    setOpenPaths((prev) => (prev.includes(p) ? prev : [...prev, p]));
    setActivePath(p);
  };

  const handleCloseTab = (e, p) => {
    e.stopPropagation();
    const next = openPaths.filter((x) => x !== p);
    setOpenPaths(next);
    if (activePath === p) setActivePath(next.length ? next[next.length - 1] : null);
  };

  const handleCreateTemplateFile = (templateId) => {
    const res = createFileFromTemplate(useFSStore.getState(), rootPath, templateId);
    if (res.ok) {
      handleOpenPath(res.path);
      setRenamingPath(res.path);
      setRenameDraft(res.name);
      pushNotification('File Created', `Created "${res.name}".`);
    }
  };

  const commitCreate = () => {
    const name = createName.trim().replace(/\//g, '');
    if (name) {
      const target = `${rootPath}/${name}`;
      if (creating === 'folder') {
        mkdir(target, '/', true);
      } else {
        const meta = getTemplateMetaByName(name);
        writeFile(target, '', '/', { mime: meta.mime || 'text/plain' });
        handleOpenPath(target);
      }
    }
    setCreating(null);
    setCreateName('');
  };

  const commitRename = () => {
    if (!renamingPath) return;
    const clean = renameDraft.trim().replace(/\//g, '');
    if (clean) {
      const target = `${parentPath(renamingPath)}/${clean}`;
      if (target !== renamingPath) {
        const res = mv(renamingPath, target, '/');
        if (res.ok) {
          setOpenPaths((prev) => prev.map((p) => (p === renamingPath ? res.path : p)));
          if (activePath === renamingPath) setActivePath(res.path);
        }
      }
    }
    setRenamingPath(null);
  };

  const openExplorerRootMenu = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setMenuState({
      x: e.clientX,
      y: e.clientY,
      items: [
        {
          label: 'New File',
          submenu: FILE_TEMPLATES.map((tpl) => ({
            label: tpl.label,
            hint: tpl.ext,
            badge: tpl.badge,
            badgeColor: tpl.color,
            onClick: () => handleCreateTemplateFile(tpl.id),
          })),
        },
        { label: 'New Custom File…', onClick: () => { setCreating('file'); setCreateName(''); } },
        { label: 'New Folder…', onClick: () => { setCreating('folder'); setCreateName(''); } },
        { type: 'divider' },
        { label: 'Reveal in Finder', onClick: () => { setFinderTargetPath(rootPath); openWindow('finder', 'Finder'); } },
      ],
    });
  };

  const openExplorerFileMenu = (e, file) => {
    e.preventDefault();
    e.stopPropagation();
    setMenuState({
      x: e.clientX,
      y: e.clientY,
      items: [
        { label: 'Open', onClick: () => handleOpenPath(file.path) },
        {
          label: 'New File',
          submenu: FILE_TEMPLATES.map((tpl) => ({
            label: tpl.label,
            hint: tpl.ext,
            badge: tpl.badge,
            badgeColor: tpl.color,
            onClick: () => handleCreateTemplateFile(tpl.id),
          })),
        },
        { type: 'divider' },
        { label: 'Rename', onClick: () => { setRenamingPath(file.path); setRenameDraft(file.name); } },
        {
          label: 'Duplicate',
          onClick: () => {
            const res = duplicate(file.path, '/');
            if (res.ok) handleOpenPath(res.path);
          },
        },
        {
          label: 'Copy Path',
          onClick: () => {
            try {
              navigator.clipboard?.writeText(file.path);
            } catch {
              // ignore
            }
            pushNotification('Path Copied', file.path);
          },
        },
        {
          label: 'Reveal in Finder',
          onClick: () => {
            setFinderTargetPath(parentPath(file.path));
            openWindow('finder', 'Finder');
          },
        },
        { type: 'divider' },
        {
          label: 'Move to Trash',
          danger: true,
          onClick: () => {
            moveToTrash(file.path, '/');
            setOpenPaths((prev) => prev.filter((p) => p !== file.path));
            if (activePath === file.path) setActivePath(null);
          },
        },
      ],
    });
  };

  const handleEditorKeyDown = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
      e.preventDefault();
      saveFile(activePath);
    }
  };

  const highlightCode = (code) => {
    const lang = activePath ? getLang(baseName(activePath)) : 'javascript';
    return Prism.highlight(code, Prism.languages[lang] || Prism.languages.javascript, lang);
  };

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return workspaceFiles;
    return workspaceFiles.filter(
      (f) => f.name.toLowerCase().includes(q) || (f.content || '').toLowerCase().includes(q),
    );
  }, [workspaceFiles, searchQuery]);

  const handleTermSubmit = (e) => {
    e.preventDefault();
    const raw = termInput;
    setTermInput('');
    const prompt = `privotech@MacBook-Pro ${formatShortPath(termCwd)} %`;
    const nextHist = raw.trim() ? [...termHistory, raw] : termHistory;
    if (raw.trim()) setTermHistory(nextHist);

    const res = executeCommandLine(raw, {
      fs: useFSStore.getState(),
      openWindow,
      cwd: termCwd,
      prevCwd: termPrevCwd,
      env: termEnv,
      aliases: termAliases,
      cmdHistory: nextHist,
    });

    setTermCwd(res.cwd);
    setTermPrevCwd(res.prevCwd);
    setTermEnv(res.env);
    setTermAliases(res.aliases);

    if (res.clear) {
      setTermLines([]);
      return;
    }
    const added = [{ type: 'input', text: `${prompt} ${raw}` }];
    if (res.output) added.push({ type: 'output', text: res.output });
    if (res.error) added.push({ type: 'error', text: res.error });
    setTermLines((prev) => [...prev, ...added]);
  };

  return (
    <div
      className="w-full h-full flex flex-col bg-[#1e1e1e] text-[#cccccc] font-sans selection:bg-[#264f78]"
      onKeyDown={handleEditorKeyDown}
    >
      <style>{`
        pre[class*="language-"] { background: transparent !important; margin: 0 !important; }
        .container__editor textarea:focus { outline: none; }
      `}</style>

      {/* Top Menu Bar */}
      <div className="flex h-[30px] items-center justify-between px-3 bg-[#323233] border-b border-[#252526] text-[12px] shrink-0 select-none">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => saveFile(activePath)}
            disabled={!dirtyPaths.includes(activePath)}
            className="flex items-center gap-1 hover:text-white disabled:opacity-35 transition-opacity"
          >
            <VscSave /> Save
          </button>
          <button
            type="button"
            onClick={() => setRootPath((r) => (r === PORTFOLIO_ROOT ? HOME_DIR : PORTFOLIO_ROOT))}
            className="hover:text-white opacity-80"
          >
            Root: {rootPath === PORTFOLIO_ROOT ? 'portfolio' : '~'}
          </button>
        </div>
        <div className="font-medium text-[11px] opacity-75 truncate">
          {activePath ? `${baseName(activePath)} — ` : ''}Visual Studio Code
        </div>
        <div className="text-[11px] opacity-65 tabular-nums">
          {dirtyPaths.length > 0 ? `${dirtyPaths.length} unsaved` : 'All saved'}
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Activity Bar */}
        <div className="w-11 bg-[#333333] flex flex-col items-center py-2 shrink-0 justify-between">
          <div className="flex flex-col w-full">
            {[
              { id: 'explorer', icon: <VscFiles className="text-[20px]" />, label: 'Explorer' },
              { id: 'search', icon: <VscSearch className="text-[20px]" />, label: 'Search' },
              { id: 'git', icon: <VscSourceControl className="text-[20px]" />, label: 'Source Control' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                aria-label={item.label}
                onClick={() => setActiveSidebar(activeSidebar === item.id ? null : item.id)}
                className={`relative w-full aspect-square flex items-center justify-center ${
                  activeSidebar === item.id
                    ? 'border-l-2 border-[#0a84ff] text-white'
                    : 'border-l-2 border-transparent text-[#858585] hover:text-white'
                }`}
              >
                {item.icon}
                {item.id === 'git' && dirtyPaths.length > 0 && (
                  <span className="absolute top-1.5 right-1.5 min-w-[14px] h-3.5 px-1 rounded-full bg-[#0a84ff] text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                    {dirtyPaths.length}
                  </span>
                )}
              </button>
            ))}
            <div className="w-full aspect-square flex items-center justify-center text-[#858585]"><VscBug className="text-[19px]" /></div>
            <div className="w-full aspect-square flex items-center justify-center text-[#858585]"><VscExtensions className="text-[19px]" /></div>
          </div>
          <div className="flex flex-col w-full">
            <div className="w-full aspect-square flex items-center justify-center text-[#858585]"><VscAccount className="text-[19px]" /></div>
            <div className="w-full aspect-square flex items-center justify-center text-[#858585]"><VscSettingsGear className="text-[19px]" /></div>
          </div>
        </div>

        {/* Sidebar */}
        {activeSidebar && (
          <div
            className="w-[235px] bg-[#252526] flex flex-col shrink-0 border-r border-[#1e1e1e]"
            onContextMenu={activeSidebar === 'explorer' ? openExplorerRootMenu : undefined}
          >
            {activeSidebar === 'explorer' && (
              <>
                <div className="flex items-center justify-between px-3 py-2 text-[11px] font-semibold tracking-wide text-white/75">
                  <span>EXPLORER</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      title="New File (right-click for file types)"
                      onClick={(e) => openExplorerRootMenu(e)}
                      className="p-0.5 rounded hover:bg-white/10 hover:text-white"
                    >
                      <VscNewFile className="text-[14px]" />
                    </button>
                    <button
                      type="button"
                      title="New Folder"
                      onClick={() => { setCreating('folder'); setCreateName(''); }}
                      className="p-0.5 rounded hover:bg-white/10 hover:text-white"
                    >
                      <VscNewFolder className="text-[14px]" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-1 px-2 py-1 text-[11px] font-bold uppercase text-white/80 bg-[#2a2d2e]/40">
                  <VscChevronDown className="text-[14px]" />
                  <FaFolderOpen className="text-[#47a8ff] mr-1" />
                  <span className="truncate">{baseName(rootPath)}</span>
                </div>

                {creating && (
                  <div className="px-3 py-1.5">
                    <input
                      type="text"
                      autoFocus
                      value={createName}
                      onChange={(e) => setCreateName(e.target.value)}
                      onBlur={commitCreate}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') commitCreate();
                        if (e.key === 'Escape') setCreating(null);
                      }}
                      placeholder={creating === 'folder' ? 'Folder name…' : 'file.js / page.html / app.py'}
                      className="w-full bg-[#3c3c3c] border border-[#0a84ff] px-2 py-1 text-[12px] text-white outline-none rounded-sm"
                    />
                  </div>
                )}

                <div className="flex-1 overflow-y-auto scrollbar-macos py-1">
                  {workspaceFiles.map((file) => {
                    const isActive = activePath === file.path;
                    const isDirty = dirtyPaths.includes(file.path);
                    const rel = file.path.startsWith(`${rootPath}/`)
                      ? file.path.slice(rootPath.length + 1)
                      : file.name;
                    return (
                      <div
                        key={file.path}
                        onClick={() => handleOpenPath(file.path)}
                        onContextMenu={(e) => openExplorerFileMenu(e, file)}
                        className={`group flex items-center gap-2 px-3 py-1 cursor-pointer text-[12px] ${
                          isActive ? 'bg-[#37373d] text-white' : 'hover:bg-[#2a2d2e]'
                        }`}
                      >
                        <FileBadge name={file.name} />
                        {renamingPath === file.path ? (
                          <input
                            type="text"
                            autoFocus
                            value={renameDraft}
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) => setRenameDraft(e.target.value)}
                            onBlur={commitRename}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') commitRename();
                              if (e.key === 'Escape') setRenamingPath(null);
                            }}
                            className="flex-1 bg-[#3c3c3c] border border-[#0a84ff] px-1 text-[12px] text-white outline-none rounded-sm min-w-0"
                          />
                        ) : (
                          <span className="truncate flex-1" title={file.path}>
                            {rel}
                          </span>
                        )}
                        {isDirty && <span className="w-2 h-2 rounded-full bg-white/75 shrink-0" />}
                        <button
                          type="button"
                          title="Move to Trash"
                          onClick={(e) => {
                            e.stopPropagation();
                            moveToTrash(file.path, '/');
                            setOpenPaths((prev) => prev.filter((p) => p !== file.path));
                            if (activePath === file.path) setActivePath(null);
                          }}
                          className="opacity-0 group-hover:opacity-70 hover:!opacity-100 p-0.5"
                        >
                          <VscTrash className="text-[12px]" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              </>
            )}

            {activeSidebar === 'search' && (
              <div className="p-3 flex flex-col gap-2 h-full overflow-hidden">
                <div className="text-[11px] font-semibold tracking-wide text-white/75">SEARCH</div>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search workspace…"
                  className="w-full bg-[#3c3c3c] border border-transparent focus:border-[#0a84ff] rounded-sm px-2 py-1 outline-none text-[12px] text-white"
                />
                <div className="flex-1 overflow-y-auto scrollbar-macos space-y-0.5 mt-1">
                  {searchResults.map((f) => (
                    <button
                      key={f.path}
                      type="button"
                      onClick={() => handleOpenPath(f.path)}
                      className="w-full flex items-center gap-2 px-2 py-1 rounded hover:bg-[#2a2d2e] text-left text-[12px]"
                    >
                      <FileBadge name={f.name} />
                      <span className="truncate">{f.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeSidebar === 'git' && (
              <div className="p-3 flex flex-col gap-3">
                <div className="text-[11px] font-semibold tracking-wide text-white/75">SOURCE CONTROL</div>
                {dirtyPaths.length > 0 && (
                  <button
                    type="button"
                    onClick={handleSaveAll}
                    className="w-full py-1.5 rounded-sm bg-[#0a84ff] text-white text-[12px] font-medium hover:opacity-90"
                  >
                    Save All ({dirtyPaths.length})
                  </button>
                )}
                <div className="text-[12px] space-y-1">
                  <div className="text-[11px] text-white/50">Unsaved Buffers</div>
                  {dirtyPaths.length === 0 ? (
                    <div className="text-white/45 text-[11px]">No unsaved changes</div>
                  ) : (
                    dirtyPaths.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => handleOpenPath(p)}
                        className="w-full flex items-center justify-between px-2 py-1 rounded hover:bg-[#2a2d2e]"
                      >
                        <span className="truncate">{baseName(p)}</span>
                        <span className="text-[#e2c08d] font-bold text-[10px]">M</span>
                      </button>
                    ))
                  )}
                </div>
                {savedThisSession.length > 0 && (
                  <div className="text-[12px] space-y-1">
                    <div className="text-[11px] text-white/50">Saved This Session</div>
                    {savedThisSession.map((p) => (
                      <div key={p} className="px-2 py-0.5 text-[11px] text-[#73c991] truncate">
                        {baseName(p)}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Editor & Terminal */}
        <div className="flex-1 flex flex-col min-w-0 bg-[#1e1e1e]">
          <div className="flex h-[34px] bg-[#2d2d2d] overflow-x-auto scrollbar-none shrink-0">
            {openPaths.map((p) => {
              const name = baseName(p);
              const isDirty = dirtyPaths.includes(p);
              const isActive = activePath === p;
              return (
                <div
                  key={p}
                  onClick={() => setActivePath(p)}
                  className={`flex items-center gap-2 px-3 py-1 min-w-[115px] max-w-[190px] border-r border-[#252526] border-t-2 cursor-pointer group ${
                    isActive
                      ? 'bg-[#1e1e1e] border-t-[#0a84ff] text-white'
                      : 'bg-[#2d2d2d] border-t-transparent text-[#969696] hover:bg-[#2b2b2b]'
                  }`}
                >
                  <FileBadge name={name} />
                  <span className="text-[12px] truncate flex-1">{name}</span>
                  {isDirty ? (
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); saveFile(p); }}
                      title="Save file"
                      className="w-2.5 h-2.5 rounded-full bg-white/80 hover:bg-[#0a84ff] shrink-0"
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={(e) => handleCloseTab(e, p)}
                      className={`p-0.5 rounded hover:bg-white/15 ${isActive ? 'opacity-80' : 'opacity-0 group-hover:opacity-80'}`}
                    >
                      <VscClose className="text-[13px]" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {activePath && (
            <div className="flex items-center h-[22px] px-4 text-[11px] bg-[#1e1e1e] text-white/55 shrink-0 border-b border-white/5">
              <span>{formatShortPath(parentPath(activePath))}</span>
              <VscChevronRight className="mx-1" />
              <span className="text-white/90">{baseName(activePath)}</span>
            </div>
          )}

          <div className="flex-1 overflow-auto bg-[#1e1e1e] font-mono text-[13px]">
            {activePath ? (
              <Editor
                value={activeContent}
                onValueChange={(val) => setDrafts((prev) => ({ ...prev, [activePath]: val }))}
                highlight={highlightCode}
                padding={16}
                className="container__editor min-h-full"
                style={{
                  fontFamily: '"JetBrains Mono", Menlo, Monaco, monospace',
                  fontSize: 13,
                  lineHeight: 1.55,
                  backgroundColor: 'transparent',
                }}
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center opacity-25">
                <VscTerminal className="w-20 h-20 mb-2" />
                <span className="text-xs">Right-click Explorer to create any file type</span>
              </div>
            )}
          </div>

          {isBottomPanelOpen && (
            <div className="h-[185px] bg-[#181818] border-t border-[#3c3c3c] flex flex-col shrink-0">
              <div className="flex items-center justify-between px-4 h-[30px] text-[11px] tracking-wide border-b border-white/5">
                <div className="flex gap-5">
                  <span className="text-white border-b border-[#0a84ff] pb-1">TERMINAL</span>
                  <span className="text-white/45">PROBLEMS (0)</span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsBottomPanelOpen(false)}
                  className="text-white/60 hover:text-white"
                >
                  <VscClose />
                </button>
              </div>
              <div className="flex-1 p-3 font-mono text-[12px] overflow-y-auto scrollbar-macos select-text">
                <div className="space-y-0.5 whitespace-pre-wrap break-words">
                  {termLines.map((line, i) => (
                    <div
                      key={i}
                      className={
                        line.type === 'input'
                          ? 'text-[#4ec9b0]'
                          : line.type === 'error'
                            ? 'text-[#ff6961]'
                            : line.type === 'system'
                              ? 'text-white/45'
                              : 'text-[#cccccc]'
                      }
                    >
                      {line.text}
                    </div>
                  ))}
                </div>
                <form onSubmit={handleTermSubmit} className="flex items-center gap-2 mt-1.5">
                  <span className="text-[#4ec9b0] shrink-0">
                    privotech@MacBook-Pro {formatShortPath(termCwd)} %
                  </span>
                  <input
                    type="text"
                    value={termInput}
                    onChange={(e) => setTermInput(e.target.value)}
                    placeholder="ls -la, mkdir, touch app.py, open finder…"
                    className="flex-1 bg-transparent outline-none text-white placeholder:text-white/25 min-w-0"
                  />
                </form>
                <div ref={termEndRef} />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Status Bar */}
      <div className="h-[22px] bg-[#007acc] text-white flex items-center px-3 text-[11px] justify-between shrink-0 select-none">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1"><VscSourceControl /> main</span>
          <span className="opacity-90">0 errors</span>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsBottomPanelOpen((v) => !v)}
            className="hover:bg-white/20 px-1 rounded"
            title="Toggle Terminal"
          >
            <VscLayoutSidebarLeftOff />
          </button>
          <span>UTF-8</span>
          <span>{activePath ? getTemplateMetaByName(baseName(activePath)).label : 'Plain Text'}</span>
          <span className="flex items-center gap-1"><VscCheck /> Prettier</span>
          <VscBell />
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

export default VSCodeApp;
