import React, { useState, useEffect } from 'react';
import {
  FaChevronLeft,
  FaChevronRight,
  FaShieldAlt,
  FaPlus,
  FaTimes,
  FaCompass,
  FaRedo,
  FaBookmark,
  FaRegBookmark,
  FaExternalLinkAlt,
  FaGlobe,
} from 'react-icons/fa';
import { WALLPAPERS, ALBUM_ART } from '../data/wallpapers';

const BOOKMARKS_KEY = 'privotech_safari_bookmarks_v1';

const INTERNAL_PAGES = [
  {
    id: 'macos',
    title: 'macOS Portfolio',
    domain: 'portfolio.privotech.dev',
    image: WALLPAPERS[0].src,
    fallback: WALLPAPERS[0].fallback,
    description:
      'A full-featured MacBook Pro desktop operating system built inside the browser. Includes drag-to-edge window tiling, Mission Control, Spotlight search with live math, Launchpad, Auto-Hide Dock, Notification Center, and persistent localStorage apps.',
    stack: ['React 18', 'Tailwind CSS', 'Framer Motion', 'Zustand', 'Vite'],
  },
  {
    id: 'commerce',
    title: 'Studio Commerce',
    domain: 'shop.privotech.dev',
    image: WALLPAPERS[2].src,
    fallback: WALLPAPERS[2].fallback,
    description:
      'A streamlined storefront platform featuring fast search, cart state persistence, real-time stock tracking, and clean editorial product merchandising.',
    stack: ['Next.js', 'Node.js', 'PostgreSQL', 'Stripe'],
  },
  {
    id: 'workspace',
    title: 'Engineering Journal',
    domain: 'journal.privotech.dev',
    image: ALBUM_ART.lofiDesk,
    fallback: 'linear-gradient(135deg, #1b222c, #0f1318)',
    description:
      'Technical notes, frontend architecture write-ups, and UI engineering explorations documenting motion performance and design systems.',
    stack: ['TypeScript', 'MDX', 'CSS Architecture', 'Web Audio'],
  },
];

const DEFAULT_BOOKMARKS = [
  { title: 'macOS Portfolio', url: 'portfolio.privotech.dev', type: 'internal' },
  { title: 'Studio Commerce', url: 'shop.privotech.dev', type: 'internal' },
  { title: 'Engineering Journal', url: 'journal.privotech.dev', type: 'internal' },
  { title: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/MacOS', type: 'external' },
];

function loadBookmarks() {
  try {
    const raw = window.localStorage.getItem(BOOKMARKS_KEY);
    return raw ? JSON.parse(raw) : DEFAULT_BOOKMARKS;
  } catch {
    return DEFAULT_BOOKMARKS;
  }
}

function makeStartEntry() {
  return { kind: 'start', title: 'Start Page', url: '' };
}

function resolveAddress(raw) {
  const q = raw.trim();
  if (!q) return makeStartEntry();

  const lower = q.toLowerCase();
  const internal = INTERNAL_PAGES.find(
    (p) => p.domain.toLowerCase() === lower || p.domain.toLowerCase().includes(lower) && !lower.includes('http'),
  );
  if (internal) {
    return { kind: 'internal', pageId: internal.id, title: internal.title, url: internal.domain };
  }

  if (/^https?:\/\//i.test(q)) {
    let title = q;
    try {
      title = new URL(q).hostname.replace(/^www\./, '');
    } catch {
      title = q;
    }
    return { kind: 'external', title, url: q };
  }

  if (/^[a-z0-9-]+(\.[a-z]{2,})(\/.*)?$/i.test(q) && !q.includes(' ')) {
    const full = `https://${q}`;
    return { kind: 'external', title: q.split('/')[0], url: full };
  }

  // Fallback web search via DuckDuckGo / Wikipedia-friendly URL
  return {
    kind: 'external',
    title: `${q} — Search`,
    url: `https://duckduckgo.com/?q=${encodeURIComponent(q)}`,
  };
}

const SafariApp = () => {
  const [bookmarks, setBookmarks] = useState(loadBookmarks);
  const [tabs, setTabs] = useState([
    {
      id: 'tab-1',
      history: [{ kind: 'internal', pageId: 'macos', title: 'macOS Portfolio', url: 'portfolio.privotech.dev' }],
      hIdx: 0,
      reloadKey: 0,
    },
  ]);
  const [activeTabId, setActiveTabId] = useState('tab-1');
  const [urlDraft, setUrlDraft] = useState('portfolio.privotech.dev');

  useEffect(() => {
    try {
      window.localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(bookmarks));
    } catch {
      // ignore storage quota errors
    }
  }, [bookmarks]);

  const currentTab = tabs.find((t) => t.id === activeTabId) || tabs[0];
  const currentEntry = currentTab?.history[currentTab.hIdx] || makeStartEntry();

  const selectTab = (tab) => {
    setActiveTabId(tab.id);
    const entry = tab.history[tab.hIdx];
    setUrlDraft(entry?.url || '');
  };

  const navigate = (input) => {
    const entry = typeof input === 'object' ? input : resolveAddress(input);
    setTabs((prev) =>
      prev.map((t) => {
        if (t.id !== activeTabId) return t;
        const nextHistory = [...t.history.slice(0, t.hIdx + 1), entry];
        return { ...t, history: nextHistory, hIdx: nextHistory.length - 1 };
      }),
    );
    setUrlDraft(entry.url || '');
  };

  const stepHistory = (delta) => {
    setTabs((prev) =>
      prev.map((t) => {
        if (t.id !== activeTabId) return t;
        const nextIdx = t.hIdx + delta;
        if (nextIdx < 0 || nextIdx >= t.history.length) return t;
        setUrlDraft(t.history[nextIdx]?.url || '');
        return { ...t, hIdx: nextIdx };
      }),
    );
  };

  const reloadCurrent = () => {
    setTabs((prev) =>
      prev.map((t) => (t.id === activeTabId ? { ...t, reloadKey: (t.reloadKey || 0) + 1 } : t)),
    );
  };

  const openNewTab = () => {
    const id = `tab-${Date.now()}`;
    const newTab = { id, history: [makeStartEntry()], hIdx: 0, reloadKey: 0 };
    setTabs((prev) => [...prev, newTab]);
    selectTab(newTab);
  };

  const closeTab = (e, id) => {
    e.stopPropagation();
    const remaining = tabs.filter((t) => t.id !== id);
    if (remaining.length === 0) {
      openNewTab();
      return;
    }
    setTabs(remaining);
    if (activeTabId === id) selectTab(remaining[remaining.length - 1]);
  };

  const isBookmarked =
    currentEntry.url && bookmarks.some((b) => b.url.toLowerCase() === currentEntry.url.toLowerCase());

  const toggleBookmark = () => {
    if (!currentEntry.url) return;
    if (isBookmarked) {
      setBookmarks((prev) => prev.filter((b) => b.url.toLowerCase() !== currentEntry.url.toLowerCase()));
    } else {
      setBookmarks((prev) => [
        ...prev,
        { title: currentEntry.title, url: currentEntry.url, type: currentEntry.kind },
      ]);
    }
  };

  const internalPage =
    currentEntry.kind === 'internal'
      ? INTERNAL_PAGES.find((p) => p.id === currentEntry.pageId) || INTERNAL_PAGES[0]
      : null;

  return (
    <div className="w-full h-full flex flex-col bg-[#f5f5f7] dark:bg-[#1e1e20] text-[#1d1d1f] dark:text-[#f5f5f7] overflow-hidden">
      {/* Toolbar */}
      <div className="h-12 bg-[#ececef] dark:bg-[#2a2a2d] border-b border-black/10 dark:border-white/10 flex items-center px-3 gap-2.5 shrink-0">
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            disabled={!currentTab || currentTab.hIdx <= 0}
            onClick={() => stepHistory(-1)}
            aria-label="Back"
            className="p-1.5 rounded hover:bg-black/8 dark:hover:bg-white/10 disabled:opacity-30"
          >
            <FaChevronLeft className="text-xs" />
          </button>
          <button
            type="button"
            disabled={!currentTab || currentTab.hIdx >= currentTab.history.length - 1}
            onClick={() => stepHistory(1)}
            aria-label="Forward"
            className="p-1.5 rounded hover:bg-black/8 dark:hover:bg-white/10 disabled:opacity-30"
          >
            <FaChevronRight className="text-xs" />
          </button>
          <button
            type="button"
            onClick={reloadCurrent}
            aria-label="Reload"
            className="p-1.5 rounded hover:bg-black/8 dark:hover:bg-white/10 opacity-75 hover:opacity-100"
          >
            <FaRedo className="text-[10px]" />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            navigate(urlDraft);
          }}
          className="flex-1 max-w-xl mx-auto flex items-center gap-2 bg-black/5 dark:bg-black/30 rounded-lg border border-black/10 dark:border-white/10 px-3 py-1 text-[12px]"
        >
          <FaShieldAlt className="opacity-45 text-[11px] shrink-0" />
          <input
            type="text"
            value={urlDraft}
            onChange={(e) => setUrlDraft(e.target.value)}
            placeholder="Search or enter website URL"
            className="flex-1 bg-transparent outline-none text-center font-medium min-w-0"
          />
          {currentEntry.url && (
            <button
              type="button"
              onClick={toggleBookmark}
              title={isBookmarked ? 'Remove Bookmark' : 'Bookmark Page'}
              className="opacity-65 hover:opacity-100 text-[11px] shrink-0"
            >
              {isBookmarked ? <FaBookmark className="text-[var(--macos-accent)]" /> : <FaRegBookmark />}
            </button>
          )}
        </form>

        <button
          type="button"
          onClick={openNewTab}
          title="New Tab"
          aria-label="New Tab"
          className="p-1.5 rounded-md hover:bg-black/10 dark:hover:bg-white/10 text-xs transition-colors"
        >
          <FaPlus />
        </button>
      </div>

      {/* Bookmarks Bar */}
      <div className="h-7 bg-[#f2f2f4] dark:bg-[#242427] border-b border-black/5 dark:border-white/5 flex items-center justify-center gap-4 px-4 text-[11px] shrink-0 overflow-x-auto scrollbar-none">
        <button
          type="button"
          onClick={() => navigate(makeStartEntry())}
          className="opacity-70 hover:opacity-100 whitespace-nowrap"
        >
          Start Page
        </button>
        {bookmarks.map((bm) => (
          <button
            key={bm.url}
            type="button"
            onClick={() => navigate(bm.url)}
            className="opacity-70 hover:opacity-100 whitespace-nowrap truncate max-w-[140px]"
          >
            {bm.title}
          </button>
        ))}
      </div>

      {/* Tabs */}
      <div className="h-8 bg-[#e5e5ea] dark:bg-[#222225] border-b border-black/10 dark:border-white/10 flex items-center px-2 gap-1 shrink-0 overflow-x-auto scrollbar-none">
        {tabs.map((tab) => {
          const active = tab.id === activeTabId;
          const entry = tab.history[tab.hIdx] || makeStartEntry();
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => selectTab(tab)}
              className={`flex items-center gap-2 px-3 h-6 rounded-md text-[11px] font-medium min-w-[120px] max-w-[200px] transition-colors ${
                active
                  ? 'bg-white dark:bg-[#38383c] shadow-sm'
                  : 'opacity-65 hover:bg-black/5 dark:hover:bg-white/10'
              }`}
            >
              <span className="truncate flex-1 text-left">{entry.title}</span>
              <span
                role="button"
                tabIndex={0}
                onClick={(e) => closeTab(e, tab.id)}
                className="opacity-50 hover:opacity-100 p-0.5"
              >
                <FaTimes className="text-[9px]" />
              </span>
            </button>
          );
        })}
      </div>

      {/* Viewport */}
      <div className="flex-1 overflow-y-auto scrollbar-macos">
        {currentEntry.kind === 'start' && (
          <div className="max-w-3xl mx-auto p-8">
            <div className="flex items-center gap-2.5 mb-5 opacity-85">
              <FaCompass className="text-xl text-[var(--macos-accent)]" />
              <h2 className="text-lg font-bold">Favorites</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
              {INTERNAL_PAGES.map((page) => (
                <button
                  key={page.id}
                  type="button"
                  onClick={() => navigate(page.domain)}
                  className="text-left rounded-xl overflow-hidden bg-white dark:bg-white/[0.06] border border-black/10 dark:border-white/10 hover:scale-[1.02] transition-transform"
                >
                  <div className="h-24 w-full" style={{ background: page.fallback }}>
                    <img
                      src={page.image}
                      alt={page.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-3">
                    <div className="text-[13px] font-semibold truncate">{page.title}</div>
                    <div className="text-[11px] opacity-55 truncate">{page.domain}</div>
                  </div>
                </button>
              ))}
            </div>

            <h3 className="text-xs font-semibold uppercase tracking-wide opacity-50 mb-3">
              Saved Bookmarks
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {bookmarks.map((bm) => (
                <div
                  key={bm.url}
                  className="group relative flex items-center gap-2 p-2.5 rounded-xl bg-white dark:bg-white/[0.06] border border-black/10 dark:border-white/10"
                >
                  <button
                    type="button"
                    onClick={() => navigate(bm.url)}
                    className="flex items-center gap-2 flex-1 min-w-0 text-left"
                  >
                    <FaGlobe className="text-[var(--macos-accent)] shrink-0 text-xs" />
                    <span className="text-xs font-medium truncate">{bm.title}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setBookmarks((prev) => prev.filter((b) => b.url !== bm.url))}
                    aria-label="Remove bookmark"
                    className="opacity-0 group-hover:opacity-60 hover:!opacity-100 text-[10px]"
                  >
                    <FaTimes />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {internalPage && (
          <div className="p-6 sm:p-8">
            <div className="max-w-3xl mx-auto rounded-2xl overflow-hidden bg-white dark:bg-white/[0.05] border border-black/10 dark:border-white/10 shadow-lg">
              <div className="h-56 sm:h-64 relative" style={{ background: internalPage.fallback }}>
                <img
                  src={internalPage.image}
                  alt={internalPage.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
                <div className="absolute bottom-5 left-6 right-6 text-white">
                  <div className="text-[12px] opacity-80 mb-1">{internalPage.domain}</div>
                  <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{internalPage.title}</h1>
                </div>
              </div>
              <div className="p-6 sm:p-7 space-y-5">
                <p className="text-[14px] leading-relaxed opacity-85">{internalPage.description}</p>
                <div className="pt-4 border-t border-black/10 dark:border-white/10 text-[12px] opacity-65">
                  {internalPage.stack.join(' · ')}
                </div>
              </div>
            </div>
          </div>
        )}

        {currentEntry.kind === 'external' && (
          <div className="w-full h-full flex flex-col">
            <div className="px-4 py-1.5 bg-amber-500/10 border-b border-amber-500/20 flex items-center justify-between text-[11px] shrink-0">
              <span className="truncate opacity-80">
                Previewing {currentEntry.url} (some websites block embedded frames)
              </span>
              <a
                href={currentEntry.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 font-medium text-[var(--macos-accent)] hover:underline shrink-0 ml-3"
              >
                Open in Tab <FaExternalLinkAlt className="text-[9px]" />
              </a>
            </div>
            <iframe
              key={`${currentEntry.url}-${currentTab.reloadKey}`}
              src={currentEntry.url}
              title={currentEntry.title}
              sandbox="allow-scripts allow-same-origin allow-forms"
              className="flex-1 w-full bg-white border-0"
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default SafariApp;
