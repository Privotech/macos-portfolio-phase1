import React, { useState } from 'react';
import { FaExternalLinkAlt, FaCode } from 'react-icons/fa';
import { WALLPAPERS, ALBUM_ART } from '../data/wallpapers';
import { useWindowStore } from '../store/windowStore';

const PROJECTS = [
  {
    id: 'macos',
    title: 'MacBook Pro OS',
    category: 'Systems',
    description:
      'Interactive browser-based desktop environment with draggable/resizable windows, tiling, Spotlight search, Launchpad, Control Center, and persistent apps.',
    stack: ['React', 'Tailwind', 'Zustand', 'Framer Motion'],
    image: WALLPAPERS[0].src,
    openApp: { id: 'about-mac', title: 'About This Mac' },
  },
  {
    id: 'commerce',
    title: 'Studio Commerce',
    category: 'Full-Stack',
    description:
      'Scalable storefront platform with real-time inventory, cart persistence, and streamlined editorial merchandising.',
    stack: ['Next.js', 'Node.js', 'PostgreSQL', 'Stripe'],
    image: WALLPAPERS[2].src,
    openApp: { id: 'safari', title: 'Safari' },
  },
  {
    id: 'audio',
    title: 'Ambient Focus Player',
    category: 'Media',
    description:
      'Web Audio synthesizer music player synced live with system volume and Control Center playback controls.',
    stack: ['Web Audio API', 'React', 'Zustand'],
    image: ALBUM_ART.lofiDesk,
    openApp: { id: 'music', title: 'Music' },
  },
  {
    id: 'ide',
    title: 'Web Code Workbench',
    category: 'Systems',
    description:
      'Multi-tab code editor with syntax highlighting, explorer sidebar, and integrated terminal workflow.',
    stack: ['React', 'PrismJS', 'CSS'],
    image: ALBUM_ART.synthHorizon,
    openApp: { id: 'vscode', title: 'VS Code' },
  },
];

const ProjectsApp = () => {
  const [filter, setFilter] = useState('All');
  const openWindow = useWindowStore((s) => s.openWindow);

  const visible = filter === 'All' ? PROJECTS : PROJECTS.filter((p) => p.category === filter);

  return (
    <div className="w-full h-full bg-[#f5f5f7] dark:bg-[#1e1e20] text-[#1d1d1f] dark:text-[#f5f5f7] p-7 overflow-y-auto scrollbar-macos">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-7">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Selected Projects</h1>
            <p className="text-sm opacity-60 mt-1">
              Click any project to launch its interactive view inside the OS.
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 bg-black/5 dark:bg-white/10 rounded-lg self-start">
            {['All', 'Systems', 'Full-Stack', 'Media'].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  filter === tab
                    ? 'bg-white dark:bg-[#3a3a3e] shadow-sm'
                    : 'opacity-65 hover:opacity-100'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {visible.map((project) => (
            <div
              key={project.id}
              className="bg-white dark:bg-white/[0.05] border border-black/10 dark:border-white/10 rounded-2xl overflow-hidden flex flex-col"
            >
              <div className="h-36 w-full relative overflow-hidden bg-neutral-900">
                <img
                  src={project.image}
                  alt={project.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <div className="text-[11px] opacity-55 mb-1">{project.category}</div>
                <h3 className="text-base font-bold">{project.title}</h3>
                <p className="text-[13px] opacity-70 mt-1.5 leading-relaxed flex-1">
                  {project.description}
                </p>
                <div className="text-[11px] opacity-55 mt-4 mb-4">
                  {project.stack.join(' · ')}
                </div>
                <div className="flex items-center gap-4 pt-3 border-t border-black/10 dark:border-white/10">
                  <button
                    type="button"
                    onClick={() => openWindow(project.openApp.id, project.openApp.title)}
                    className="flex items-center gap-1.5 text-xs font-semibold text-[var(--macos-accent)] hover:opacity-80 transition-opacity"
                  >
                    <FaExternalLinkAlt className="text-[10px]" /> Open App
                  </button>
                  <button
                    type="button"
                    onClick={() => openWindow('vscode', 'VS Code')}
                    className="flex items-center gap-1.5 text-xs font-medium opacity-70 hover:opacity-100 transition-opacity"
                  >
                    <FaCode /> Inspect Code
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ProjectsApp;
