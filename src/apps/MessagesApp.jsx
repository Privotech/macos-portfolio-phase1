import React, { useState, useRef, useEffect, useMemo } from 'react';
import { FaPaperPlane, FaPlus, FaSearch, FaTrash, FaTimes } from 'react-icons/fa';

const STORAGE_KEY = 'privotech_macos_messages_v1';

const GRADIENTS = [
  'from-blue-500 to-indigo-500',
  'from-emerald-500 to-teal-500',
  'from-purple-500 to-pink-500',
  'from-orange-500 to-amber-500',
];

const INITIAL_THREADS = [
  {
    id: 'recruiter',
    name: 'Recruiter',
    avatar: 'R',
    gradient: 'from-blue-500 to-indigo-500',
    time: '10:42 AM',
    messages: [
      { id: 1, from: 'them', text: 'Hi Privotech! I came across your MacBook Pro OS portfolio and was really impressed.', reaction: '' },
      { id: 2, from: 'me', text: 'Thank you! I built it to feel like a real macOS desktop in the browser.', reaction: '❤️' },
      { id: 3, from: 'them', text: 'Would you be open to discussing a senior frontend role with our team?', reaction: '' },
    ],
  },
  {
    id: 'client',
    name: 'Product Team',
    avatar: 'P',
    gradient: 'from-emerald-500 to-teal-500',
    time: 'Yesterday',
    messages: [
      { id: 1, from: 'them', text: 'The new window tiling and Control Center sliders feel super snappy.', reaction: '' },
      { id: 2, from: 'me', text: 'Glad you like it! Let me know if you want any extra apps added.', reaction: '👍' },
    ],
  },
];

function loadThreads() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : INITIAL_THREADS;
  } catch {
    return INITIAL_THREADS;
  }
}

const TAPBACKS = ['👍', '❤️', '😂', ''];

const MessagesApp = () => {
  const [threads, setThreads] = useState(loadThreads);
  const [activeId, setActiveId] = useState(() => loadThreads()[0]?.id || null);
  const [draft, setDraft] = useState('');
  const [search, setSearch] = useState('');
  const [addingContact, setAddingContact] = useState(false);
  const [newName, setNewName] = useState('');
  const endRef = useRef(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(threads));
    } catch {
      // ignore quota errors
    }
  }, [threads]);

  const filteredThreads = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return threads;
    return threads.filter(
      (t) =>
        t.name.toLowerCase().includes(q) ||
        t.messages.some((m) => m.text.toLowerCase().includes(q)),
    );
  }, [threads, search]);

  const activeThread = threads.find((t) => t.id === activeId) || filteredThreads[0] || null;

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeThread?.messages.length, activeThread?.id]);

  const sendMessage = (e) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || !activeThread) return;
    const nowLabel = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    setThreads((prev) =>
      prev.map((t) =>
        t.id === activeThread.id
          ? {
              ...t,
              time: nowLabel,
              messages: [...t.messages, { id: Date.now(), from: 'me', text, reaction: '' }],
            }
          : t,
      ),
    );
    setDraft('');
  };

  const cycleReaction = (msgId) => {
    if (!activeThread) return;
    setThreads((prev) =>
      prev.map((t) =>
        t.id === activeThread.id
          ? {
              ...t,
              messages: t.messages.map((m) => {
                if (m.id !== msgId) return m;
                const idx = TAPBACKS.indexOf(m.reaction || '');
                return { ...m, reaction: TAPBACKS[(idx + 1) % TAPBACKS.length] };
              }),
            }
          : t,
      ),
    );
  };

  const createThread = (e) => {
    e.preventDefault();
    const clean = newName.trim();
    if (!clean) return;
    const t = {
      id: `chat-${Date.now()}`,
      name: clean,
      avatar: clean[0].toUpperCase(),
      gradient: GRADIENTS[threads.length % GRADIENTS.length],
      time: 'Now',
      messages: [],
    };
    setThreads((prev) => [t, ...prev]);
    setActiveId(t.id);
    setNewName('');
    setAddingContact(false);
  };

  const deleteThread = (id) => {
    setThreads((prev) => {
      const next = prev.filter((t) => t.id !== id);
      if (activeId === id) setActiveId(next[0]?.id || null);
      return next;
    });
  };

  return (
    <div className="w-full h-full flex bg-white dark:bg-[#1e1e20] text-[#1d1d1f] dark:text-[#f5f5f7] relative">
      {/* Conversations */}
      <div className="w-60 border-r border-black/10 dark:border-white/10 bg-[#f4f4f6] dark:bg-[#252528] flex flex-col shrink-0">
        <div className="p-2.5 border-b border-black/10 dark:border-white/10 space-y-2 shrink-0">
          <div className="flex items-center justify-between px-1">
            <span className="font-semibold text-sm">Messages</span>
            <button
              type="button"
              onClick={() => setAddingContact(true)}
              title="New Conversation"
              className="p-1.5 rounded-md text-[var(--macos-accent)] hover:bg-black/5 dark:hover:bg-white/10"
            >
              <FaPlus className="text-xs" />
            </button>
          </div>
          <div className="flex items-center gap-2 bg-black/5 dark:bg-black/25 rounded-lg px-2.5 py-1">
            <FaSearch className="text-[10px] opacity-45" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search"
              className="bg-transparent outline-none text-[12px] w-full"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-1 scrollbar-macos">
          {filteredThreads.map((thread) => {
            const isActive = thread.id === activeThread?.id;
            const lastMsg = thread.messages[thread.messages.length - 1];
            return (
              <button
                key={thread.id}
                type="button"
                onClick={() => setActiveId(thread.id)}
                className={`w-full text-left flex items-center gap-3 p-2.5 rounded-xl transition-colors ${
                  isActive
                    ? 'bg-[var(--macos-accent)] text-white'
                    : 'hover:bg-black/5 dark:hover:bg-white/10'
                }`}
              >
                <div
                  className={`w-9 h-9 rounded-full bg-gradient-to-tr ${thread.gradient} flex items-center justify-center font-bold text-white text-sm shrink-0`}
                >
                  {thread.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-baseline gap-1">
                    <span className="font-semibold text-[13px] truncate">{thread.name}</span>
                    <span className={`text-[10px] shrink-0 tabular-nums ${isActive ? 'text-white/80' : 'opacity-50'}`}>
                      {thread.time}
                    </span>
                  </div>
                  <div className={`text-[11px] truncate ${isActive ? 'text-white/85' : 'opacity-60'}`}>
                    {lastMsg?.text || 'No messages yet'}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Chat Pane */}
      <div className="flex-1 flex flex-col min-w-0">
        {activeThread ? (
          <>
            <div className="h-12 px-4 border-b border-black/10 dark:border-white/10 bg-[#fafafa] dark:bg-white/[0.03] flex items-center justify-between shrink-0">
              <div className="w-6" />
              <div className="text-center">
                <div className="text-[13px] font-semibold">{activeThread.name}</div>
                <div className="text-[10px] opacity-55">iMessage · Double-click message to react</div>
              </div>
              <button
                type="button"
                onClick={() => deleteThread(activeThread.id)}
                title="Delete Conversation"
                className="p-1.5 rounded hover:bg-red-500/15 hover:text-red-500 opacity-55 hover:opacity-100"
              >
                <FaTrash className="text-[11px]" />
              </button>
            </div>

            <div className="flex-1 p-5 flex flex-col gap-3 overflow-y-auto scrollbar-macos select-text">
              {activeThread.messages.length === 0 && (
                <div className="text-center text-xs opacity-45 py-10">
                  Start a conversation with {activeThread.name}
                </div>
              )}
              {activeThread.messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.from === 'me' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    onDoubleClick={() => cycleReaction(msg.id)}
                    title="Double-click to react"
                    className={`relative px-3.5 py-2 rounded-2xl text-[13px] leading-relaxed max-w-[78%] cursor-pointer ${
                      msg.from === 'me'
                        ? 'bg-[var(--macos-accent)] text-white rounded-br-sm'
                        : 'bg-black/8 dark:bg-white/12 rounded-bl-sm'
                    }`}
                  >
                    {msg.text}
                    {msg.reaction && (
                      <span
                        className={`absolute -top-2.5 ${
                          msg.from === 'me' ? '-left-2' : '-right-2'
                        } text-[12px] bg-white dark:bg-[#2c2c2e] rounded-full px-1 shadow border border-black/10 dark:border-white/15`}
                      >
                        {msg.reaction}
                      </span>
                    )}
                  </div>
                </div>
              ))}
              <div ref={endRef} />
            </div>

            <form onSubmit={sendMessage} className="p-3 border-t border-black/10 dark:border-white/10 shrink-0">
              <div className="flex items-center gap-2 bg-black/5 dark:bg-black/30 rounded-full pl-4 pr-1.5 py-1.5 border border-black/10 dark:border-white/10">
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="iMessage"
                  className="flex-1 bg-transparent border-none outline-none text-[13px] min-w-0"
                />
                <button
                  type="submit"
                  aria-label="Send message"
                  className="w-7 h-7 rounded-full bg-[var(--macos-accent)] text-white flex items-center justify-center hover:opacity-90 shrink-0"
                >
                  <FaPaperPlane className="text-[10px]" />
                </button>
              </div>
            </form>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-sm opacity-45">
            Select or create a conversation
          </div>
        )}
      </div>

      {/* New Thread Modal */}
      {addingContact && (
        <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-4 z-20">
          <form onSubmit={createThread} className="w-full max-w-xs glass-popover rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-sm">New Conversation</span>
              <button type="button" onClick={() => setAddingContact(false)}>
                <FaTimes className="text-xs opacity-60" />
              </button>
            </div>
            <input
              type="text"
              autoFocus
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="Contact or team name"
              className="w-full px-3 py-2 rounded-lg bg-black/5 dark:bg-black/25 outline-none text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setAddingContact(false)}
                className="px-3 py-1.5 rounded-lg text-xs bg-black/10 dark:bg-white/10"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-1.5 rounded-lg text-xs bg-[var(--macos-accent)] text-white font-medium"
              >
                Start
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default MessagesApp;
