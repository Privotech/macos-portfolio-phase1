import React, { useState, useEffect, useMemo } from 'react';
import {
  FaPlus,
  FaTrash,
  FaSearch,
  FaThumbtack,
  FaFileExport,
  FaListUl,
  FaCheckSquare,
  FaHeading,
} from 'react-icons/fa';
import { useFSStore, HOME_DIR } from '../store/fsStore';
import { useOSStore } from '../store/osStore';

const STORAGE_KEY = 'privotech_macos_notes_v2';

const defaultNotes = [
  {
    id: 'n1',
    folder: 'Work',
    pinned: true,
    title: 'Welcome to MacBook Pro OS',
    body: 'Welcome to MacBook Pro OS\n\nEverything in this Notes app saves automatically to your browser.\n\nQuick shortcuts:\n• ⌘K — Open Spotlight Search (try typing 128 * 4)\n• Right-click Desktop — Create a new folder or switch wallpaper\n• Terminal — Run real shell commands synced with Finder & Desktop\n• Export — Save any note directly to ~/Documents',
    updatedAt: Date.now() - 1000 * 60 * 12,
  },
  {
    id: 'n2',
    folder: 'Work',
    pinned: false,
    title: 'Architecture Checklist',
    body: 'Architecture Checklist\n\n[x] Shared POSIX virtual filesystem across apps\n[x] Multi-tab zsh shell engine with pipes & redirects\n[x] Finder CRUD, Trash restore, and Desktop sync\n[x] VS Code live save (⌘S) and integrated terminal',
    updatedAt: Date.now() - 1000 * 60 * 60 * 3,
  },
  {
    id: 'n3',
    folder: 'Personal',
    pinned: false,
    title: 'Reading & Ideas',
    body: 'Reading & Ideas\n\n• Spatial UI ergonomics on laptops\n• Web Audio ambient synthesis techniques\n• Typography hierarchy & tabular numerals',
    updatedAt: Date.now() - 1000 * 60 * 60 * 24,
  },
];

function loadNotes() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultNotes;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : defaultNotes;
  } catch {
    return defaultNotes;
  }
}

const FOLDERS = ['All Notes', 'Pinned', 'Work', 'Personal'];

const NotesApp = () => {
  const [notes, setNotes] = useState(loadNotes);
  const [activeFolder, setActiveFolder] = useState('All Notes');
  const [activeId, setActiveId] = useState(() => loadNotes()[0]?.id || null);
  const [search, setSearch] = useState('');

  const writeFile = useFSStore((s) => s.writeFile);
  const pushNotification = useOSStore((s) => s.pushNotification);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
    } catch {
      // ignore storage errors
    }
  }, [notes]);

  const filteredNotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return notes
      .filter((n) => {
        if (activeFolder === 'Pinned' && !n.pinned) return false;
        if ((activeFolder === 'Work' || activeFolder === 'Personal') && n.folder !== activeFolder) return false;
        if (!q) return true;
        return n.title.toLowerCase().includes(q) || n.body.toLowerCase().includes(q);
      })
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return b.updatedAt - a.updatedAt;
      });
  }, [notes, activeFolder, search]);

  const activeNote = notes.find((n) => n.id === activeId) || filteredNotes[0] || null;

  const createNote = () => {
    const newNote = {
      id: `note-${Date.now()}`,
      folder: activeFolder === 'Personal' ? 'Personal' : 'Work',
      pinned: activeFolder === 'Pinned',
      title: 'New Note',
      body: '',
      updatedAt: Date.now(),
    };
    setNotes((prev) => [newNote, ...prev]);
    setActiveId(newNote.id);
  };

  const deleteNote = (id) => {
    setNotes((prev) => {
      const next = prev.filter((n) => n.id !== id);
      if (activeId === id) setActiveId(next[0]?.id || null);
      return next;
    });
  };

  const updateBody = (body) => {
    if (!activeNote) return;
    const firstLine = body.split('\n')[0].trim().replace(/^#+\s*/, '');
    setNotes((prev) =>
      prev.map((n) =>
        n.id === activeNote.id
          ? { ...n, body, title: firstLine || 'New Note', updatedAt: Date.now() }
          : n,
      ),
    );
  };

  const appendSnippet = (snippet) => {
    if (!activeNote) return;
    const sep = activeNote.body && !activeNote.body.endsWith('\n') ? '\n' : '';
    updateBody(`${activeNote.body}${sep}${snippet}`);
  };

  const togglePin = () => {
    if (!activeNote) return;
    setNotes((prev) =>
      prev.map((n) => (n.id === activeNote.id ? { ...n, pinned: !n.pinned } : n)),
    );
  };

  const setFolder = (folder) => {
    if (!activeNote) return;
    setNotes((prev) => prev.map((n) => (n.id === activeNote.id ? { ...n, folder } : n)));
  };

  const exportToDocuments = () => {
    if (!activeNote) return;
    const safeName = activeNote.title.replace(/[^a-zA-Z0-9 _-]/g, '').trim() || 'note';
    const path = `${HOME_DIR}/Documents/${safeName}.md`;
    writeFile(path, activeNote.body, '/');
    pushNotification('Note Exported', `Saved "${safeName}.md" to ~/Documents.`);
  };

  return (
    <div className="w-full h-full flex bg-white dark:bg-[#1e1e20] text-[#1d1d1f] dark:text-[#f5f5f7]">
      {/* Folders Column */}
      <div className="hidden sm:flex w-36 border-r border-black/10 dark:border-white/10 bg-[#efeff2] dark:bg-[#232326] p-2.5 flex-col gap-0.5 shrink-0">
        <div className="px-2 py-1 text-[11px] font-semibold opacity-45">Folders</div>
        {FOLDERS.map((folder) => {
          const active = activeFolder === folder;
          const count =
            folder === 'All Notes'
              ? notes.length
              : folder === 'Pinned'
                ? notes.filter((n) => n.pinned).length
                : notes.filter((n) => n.folder === folder).length;
          return (
            <button
              key={folder}
              type="button"
              onClick={() => setActiveFolder(folder)}
              className={`px-2 py-1.5 rounded-lg text-[12px] flex items-center justify-between transition-colors ${
                active
                  ? 'bg-[#e6a100]/25 text-[#9a6b00] dark:text-[#ffd666] font-semibold'
                  : 'hover:bg-black/5 dark:hover:bg-white/10'
              }`}
            >
              <span className="truncate">{folder}</span>
              <span className="text-[10px] opacity-60 tabular-nums">{count}</span>
            </button>
          );
        })}
      </div>

      {/* Notes List */}
      <div className="w-56 border-r border-black/10 dark:border-white/10 bg-[#f6f6f8] dark:bg-[#252528] flex flex-col shrink-0">
        <div className="p-2.5 flex items-center gap-2 border-b border-black/10 dark:border-white/10">
          <div className="flex-1 flex items-center gap-1.5 bg-black/5 dark:bg-black/25 px-2.5 py-1.5 rounded-lg">
            <FaSearch className="text-[10px] opacity-45 shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search"
              className="flex-1 bg-transparent outline-none text-[12px] min-w-0"
            />
          </div>
          <button
            type="button"
            onClick={createNote}
            title="New Note"
            aria-label="New Note"
            className="w-7 h-7 rounded-lg bg-[#e6a100] hover:bg-[#f5b000] text-white flex items-center justify-center shrink-0"
          >
            <FaPlus className="text-[11px]" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1 scrollbar-macos">
          {filteredNotes.length === 0 ? (
            <div className="text-center text-xs opacity-50 py-8">No matching notes</div>
          ) : (
            filteredNotes.map((note) => {
              const isSelected = activeNote?.id === note.id;
              const preview = note.body.split('\n').slice(1).join(' ').trim() || 'No additional text';
              return (
                <button
                  key={note.id}
                  type="button"
                  onClick={() => setActiveId(note.id)}
                  className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
                    isSelected
                      ? 'bg-[#e6a100]/20 dark:bg-[#e6a100]/25 ring-1 ring-[#e6a100]/40'
                      : 'hover:bg-black/5 dark:hover:bg-white/8'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    {note.pinned && <FaThumbtack className="text-[9px] text-[#e6a100] shrink-0" />}
                    <span className="text-[12px] font-semibold truncate">{note.title}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-0.5 text-[10px] opacity-55">
                    <span className="shrink-0 tabular-nums">
                      {new Date(note.updatedAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}
                    </span>
                    <span className="truncate">{preview}</span>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Editor */}
      <div className="flex-1 flex flex-col min-w-0">
        {activeNote ? (
          <>
            <div className="h-11 border-b border-black/10 dark:border-white/10 px-3 flex items-center justify-between gap-2 text-[11px] shrink-0">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  title="Insert Heading"
                  onClick={() => appendSnippet('## Heading\n')}
                  className="p-1.5 rounded hover:bg-black/8 dark:hover:bg-white/10 opacity-70 hover:opacity-100"
                >
                  <FaHeading />
                </button>
                <button
                  type="button"
                  title="Insert Bullet"
                  onClick={() => appendSnippet('• ')}
                  className="p-1.5 rounded hover:bg-black/8 dark:hover:bg-white/10 opacity-70 hover:opacity-100"
                >
                  <FaListUl />
                </button>
                <button
                  type="button"
                  title="Insert Checklist Item"
                  onClick={() => appendSnippet('[ ] ')}
                  className="p-1.5 rounded hover:bg-black/8 dark:hover:bg-white/10 opacity-70 hover:opacity-100"
                >
                  <FaCheckSquare />
                </button>
                <select
                  value={activeNote.folder || 'Work'}
                  onChange={(e) => setFolder(e.target.value)}
                  className="ml-1 bg-black/5 dark:bg-white/10 rounded px-1.5 py-0.5 text-[11px] outline-none"
                >
                  <option value="Work">Work</option>
                  <option value="Personal">Personal</option>
                </select>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={togglePin}
                  title={activeNote.pinned ? 'Unpin' : 'Pin Note'}
                  className={`p-1.5 rounded hover:bg-black/8 dark:hover:bg-white/10 ${
                    activeNote.pinned ? 'text-[#e6a100]' : 'opacity-65'
                  }`}
                >
                  <FaThumbtack />
                </button>
                <button
                  type="button"
                  onClick={exportToDocuments}
                  title="Export to ~/Documents"
                  className="px-2 py-1 rounded hover:bg-black/8 dark:hover:bg-white/10 flex items-center gap-1 opacity-75 hover:opacity-100"
                >
                  <FaFileExport /> <span className="hidden md:inline">Export</span>
                </button>
                <button
                  type="button"
                  onClick={() => deleteNote(activeNote.id)}
                  aria-label="Delete Note"
                  className="p-1.5 rounded hover:bg-red-500/15 hover:text-red-500 opacity-65 hover:opacity-100"
                >
                  <FaTrash />
                </button>
              </div>
            </div>
            <textarea
              value={activeNote.body}
              onChange={(e) => updateBody(e.target.value)}
              placeholder="Start typing your note…"
              className="flex-1 w-full p-6 bg-transparent outline-none resize-none text-[14px] leading-relaxed select-text scrollbar-macos"
            />
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center opacity-50 gap-3 p-6">
            <p className="text-sm">Select a note or create a new one.</p>
            <button
              type="button"
              onClick={createNote}
              className="px-4 py-1.5 rounded-lg bg-[#e6a100] text-white text-xs font-medium hover:bg-[#f5b000]"
            >
              Create Note
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default NotesApp;
