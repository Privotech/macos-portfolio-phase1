import React, { useState } from 'react';
import { FaEnvelope, FaGithub, FaLinkedin, FaTwitter, FaCheck } from 'react-icons/fa';
import { useOSStore } from '../store/osStore';

const ContactApp = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  const pushNotification = useOSStore((s) => s.pushNotification);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSent(true);
    pushNotification('Message Sent', `Thanks ${name.trim()}, your note has been logged.`);
    setName('');
    setEmail('');
    setMessage('');
    setTimeout(() => setSent(false), 3000);
  };

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText('hello@privotech.dev').catch(() => {});
    pushNotification('Email Copied', 'hello@privotech.dev copied to clipboard.');
  };

  return (
    <div className="w-full h-full bg-[#f5f5f7] dark:bg-[#1e1e20] text-[#1d1d1f] dark:text-[#f5f5f7] p-6 sm:p-8 overflow-y-auto scrollbar-macos flex items-center justify-center">
      <div className="w-full max-w-3xl bg-white dark:bg-white/[0.05] border border-black/10 dark:border-white/10 rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row gap-8 shadow-sm">
        <div className="flex-1 space-y-6">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Get in Touch</h1>
            <p className="text-sm opacity-65 mt-1.5 leading-relaxed">
              Open to interesting frontend engineering roles, product collaborations, and system design chats.
            </p>
          </div>

          <div className="space-y-2.5">
            <button
              type="button"
              onClick={handleCopyEmail}
              className="w-full flex items-center gap-3.5 p-3 rounded-xl bg-black/[0.03] dark:bg-white/[0.05] border border-black/5 dark:border-white/10 hover:bg-black/[0.06] dark:hover:bg-white/10 transition-colors text-left"
            >
              <span className="w-9 h-9 rounded-full bg-[#0a84ff]/15 text-[#0a84ff] flex items-center justify-center shrink-0">
                <FaEnvelope />
              </span>
              <span className="text-sm font-medium truncate">hello@privotech.dev</span>
            </button>
            <div className="flex items-center gap-3.5 p-3 rounded-xl bg-black/[0.03] dark:bg-white/[0.05] border border-black/5 dark:border-white/10">
              <span className="w-9 h-9 rounded-full bg-neutral-500/15 text-neutral-400 flex items-center justify-center shrink-0">
                <FaGithub />
              </span>
              <span className="text-sm font-medium truncate">github.com/privotech</span>
            </div>
            <div className="flex items-center gap-3.5 p-3 rounded-xl bg-black/[0.03] dark:bg-white/[0.05] border border-black/5 dark:border-white/10">
              <span className="w-9 h-9 rounded-full bg-[#0a66c2]/15 text-[#0a66c2] flex items-center justify-center shrink-0">
                <FaLinkedin />
              </span>
              <span className="text-sm font-medium truncate">linkedin.com/in/privotech</span>
            </div>
            <div className="flex items-center gap-3.5 p-3 rounded-xl bg-black/[0.03] dark:bg-white/[0.05] border border-black/5 dark:border-white/10">
              <span className="w-9 h-9 rounded-full bg-sky-500/15 text-sky-400 flex items-center justify-center shrink-0">
                <FaTwitter />
              </span>
              <span className="text-sm font-medium truncate">twitter.com/privotech</span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 space-y-4">
          <div className="space-y-1">
            <label className="text-xs font-medium opacity-70">Name</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              className="w-full rounded-lg px-3.5 py-2.5 text-sm bg-black/5 dark:bg-black/30 border border-black/10 dark:border-white/10 outline-none focus:border-[var(--macos-accent)]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium opacity-70">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-lg px-3.5 py-2.5 text-sm bg-black/5 dark:bg-black/30 border border-black/10 dark:border-white/10 outline-none focus:border-[var(--macos-accent)]"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-medium opacity-70">Message</label>
            <textarea
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="How can we work together?"
              className="w-full rounded-lg px-3.5 py-2.5 text-sm bg-black/5 dark:bg-black/30 border border-black/10 dark:border-white/10 outline-none focus:border-[var(--macos-accent)] resize-none"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-[var(--macos-accent)] text-white text-sm font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
          >
            {sent ? (
              <>
                <FaCheck /> Message Sent
              </>
            ) : (
              'Send Message'
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ContactApp;
