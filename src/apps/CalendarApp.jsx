import React, { useState, useEffect, useMemo } from 'react';
import { FaChevronLeft, FaChevronRight, FaPlus, FaTrash, FaSearch, FaEdit } from 'react-icons/fa';

const STORAGE_KEY = 'privotech_macos_calendar_v2';

const CATEGORIES = [
  { id: 'Work', color: '#0a84ff' },
  { id: 'Focus', color: '#30d158' },
  { id: 'Personal', color: '#ff9f0a' },
];

const getDateKey = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const defaultEvents = () => {
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  return {
    [getDateKey(today)]: [
      { id: 'e1', title: 'Design Review — macOS Sequoia', time: '10:00 AM', category: 'Work', color: '#0a84ff' },
      { id: 'e2', title: 'Deep Focus Coding Block', time: '2:00 PM', category: 'Focus', color: '#30d158' },
    ],
    [getDateKey(tomorrow)]: [
      { id: 'e3', title: 'Architecture Sync', time: '11:30 AM', category: 'Personal', color: '#ff9f0a' },
    ],
  };
};

const loadEvents = () => {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : defaultEvents();
  } catch {
    return defaultEvents();
  }
};

const CalendarApp = () => {
  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedKey, setSelectedKey] = useState(getDateKey(today));
  const [events, setEvents] = useState(loadEvents);
  const [newTitle, setNewTitle] = useState('');
  const [newTime, setNewTime] = useState('9:00 AM');
  const [newCat, setNewCat] = useState('Work');
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState('');

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
    } catch {
      // ignore storage errors
    }
  }, [events]);

  const monthLabel = new Date(viewYear, viewMonth, 1).toLocaleDateString([], {
    month: 'long',
    year: 'numeric',
  });

  const cells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const list = [];
    for (let i = 0; i < firstDay; i++) list.push(null);
    for (let d = 1; d <= daysInMonth; d++) list.push(new Date(viewYear, viewMonth, d));
    return list;
  }, [viewYear, viewMonth]);

  const goPrev = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else setViewMonth((m) => m - 1);
  };

  const goNext = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else setViewMonth((m) => m + 1);
  };

  const goToday = () => {
    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth());
    setSelectedKey(getDateKey(today));
  };

  const saveEvent = (e) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    const catObj = CATEGORIES.find((c) => c.id === newCat) || CATEGORIES[0];
    if (editingId) {
      setEvents((prev) => ({
        ...prev,
        [selectedKey]: (prev[selectedKey] || []).map((ev) =>
          ev.id === editingId
            ? { ...ev, title: newTitle.trim(), time: newTime.trim() || 'All Day', category: catObj.id, color: catObj.color }
            : ev,
        ),
      }));
      setEditingId(null);
    } else {
      const item = {
        id: `evt-${Date.now()}`,
        title: newTitle.trim(),
        time: newTime.trim() || 'All Day',
        category: catObj.id,
        color: catObj.color,
      };
      setEvents((prev) => ({
        ...prev,
        [selectedKey]: [...(prev[selectedKey] || []), item],
      }));
    }
    setNewTitle('');
  };

  const startEdit = (ev) => {
    setEditingId(ev.id);
    setNewTitle(ev.title);
    setNewTime(ev.time);
    setNewCat(ev.category || 'Work');
  };

  const removeEvent = (id) => {
    setEvents((prev) => ({
      ...prev,
      [selectedKey]: (prev[selectedKey] || []).filter((ev) => ev.id !== id),
    }));
    if (editingId === id) {
      setEditingId(null);
      setNewTitle('');
    }
  };

  const searchResults = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return null;
    const hits = [];
    Object.entries(events).forEach(([dateKey, list]) => {
      list.forEach((ev) => {
        if (ev.title.toLowerCase().includes(q) || (ev.category || '').toLowerCase().includes(q)) {
          hits.push({ ...ev, dateKey });
        }
      });
    });
    return hits;
  }, [events, search]);

  const selectedEvents = events[selectedKey] || [];
  const todayKey = getDateKey(today);

  return (
    <div className="w-full h-full flex bg-white dark:bg-[#1e1e20] text-[#1d1d1f] dark:text-[#f5f5f7]">
      <div className="flex-1 flex flex-col min-w-0">
        <div className="h-14 px-5 border-b border-black/10 dark:border-white/10 flex items-center justify-between gap-3 shrink-0">
          <h1 className="text-xl font-bold tracking-tight truncate">{monthLabel}</h1>
          <div className="flex items-center gap-2">
            <div className="hidden md:flex items-center gap-1.5 bg-black/5 dark:bg-black/25 rounded-lg px-2.5 py-1">
              <FaSearch className="text-[10px] opacity-45" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search events"
                className="bg-transparent outline-none text-[12px] w-28"
              />
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous Month"
                className="p-1.5 rounded-md hover:bg-black/8 dark:hover:bg-white/10"
              >
                <FaChevronLeft className="text-xs" />
              </button>
              <button
                type="button"
                onClick={goToday}
                className="px-3 py-1 rounded-md text-xs font-medium bg-black/8 dark:bg-white/10 hover:bg-black/12 dark:hover:bg-white/15"
              >
                Today
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next Month"
                className="p-1.5 rounded-md hover:bg-black/8 dark:hover:bg-white/10"
              >
                <FaChevronRight className="text-xs" />
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-7 border-b border-black/10 dark:border-white/10 text-[11px] font-semibold opacity-55 py-2 text-center shrink-0">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
            <div key={d}>{d}</div>
          ))}
        </div>

        <div className="flex-1 grid grid-cols-7 auto-rows-fr">
          {cells.map((dateObj, idx) => {
            if (!dateObj) {
              return (
                <div
                  key={`blank-${idx}`}
                  className="border-r border-b border-black/5 dark:border-white/5 bg-black/[0.015] dark:bg-white/[0.01]"
                />
              );
            }
            const key = getDateKey(dateObj);
            const isToday = key === todayKey;
            const isSelected = key === selectedKey;
            const dayEvents = events[key] || [];
            return (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setSelectedKey(key);
                  setEditingId(null);
                  setNewTitle('');
                }}
                className={`border-r border-b border-black/5 dark:border-white/5 p-1.5 flex flex-col items-start text-left transition-colors ${
                  isSelected
                    ? 'bg-[var(--macos-accent)]/12'
                    : 'hover:bg-black/[0.03] dark:hover:bg-white/[0.04]'
                }`}
              >
                <span
                  className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium tabular-nums ${
                    isToday ? 'bg-[#ff3b30] text-white font-semibold' : ''
                  }`}
                >
                  {dateObj.getDate()}
                </span>
                <div className="mt-1 w-full space-y-0.5 overflow-hidden">
                  {dayEvents.slice(0, 2).map((ev) => (
                    <div
                      key={ev.id}
                      className="text-[10px] px-1.5 py-0.5 rounded truncate text-white"
                      style={{ backgroundColor: ev.color }}
                    >
                      {ev.title}
                    </div>
                  ))}
                  {dayEvents.length > 2 && (
                    <div className="text-[9px] opacity-55 pl-1">+{dayEvents.length - 2} more</div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Agenda Sidebar */}
      <div className="w-64 border-l border-black/10 dark:border-white/10 bg-[#f6f6f8] dark:bg-[#252528] p-4 flex flex-col shrink-0">
        <div className="text-xs font-semibold opacity-55 mb-1">
          {searchResults ? 'Search Results' : 'Selected Day'}
        </div>
        <div className="text-base font-bold mb-3 tabular-nums">
          {searchResults
            ? `${searchResults.length} match${searchResults.length === 1 ? '' : 'es'}`
            : new Date(`${selectedKey}T12:00:00`).toLocaleDateString([], {
                weekday: 'short',
                month: 'short',
                day: 'numeric',
              })}
        </div>

        <div className="flex-1 space-y-2 overflow-y-auto scrollbar-macos">
          {(searchResults || selectedEvents).length === 0 ? (
            <div className="text-xs opacity-50 py-6 text-center">No events found</div>
          ) : (
            (searchResults || selectedEvents).map((ev) => (
              <div
                key={ev.id}
                className="p-2.5 rounded-xl bg-white dark:bg-white/[0.06] border border-black/5 dark:border-white/10 flex items-start justify-between gap-2"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: ev.color }} />
                    <div className="text-xs font-semibold leading-snug truncate">{ev.title}</div>
                  </div>
                  <div className="text-[10px] opacity-60 mt-0.5 tabular-nums">
                    {ev.dateKey ? `${ev.dateKey} · ` : ''}
                    {ev.time} · {ev.category || 'Work'}
                  </div>
                </div>
                {!searchResults && (
                  <div className="flex items-center gap-0.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => startEdit(ev)}
                      aria-label="Edit event"
                      className="p-1 opacity-45 hover:opacity-100"
                    >
                      <FaEdit className="text-[10px]" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeEvent(ev.id)}
                      aria-label="Delete event"
                      className="p-1 opacity-45 hover:opacity-100 hover:text-red-500"
                    >
                      <FaTrash className="text-[10px]" />
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        <form onSubmit={saveEvent} className="pt-3 mt-3 border-t border-black/10 dark:border-white/10 space-y-2">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder={editingId ? 'Edit event title' : 'New event title'}
            className="w-full px-2.5 py-1.5 rounded-lg bg-black/5 dark:bg-black/30 text-xs outline-none"
          />
          <div className="flex gap-1.5">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setNewCat(c.id)}
                className={`flex-1 py-1 rounded-md text-[10px] font-medium transition-opacity ${
                  newCat === c.id ? 'text-white opacity-100' : 'opacity-45 hover:opacity-80 bg-black/10 dark:bg-white/10'
                }`}
                style={newCat === c.id ? { backgroundColor: c.color } : undefined}
              >
                {c.id}
              </button>
            ))}
          </div>
          <div className="flex gap-1.5">
            <input
              type="text"
              value={newTime}
              onChange={(e) => setNewTime(e.target.value)}
              placeholder="Time"
              className="flex-1 px-2.5 py-1.5 rounded-lg bg-black/5 dark:bg-black/30 text-xs outline-none min-w-0"
            />
            <button
              type="submit"
              className="px-3 py-1.5 rounded-lg bg-[var(--macos-accent)] text-white text-xs font-semibold flex items-center gap-1 hover:opacity-90"
            >
              <FaPlus className="text-[10px]" /> {editingId ? 'Save' : 'Add'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CalendarApp;
