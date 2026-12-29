import React, { useState, useEffect, useMemo } from 'react';
import {
  FaInbox,
  FaPaperPlane,
  FaTrash,
  FaPen,
  FaReply,
  FaArchive,
  FaGithub,
  FaLinkedin,
  FaTimes,
  FaStar,
  FaRegStar,
  FaSearch,
  FaFileAlt,
  FaEnvelopeOpen,
  FaEnvelope,
  FaShare,
} from 'react-icons/fa';
import { useOSStore } from '../store/osStore';

const MAIL_STORAGE_KEY = 'privotech_macos_mail_v1';

const INITIAL_MAILS = [
  {
    id: 'm1',
    folder: 'Inbox',
    unread: true,
    starred: true,
    sender: 'GitHub',
    email: 'notifications@github.com',
    subject: 'Portfolio OS filesystem unified',
    time: '10:45 AM',
    icon: 'github',
    body: `Hi Privotech,\n\nYour MacBook Pro OS now shares a persistent POSIX virtual filesystem across Finder, Desktop, Dock Trash, Terminal, and VS Code.\n\nEvery folder or file you create persists automatically across reloads.`,
  },
  {
    id: 'm2',
    folder: 'Inbox',
    unread: false,
    starred: false,
    sender: 'LinkedIn',
    email: 'updates@linkedin.com',
    subject: 'Your macOS portfolio is gaining traction',
    time: 'Yesterday',
    icon: 'linkedin',
    body: `Hi Privotech,\n\nProduct designers and engineering managers spent an average of 4 minutes exploring your interactive MacBook Pro desktop portfolio this week.\n\nKeep shipping great work.`,
  },
  {
    id: 'm3',
    folder: 'Sent',
    unread: false,
    starred: false,
    sender: 'Privotech',
    email: 'hello@privotech.dev',
    subject: 'Re: Senior Frontend Engineering Role',
    time: 'Mon',
    icon: 'mail',
    body: `Hi there,\n\nThanks for reaching out! I'd love to walk through how I architected the interactive window manager, zsh shell engine, and built-in applications.\n\nBest,\nPrivotech`,
  },
];

function loadMails() {
  try {
    const raw = window.localStorage.getItem(MAIL_STORAGE_KEY);
    return raw ? JSON.parse(raw) : INITIAL_MAILS;
  } catch {
    return INITIAL_MAILS;
  }
}

const MailApp = () => {
  const [mailbox, setMailbox] = useState('Inbox');
  const [mails, setMails] = useState(loadMails);
  const [selectedId, setSelectedId] = useState('m1');
  const [search, setSearch] = useState('');
  const [composing, setComposing] = useState(false);
  const [draftId, setDraftId] = useState(null);
  const [draftTo, setDraftTo] = useState('');
  const [draftSubject, setDraftSubject] = useState('');
  const [draftBody, setDraftBody] = useState('');

  const pushNotification = useOSStore((s) => s.pushNotification);
  const setMailUnreadCount = useOSStore((s) => s.setMailUnreadCount);

  useEffect(() => {
    try {
      window.localStorage.setItem(MAIL_STORAGE_KEY, JSON.stringify(mails));
    } catch {
      // ignore quota errors
    }
    setMailUnreadCount(mails.filter((m) => m.folder === 'Inbox' && m.unread).length);
  }, [mails, setMailUnreadCount]);

  const visibleMails = useMemo(() => {
    const q = search.trim().toLowerCase();
    return mails.filter((m) => {
      const inBox = mailbox === 'Starred' ? m.starred && m.folder !== 'Trash' : m.folder === mailbox;
      if (!inBox) return false;
      if (!q) return true;
      return (
        m.subject.toLowerCase().includes(q) ||
        m.sender.toLowerCase().includes(q) ||
        m.body.toLowerCase().includes(q)
      );
    });
  }, [mails, mailbox, search]);

  const selectedMail = visibleMails.find((m) => m.id === selectedId) || visibleMails[0] || null;

  const moveMail = (id, targetFolder) => {
    setMails((prev) => prev.map((m) => (m.id === id ? { ...m, folder: targetFolder } : m)));
    pushNotification('Mail', `Moved message to ${targetFolder}.`);
  };

  const deleteForever = (id) => {
    setMails((prev) => prev.filter((m) => m.id !== id));
    pushNotification('Mail', 'Permanently deleted message.');
  };

  const toggleStar = (id, e) => {
    e?.stopPropagation();
    setMails((prev) => prev.map((m) => (m.id === id ? { ...m, starred: !m.starred } : m)));
  };

  const toggleUnread = (id) => {
    setMails((prev) => prev.map((m) => (m.id === id ? { ...m, unread: !m.unread } : m)));
  };

  const resetCompose = () => {
    setComposing(false);
    setDraftId(null);
    setDraftTo('');
    setDraftSubject('');
    setDraftBody('');
  };

  const saveDraft = () => {
    if (!draftTo.trim() && !draftSubject.trim() && !draftBody.trim()) {
      resetCompose();
      return;
    }
    const id = draftId || `d-${Date.now()}`;
    const entry = {
      id,
      folder: 'Drafts',
      unread: false,
      starred: false,
      sender: draftTo.trim() ? `Draft to: ${draftTo.trim()}` : '(Draft)',
      email: draftTo.trim(),
      subject: draftSubject.trim() || '(No Subject)',
      time: 'Draft',
      icon: 'mail',
      body: draftBody,
    };
    setMails((prev) => [entry, ...prev.filter((m) => m.id !== id)]);
    resetCompose();
    setMailbox('Drafts');
    setSelectedId(id);
    pushNotification('Mail', 'Saved message to Drafts.');
  };

  const handleSend = (e) => {
    e.preventDefault();
    if (!draftTo.trim() || !draftSubject.trim()) return;
    const sent = {
      id: `m-${Date.now()}`,
      folder: 'Sent',
      unread: false,
      starred: false,
      sender: `To: ${draftTo.trim()}`,
      email: draftTo.trim(),
      subject: draftSubject.trim(),
      time: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
      icon: 'mail',
      body: draftBody.trim() || '(No message content)',
    };
    setMails((prev) => [sent, ...prev.filter((m) => m.id !== draftId)]);
    resetCompose();
    setMailbox('Sent');
    setSelectedId(sent.id);
    pushNotification('Mail Sent', `Delivered to ${sent.email}`);
  };

  const mailboxItems = [
    { id: 'Inbox', icon: <FaInbox /> },
    { id: 'Starred', icon: <FaStar /> },
    { id: 'Sent', icon: <FaPaperPlane /> },
    { id: 'Drafts', icon: <FaFileAlt /> },
    { id: 'Archive', icon: <FaArchive /> },
    { id: 'Trash', icon: <FaTrash /> },
  ];

  const renderSenderBadge = (icon) => {
    if (icon === 'github') {
      return (
        <div className="w-10 h-10 rounded-full bg-neutral-800 text-white flex items-center justify-center shrink-0">
          <FaGithub />
        </div>
      );
    }
    if (icon === 'linkedin') {
      return (
        <div className="w-10 h-10 rounded-full bg-[#0a66c2] text-white flex items-center justify-center shrink-0">
          <FaLinkedin />
        </div>
      );
    }
    return (
      <div className="w-10 h-10 rounded-full bg-[var(--macos-accent)] text-white flex items-center justify-center shrink-0 font-semibold">
        P
      </div>
    );
  };

  return (
    <div className="w-full h-full flex bg-white dark:bg-[#1e1e20] text-[#1d1d1f] dark:text-[#f5f5f7] relative">
      {/* Mailboxes */}
      <div className="w-40 bg-[#f4f4f6] dark:bg-[#252528] border-r border-black/10 dark:border-white/10 p-3 flex flex-col gap-1 shrink-0">
        <div className="text-[11px] font-semibold opacity-45 px-2 mb-1">Mailboxes</div>
        {mailboxItems.map((box) => {
          const count =
            box.id === 'Starred'
              ? mails.filter((m) => m.starred && m.folder !== 'Trash').length
              : mails.filter((m) => m.folder === box.id).length;
          const active = mailbox === box.id;
          return (
            <button
              key={box.id}
              type="button"
              onClick={() => setMailbox(box.id)}
              className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg text-[13px] transition-colors ${
                active
                  ? 'bg-[var(--macos-accent)] text-white font-medium'
                  : 'hover:bg-black/5 dark:hover:bg-white/10'
              }`}
            >
              <span className="text-xs opacity-85">{box.icon}</span>
              <span className="flex-1 text-left">{box.id}</span>
              {count > 0 && <span className="text-[11px] tabular-nums opacity-75">{count}</span>}
            </button>
          );
        })}
      </div>

      {/* Message List */}
      <div className="w-64 sm:w-72 border-r border-black/10 dark:border-white/10 flex flex-col shrink-0">
        <div className="p-2.5 border-b border-black/10 dark:border-white/10 bg-[#fafafa] dark:bg-white/[0.03] shrink-0 space-y-2">
          <div className="flex items-center justify-between px-1">
            <span className="font-semibold text-sm">{mailbox}</span>
            <div className="flex items-center gap-1">
              {mailbox === 'Trash' && visibleMails.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setMails((prev) => prev.filter((m) => m.folder !== 'Trash'));
                    pushNotification('Mail', 'Emptied Trash.');
                  }}
                  className="text-[10px] px-2 py-0.5 rounded bg-red-500/15 text-red-500 hover:bg-red-500/25"
                >
                  Empty
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  resetCompose();
                  setComposing(true);
                }}
                title="New Message"
                aria-label="New Message"
                className="p-1.5 rounded-md text-[var(--macos-accent)] hover:bg-black/5 dark:hover:bg-white/10"
              >
                <FaPen className="text-xs" />
              </button>
            </div>
          </div>
          <div className="flex items-center gap-2 bg-black/5 dark:bg-black/25 rounded-lg px-2.5 py-1">
            <FaSearch className="text-[10px] opacity-45" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search mail…"
              className="bg-transparent outline-none text-[12px] w-full"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto scrollbar-macos">
          {visibleMails.length === 0 ? (
            <div className="p-6 text-center text-xs opacity-50">No messages in {mailbox}</div>
          ) : (
            visibleMails.map((mail) => {
              const isSelected = selectedMail?.id === mail.id;
              return (
                <button
                  key={mail.id}
                  type="button"
                  onClick={() => {
                    setSelectedId(mail.id);
                    setMails((prev) =>
                      prev.map((m) => (m.id === mail.id ? { ...m, unread: false } : m)),
                    );
                  }}
                  className={`w-full text-left p-3.5 border-b border-black/5 dark:border-white/5 transition-colors ${
                    isSelected
                      ? 'bg-[var(--macos-accent)]/15'
                      : 'hover:bg-black/5 dark:hover:bg-white/5'
                  }`}
                >
                  <div className="flex justify-between items-center gap-2 mb-0.5">
                    <span className={`text-[13px] truncate ${mail.unread ? 'font-bold' : 'font-medium'}`}>
                      {mail.sender}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span
                        role="button"
                        tabIndex={0}
                        onClick={(e) => toggleStar(mail.id, e)}
                        className="text-[10px] opacity-70 hover:opacity-100"
                      >
                        {mail.starred ? <FaStar className="text-amber-400" /> : <FaRegStar />}
                      </span>
                      <span className="text-[10px] opacity-55 tabular-nums">{mail.time}</span>
                    </div>
                  </div>
                  <div className="text-[12px] font-medium truncate opacity-90">{mail.subject}</div>
                  <div className="text-[11px] opacity-55 line-clamp-2 mt-0.5">{mail.body}</div>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Reading Pane */}
      <div className="flex-1 flex flex-col min-w-0">
        {selectedMail ? (
          <>
            <div className="h-12 border-b border-black/10 dark:border-white/10 flex items-center justify-end px-4 gap-1.5 shrink-0 bg-[#fafafa] dark:bg-white/[0.03]">
              {selectedMail.folder === 'Drafts' && (
                <button
                  type="button"
                  onClick={() => {
                    setDraftId(selectedMail.id);
                    setDraftTo(selectedMail.email);
                    setDraftSubject(selectedMail.subject === '(No Subject)' ? '' : selectedMail.subject);
                    setDraftBody(selectedMail.body);
                    setComposing(true);
                  }}
                  className="px-2.5 py-1 rounded-md text-xs font-medium bg-[var(--macos-accent)] text-white mr-auto"
                >
                  Edit Draft
                </button>
              )}
              <button
                type="button"
                onClick={() => toggleUnread(selectedMail.id)}
                title={selectedMail.unread ? 'Mark Read' : 'Mark Unread'}
                className="p-2 rounded-md hover:bg-black/5 dark:hover:bg-white/10 opacity-75 hover:opacity-100"
              >
                {selectedMail.unread ? <FaEnvelopeOpen className="text-xs" /> : <FaEnvelope className="text-xs" />}
              </button>
              <button
                type="button"
                onClick={() => {
                  resetCompose();
                  setDraftTo(selectedMail.email);
                  setDraftSubject(`Re: ${selectedMail.subject}`);
                  setComposing(true);
                }}
                title="Reply"
                className="p-2 rounded-md hover:bg-black/5 dark:hover:bg-white/10 opacity-75 hover:opacity-100"
              >
                <FaReply className="text-xs" />
              </button>
              <button
                type="button"
                onClick={() => {
                  resetCompose();
                  setDraftSubject(`Fwd: ${selectedMail.subject}`);
                  setDraftBody(`\n\n--- Forwarded ---\n${selectedMail.body}`);
                  setComposing(true);
                }}
                title="Forward"
                className="p-2 rounded-md hover:bg-black/5 dark:hover:bg-white/10 opacity-75 hover:opacity-100"
              >
                <FaShare className="text-xs" />
              </button>
              <button
                type="button"
                onClick={() => moveMail(selectedMail.id, 'Archive')}
                title="Archive"
                className="p-2 rounded-md hover:bg-black/5 dark:hover:bg-white/10 opacity-75 hover:opacity-100"
              >
                <FaArchive className="text-xs" />
              </button>
              <button
                type="button"
                onClick={() =>
                  selectedMail.folder === 'Trash'
                    ? deleteForever(selectedMail.id)
                    : moveMail(selectedMail.id, 'Trash')
                }
                title={selectedMail.folder === 'Trash' ? 'Delete Permanently' : 'Move to Trash'}
                className="p-2 rounded-md hover:bg-red-500/15 hover:text-red-500 opacity-75 hover:opacity-100"
              >
                <FaTrash className="text-xs" />
              </button>
            </div>
            <div className="flex-1 p-7 overflow-y-auto scrollbar-macos select-text">
              <h1 className="text-xl font-bold mb-4">{selectedMail.subject}</h1>
              <div className="flex items-center gap-3 mb-6 pb-5 border-b border-black/10 dark:border-white/10">
                {renderSenderBadge(selectedMail.icon)}
                <div className="min-w-0">
                  <div className="font-semibold text-[13px] truncate">{selectedMail.sender}</div>
                  <div className="text-[11px] opacity-60 truncate">{selectedMail.email}</div>
                </div>
                <div className="ml-auto text-[11px] opacity-55 tabular-nums">{selectedMail.time}</div>
              </div>
              <div className="text-[14px] leading-relaxed whitespace-pre-wrap opacity-90 max-w-2xl">
                {selectedMail.body}
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-sm opacity-45">
            No Message Selected
          </div>
        )}
      </div>

      {/* Compose Sheet */}
      {composing && (
        <div className="absolute inset-0 bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-4 z-20">
          <form
            onSubmit={handleSend}
            className="w-full max-w-md glass-popover rounded-2xl p-4 flex flex-col gap-3 text-[var(--macos-text)]"
          >
            <div className="flex items-center justify-between pb-2 border-b border-black/10 dark:border-white/10">
              <span className="font-semibold text-sm">New Message</span>
              <button
                type="button"
                onClick={resetCompose}
                className="p-1 rounded hover:bg-black/10 dark:hover:bg-white/10"
              >
                <FaTimes className="text-xs" />
              </button>
            </div>
            <input
              type="email"
              required
              value={draftTo}
              onChange={(e) => setDraftTo(e.target.value)}
              placeholder="To: name@example.com"
              className="px-3 py-2 rounded-lg bg-black/5 dark:bg-black/25 outline-none text-sm"
            />
            <input
              type="text"
              required
              value={draftSubject}
              onChange={(e) => setDraftSubject(e.target.value)}
              placeholder="Subject"
              className="px-3 py-2 rounded-lg bg-black/5 dark:bg-black/25 outline-none text-sm"
            />
            <textarea
              rows={5}
              value={draftBody}
              onChange={(e) => setDraftBody(e.target.value)}
              placeholder="Write your message…"
              className="px-3 py-2 rounded-lg bg-black/5 dark:bg-black/25 outline-none text-sm resize-none"
            />
            <div className="flex justify-between items-center gap-2">
              <button
                type="button"
                onClick={saveDraft}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-black/10 dark:bg-white/10 hover:bg-black/15"
              >
                Save Draft
              </button>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={resetCompose}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-black/10 dark:bg-white/10 hover:bg-black/15"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg text-xs font-medium bg-[var(--macos-accent)] text-white hover:opacity-90"
                >
                  Send
                </button>
              </div>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default MailApp;
