import React from 'react';
import { useWindowStore } from '../store/windowStore';

const AboutApp = () => {
  const openWindow = useWindowStore((s) => s.openWindow);

  return (
    <div className="w-full h-full p-7 overflow-y-auto scrollbar-macos bg-[#f5f5f7] dark:bg-[#1e1e20] text-[#1d1d1f] dark:text-[#f5f5f7]">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 bg-white dark:bg-white/[0.05] p-6 rounded-2xl border border-black/10 dark:border-white/10">
          <img
            src="/privotech.png"
            alt="Privotech"
            className="w-28 h-28 rounded-full object-cover shadow-lg border-2 border-black/10 dark:border-white/15 shrink-0"
          />
          <div className="space-y-3 text-center sm:text-left">
            <div>
              <h1 className="text-2xl font-bold tracking-tight">Privotech</h1>
              <p className="text-[var(--macos-accent)] font-medium text-sm mt-0.5">
                Software Engineer & UI Designer
              </p>
            </div>
            <p className="opacity-75 leading-relaxed text-sm">
              I specialize in building responsive web applications, interactive operating system simulations, and clean component architectures that pair careful typography with smooth motion.
            </p>
            <div className="flex flex-wrap justify-center sm:justify-start gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => openWindow('projects', 'Projects')}
                className="px-4 py-1.5 rounded-lg bg-[var(--macos-accent)] text-white text-xs font-semibold hover:opacity-90 transition-opacity"
              >
                View Projects
              </button>
              <button
                type="button"
                onClick={() => openWindow('contact', 'Contact')}
                className="px-4 py-1.5 rounded-lg bg-black/8 dark:bg-white/12 text-xs font-semibold hover:bg-black/12 dark:hover:bg-white/18 transition-colors"
              >
                Contact Me
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-white dark:bg-white/[0.05] p-5 rounded-2xl border border-black/10 dark:border-white/10">
            <h3 className="text-[11px] font-semibold opacity-50 mb-1.5">Experience</h3>
            <p className="font-medium text-sm">5+ years building full-stack web software.</p>
          </div>
          <div className="bg-white dark:bg-white/[0.05] p-5 rounded-2xl border border-black/10 dark:border-white/10">
            <h3 className="text-[11px] font-semibold opacity-50 mb-1.5">Location</h3>
            <p className="font-medium text-sm">Global · Remote</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutApp;
