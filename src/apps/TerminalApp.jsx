import React, { useState, useEffect, useRef } from 'react';
import { FaPlus, FaTimes } from 'react-icons/fa';
import { useWindowStore } from '../store/windowStore';
import { useFSStore, HOME_DIR } from '../store/fsStore';
import {
  DEFAULT_ENV,
  DEFAULT_ALIASES,
  executeCommandLine,
  formatShortPath,
  getCompletions,
} from '../lib/shellEngine';

const HISTORY_KEY = 'privotech_terminal_history_v1';

function loadSavedHistory() {
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function createTab(id, ttyNum) {
  return {
    id,
    tty: `ttys00${ttyNum}`,
    cwd: HOME_DIR,
    prevCwd: HOME_DIR,
    env: { ...DEFAULT_ENV },
    aliases: { ...DEFAULT_ALIASES },
    history: [
      { type: 'system', text: `Last login: ${new Date().toLocaleString()} on ttys00${ttyNum}` },
      { type: 'system', text: 'macOS Sequoia zsh 5.9 — live filesystem synced with Finder, Desktop & VS Code.' },
      { type: 'system', text: 'Try: help · ls -la · mkdir ~/Desktop/Demo · neofetch · open safari' },
    ],
  };
}

const TerminalApp = () => {
  const openWindow = useWindowStore((s) => s.openWindow);
  const fs = useFSStore();

  const [tabs, setTabs] = useState(() => [createTab(1, 1)]);
  const [activeTabId, setActiveTabId] = useState(1);
  const [nextId, setNextId] = useState(2);
  const [input, setInput] = useState('');
  const [cmdHistory, setCmdHistory] = useState(() => loadSavedHistory());
  const [cmdIdx, setCmdIdx] = useState(-1);

  const endRef = useRef(null);
  const inputRef = useRef(null);

  const activeTab = tabs.find((t) => t.id === activeTabId) || tabs[0];

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeTab?.history?.length, activeTabId]);

  useEffect(() => {
    try {
      window.localStorage.setItem(HISTORY_KEY, JSON.stringify(cmdHistory.slice(-150)));
    } catch {
      // ignore storage quota errors
    }
  }, [cmdHistory]);

  const updateTab = (id, updater) => {
    setTabs((prev) => prev.map((t) => (t.id === id ? updater(t) : t)));
  };

  const addTab = () => {
    const id = nextId;
    setNextId((n) => n + 1);
    setTabs((prev) => [...prev, createTab(id, id)]);
    setActiveTabId(id);
    setInput('');
    setCmdIdx(-1);
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  const closeTab = (e, id) => {
    e.stopPropagation();
    if (tabs.length === 1) {
      updateTab(id, (t) => ({ ...t, history: [], cwd: HOME_DIR }));
      return;
    }
    const remaining = tabs.filter((t) => t.id !== id);
    setTabs(remaining);
    if (activeTabId === id) {
      setActiveTabId(remaining[remaining.length - 1].id);
    }
  };

  const runCommand = (raw) => {
    const prompt = `privotech@MacBook-Pro ${formatShortPath(activeTab.cwd)} %`;
    const newEntries = [{ type: 'input', prompt, text: raw }];

    const updatedCmdHistory = raw.trim() ? [...cmdHistory, raw] : cmdHistory;
    if (raw.trim()) {
      setCmdHistory(updatedCmdHistory);
      setCmdIdx(-1);
    }

    const res = executeCommandLine(raw, {
      fs: useFSStore.getState(),
      openWindow,
      cwd: activeTab.cwd,
      prevCwd: activeTab.prevCwd,
      env: activeTab.env,
      aliases: activeTab.aliases,
      cmdHistory: updatedCmdHistory,
    });

    if (res.clear) {
      updateTab(activeTab.id, (t) => ({
        ...t,
        cwd: res.cwd,
        prevCwd: res.prevCwd,
        env: res.env,
        aliases: res.aliases,
        history: [],
      }));
      return;
    }

    if (res.output) newEntries.push({ type: 'output', text: res.output });
    if (res.error) newEntries.push({ type: 'error', text: res.error });

    updateTab(activeTab.id, (t) => ({
      ...t,
      cwd: res.cwd,
      prevCwd: res.prevCwd,
      env: res.env,
      aliases: res.aliases,
      history: [...t.history, ...newEntries],
    }));

    if (res.exit && tabs.length > 1) {
      const remaining = tabs.filter((t) => t.id !== activeTab.id);
      setTabs(remaining);
      setActiveTabId(remaining[remaining.length - 1].id);
    }
  };

  const handleKeyDown = (e) => {
    if (e.ctrlKey && e.key.toLowerCase() === 'c') {
      e.preventDefault();
      const prompt = `privotech@MacBook-Pro ${formatShortPath(activeTab.cwd)} %`;
      updateTab(activeTab.id, (t) => ({
        ...t,
        history: [...t.history, { type: 'input', prompt, text: `${input}^C` }],
      }));
      setInput('');
      return;
    }

    if (e.ctrlKey && e.key.toLowerCase() === 'l') {
      e.preventDefault();
      updateTab(activeTab.id, (t) => ({ ...t, history: [] }));
      return;
    }

    if (e.key === 'Enter') {
      runCommand(input);
      setInput('');
      return;
    }

    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (cmdHistory.length > 0 && cmdIdx < cmdHistory.length - 1) {
        const next = cmdIdx + 1;
        setCmdIdx(next);
        setInput(cmdHistory[cmdHistory.length - 1 - next]);
      }
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (cmdIdx > 0) {
        const next = cmdIdx - 1;
        setCmdIdx(next);
        setInput(cmdHistory[cmdHistory.length - 1 - next]);
      } else {
        setCmdIdx(-1);
        setInput('');
      }
      return;
    }

    if (e.key === 'Tab') {
      e.preventDefault();
      const matches = getCompletions(input, activeTab.cwd, fs);
      if (matches.length === 1) {
        const parts = input.split(/\s+/);
        if (input.endsWith(' ')) {
          setInput(`${input}${matches[0]}`);
        } else {
          parts[parts.length - 1] = matches[0];
          setInput(parts.join(' '));
        }
      } else if (matches.length > 1) {
        const prompt = `privotech@MacBook-Pro ${formatShortPath(activeTab.cwd)} %`;
        updateTab(activeTab.id, (t) => ({
          ...t,
          history: [
            ...t.history,
            { type: 'input', prompt, text: input },
            { type: 'system', text: matches.join('   ') },
          ],
        }));
      }
    }
  };

  return (
    <div className="w-full h-full flex flex-col bg-[#141518] text-[#e5e5ea] font-mono select-text">
      {/* Terminal Tab Bar */}
      <div className="h-8 bg-[#222327] border-b border-white/10 flex items-center shrink-0 select-none">
        <div className="flex-1 flex items-center h-full overflow-x-auto scrollbar-none">
          {tabs.map((tab) => {
            const active = tab.id === activeTab.id;
            return (
              <div
                key={tab.id}
                onClick={() => {
                  setActiveTabId(tab.id);
                  setTimeout(() => inputRef.current?.focus(), 0);
                }}
                className={`h-full px-3 flex items-center gap-2 text-[11px] font-sans cursor-pointer border-r border-white/10 min-w-[130px] max-w-[200px] transition-colors ${
                  active ? 'bg-[#141518] text-white' : 'text-white/55 hover:bg-white/5 hover:text-white/80'
                }`}
              >
                <span className="truncate flex-1">
                  {formatShortPath(tab.cwd)} — zsh
                </span>
                <button
                  type="button"
                  onClick={(e) => closeTab(e, tab.id)}
                  aria-label="Close Tab"
                  className="p-0.5 rounded hover:bg-white/15 opacity-70 hover:opacity-100"
                >
                  <FaTimes className="text-[9px]" />
                </button>
              </div>
            );
          })}
        </div>
        <button
          type="button"
          onClick={addTab}
          title="New Terminal Tab"
          aria-label="New Tab"
          className="h-full px-3 hover:bg-white/10 text-white/70 hover:text-white transition-colors border-l border-white/10"
        >
          <FaPlus className="text-[10px]" />
        </button>
      </div>

      {/* Scrollback & Prompt */}
      <div
        className="flex-1 p-4 text-[13px] leading-[1.45] overflow-y-auto scrollbar-macos cursor-text"
        onClick={() => inputRef.current?.focus()}
      >
        <div className="space-y-1 whitespace-pre-wrap break-words">
          {activeTab.history.map((line, i) => {
            if (line.type === 'input') {
              return (
                <div key={i} className="flex flex-wrap gap-x-2">
                  <span className="text-[#30d158] font-medium">{line.prompt}</span>
                  <span className="text-white">{line.text}</span>
                </div>
              );
            }
            if (line.type === 'error') {
              return (
                <div key={i} className="text-[#ff6961]">
                  {line.text}
                </div>
              );
            }
            if (line.type === 'system') {
              return (
                <div key={i} className="text-white/45">
                  {line.text}
                </div>
              );
            }
            return (
              <div key={i} className="text-white/90">
                {line.text}
              </div>
            );
          })}
        </div>

        <div className="flex items-center gap-2 mt-1.5">
          <span className="text-[#30d158] font-medium shrink-0">
            privotech@MacBook-Pro {formatShortPath(activeTab.cwd)} %
          </span>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            autoFocus
            autoComplete="off"
            spellCheck="false"
            className="flex-1 bg-transparent outline-none text-white caret-white min-w-0"
          />
        </div>
        <div ref={endRef} />
      </div>
    </div>
  );
};

export default TerminalApp;
