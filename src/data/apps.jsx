import React from 'react';
import {
  FaTerminal,
  FaEnvelope,
  FaMusic,
  FaCog,
  FaCompass,
  FaCalculator,
  FaStickyNote,
} from 'react-icons/fa';
import { SiGooglemessages } from 'react-icons/si';
import { VscCode } from 'react-icons/vsc';
import MacFolderIcon from '../components/icons/MacFolderIcon';

const Squircle = ({ gradient, children, border = 'rgba(255,255,255,0.28)' }) => (
  <div
    className="w-full h-full rounded-[22.5%] flex items-center justify-center relative overflow-hidden shadow-[0_8px_18px_rgba(0,0,0,0.34),inset_0_1px_1px_rgba(255,255,255,0.48)]"
    style={{ background: gradient, border: `0.5px solid ${border}` }}
  >
    {/* Subtle Apple HIG top sheen */}
    <div
      className="absolute inset-x-0 top-0 h-[42%] pointer-events-none"
      style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 100%)' }}
    />
    <div className="relative z-10 w-full h-full flex items-center justify-center">{children}</div>
  </div>
);

const LiveCalendarIcon = () => {
  const now = new Date();
  const weekday = now.toLocaleDateString([], { weekday: 'short' }).toUpperCase();
  const day = now.getDate();
  return (
    <Squircle gradient="linear-gradient(180deg, #ffffff 0%, #f1f2f6 100%)" border="rgba(0,0,0,0.12)">
      <div className="w-full h-full flex flex-col">
        <div className="h-[30%] bg-gradient-to-b from-[#ff5e57] to-[#e53935] flex items-center justify-center">
          <span className="text-[7px] sm:text-[8px] font-bold tracking-wider text-white leading-none">
            {weekday}
          </span>
        </div>
        <div className="flex-1 flex items-center justify-center">
          <span className="text-[19px] sm:text-[22px] font-light text-[#1d1d1f] tabular-nums leading-none -mt-0.5">
            {day}
          </span>
        </div>
      </div>
    </Squircle>
  );
};

const FinderIcon = () => (
  <Squircle gradient="linear-gradient(180deg, #e8f5ff 0%, #cde7ff 100%)" border="rgba(0,0,0,0.12)">
    <div className="w-full h-full relative flex">
      <div className="w-[52%] h-full bg-gradient-to-b from-[#3aa2ff] to-[#1768e5]" />
      <div className="flex-1 h-full bg-gradient-to-b from-[#e6f3ff] to-[#c4e2ff]" />
      {/* Eyes */}
      <div className="absolute top-[28%] left-[27%] w-[7%] h-[16%] bg-[#1a2233] rounded-full" />
      <div className="absolute top-[28%] right-[24%] w-[7%] h-[16%] bg-[#1a2233] rounded-full" />
      {/* Nose bridge */}
      <div className="absolute top-[22%] left-[47%] w-[8%] h-[36%] border-r-[2.5px] border-b-[2.5px] border-[#1a2233]/75 rounded-br-sm" />
      {/* Smile */}
      <div className="absolute bottom-[20%] left-[20%] right-[20%] h-[22%] border-b-[3px] border-[#1a2233]/85 rounded-b-full" />
    </div>
  </Squircle>
);

const LaunchpadIcon = () => (
  <Squircle gradient="linear-gradient(180deg, #32353d 0%, #1c1e24 100%)">
    <div className="grid grid-cols-3 gap-[9%] w-[62%] h-[62%]">
      {[
        '#ff5f57', '#ff9f0a', '#ffd60a',
        '#30d158', '#64d2ff', '#0a84ff',
        '#bf5af2', '#ff375f', '#e5e5ea',
      ].map((c) => (
        <span key={c} className="rounded-[24%] w-full h-full shadow-sm" style={{ backgroundColor: c }} />
      ))}
    </div>
  </Squircle>
);

const NotesIcon = () => (
  <Squircle gradient="linear-gradient(180deg, #fefcf5 0%, #f1ede2 100%)" border="rgba(0,0,0,0.12)">
    <div className="w-full h-full flex flex-col">
      <div className="h-[26%] bg-gradient-to-b from-[#ffdf59] to-[#f5b400] border-b border-dashed border-[#c99200]/50" />
      <div className="flex-1 px-[14%] py-[12%] flex flex-col justify-between">
        <span className="h-[2px] w-full bg-black/15 rounded-full" />
        <span className="h-[2px] w-[85%] bg-black/15 rounded-full" />
        <span className="h-[2px] w-[92%] bg-black/15 rounded-full" />
        <span className="h-[2px] w-[60%] bg-black/12 rounded-full" />
      </div>
    </div>
  </Squircle>
);

const CalculatorIcon = () => (
  <Squircle gradient="linear-gradient(180deg, #4b4d54 0%, #26272c 100%)">
    <div className="w-[70%] h-[74%] flex flex-col gap-[8%]">
      <div className="h-[28%] rounded-[4px] bg-[#141518] border border-white/10 flex items-center justify-end px-1">
        <span className="w-[38%] h-[2px] bg-white/75 rounded-full" />
      </div>
      <div className="flex-1 grid grid-cols-3 gap-[10%]">
        <span className="rounded-full bg-[#8e8e93]" />
        <span className="rounded-full bg-[#8e8e93]" />
        <span className="rounded-full bg-[#ff9f0a]" />
        <span className="rounded-full bg-[#636366]" />
        <span className="rounded-full bg-[#636366]" />
        <span className="rounded-full bg-[#ff9f0a]" />
      </div>
    </div>
  </Squircle>
);

export const apps = [
  {
    id: 'finder',
    title: 'Finder',
    category: 'System',
    keywords: ['files', 'folders', 'browse', 'desktop', 'documents', 'downloads'],
    icon: <FinderIcon />,
    isDock: true,
    isDesktop: false,
    dockGroup: 'primary',
  },
  {
    id: 'launchpad',
    title: 'Launchpad',
    category: 'System',
    keywords: ['apps', 'launcher', 'grid'],
    icon: <LaunchpadIcon />,
    isDock: true,
    isDesktop: false,
    dockGroup: 'primary',
    isOverlay: true,
  },
  {
    id: 'safari',
    title: 'Safari',
    category: 'Internet',
    keywords: ['browser', 'web', 'projects', 'internet', 'bookmarks'],
    icon: (
      <Squircle gradient="linear-gradient(180deg, #ffffff 0%, #dde6f2 100%)" border="rgba(0,0,0,0.12)">
        <div className="w-[74%] h-[74%] rounded-full bg-gradient-to-b from-[#33a1ff] to-[#0066eb] flex items-center justify-center shadow-inner">
          <FaCompass className="w-[78%] h-[78%] text-white drop-shadow" />
        </div>
      </Squircle>
    ),
    isDock: true,
    isDesktop: false,
    dockGroup: 'primary',
  },
  {
    id: 'messages',
    title: 'Messages',
    category: 'Social',
    keywords: ['chat', 'imessage', 'text', 'sms'],
    icon: (
      <Squircle gradient="linear-gradient(180deg, #62f27c 0%, #1fba3c 100%)">
        <SiGooglemessages className="w-[62%] h-[62%] text-white drop-shadow-sm" />
      </Squircle>
    ),
    isDock: true,
    isDesktop: false,
    dockGroup: 'primary',
  },
  {
    id: 'mail',
    title: 'Mail',
    category: 'Communication',
    keywords: ['email', 'inbox', 'compose'],
    icon: (
      <Squircle gradient="linear-gradient(180deg, #66cbff 0%, #166de0 100%)">
        <FaEnvelope className="w-[60%] h-[60%] text-white drop-shadow-sm" />
      </Squircle>
    ),
    isDock: true,
    isDesktop: false,
    dockGroup: 'primary',
  },
  {
    id: 'calendar',
    title: 'Calendar',
    category: 'Productivity',
    keywords: ['schedule', 'events', 'date', 'today'],
    icon: <LiveCalendarIcon />,
    isDock: true,
    isDesktop: false,
    dockGroup: 'primary',
  },
  {
    id: 'notes',
    title: 'Notes',
    category: 'Productivity',
    keywords: ['memo', 'write', 'text', 'todo'],
    icon: <NotesIcon />,
    isDock: true,
    isDesktop: false,
    dockGroup: 'primary',
  },
  {
    id: 'music',
    title: 'Music',
    category: 'Media',
    keywords: ['audio', 'songs', 'playlist', 'player'],
    icon: (
      <Squircle gradient="linear-gradient(180deg, #ff5f7e 0%, #fa243c 100%)">
        <FaMusic className="w-[54%] h-[54%] text-white drop-shadow-sm -ml-0.5" />
      </Squircle>
    ),
    isDock: true,
    isDesktop: false,
    dockGroup: 'primary',
  },
  {
    id: 'vscode',
    title: 'VS Code',
    category: 'Developer',
    keywords: ['code', 'editor', 'ide', 'programming'],
    icon: (
      <Squircle gradient="linear-gradient(180deg, #2b3240 0%, #13171e 100%)">
        <VscCode className="w-[64%] h-[64%] text-[#3ba0ff] drop-shadow-sm" />
      </Squircle>
    ),
    isDock: true,
    isDesktop: false,
    dockGroup: 'utility',
  },
  {
    id: 'terminal',
    title: 'Terminal',
    category: 'Developer',
    keywords: ['zsh', 'bash', 'shell', 'cli', 'console'],
    icon: (
      <Squircle gradient="linear-gradient(180deg, #3a3d42 0%, #17181b 100%)">
        <FaTerminal className="w-[54%] h-[54%] text-[#f2f2f7]" />
      </Squircle>
    ),
    isDock: true,
    isDesktop: false,
    dockGroup: 'utility',
  },
  {
    id: 'calculator',
    title: 'Calculator',
    category: 'Utilities',
    keywords: ['math', 'numbers', 'compute'],
    icon: <CalculatorIcon />,
    isDock: true,
    isDesktop: false,
    dockGroup: 'utility',
  },
  {
    id: 'settings',
    title: 'System Settings',
    category: 'System',
    keywords: ['preferences', 'wallpaper', 'theme', 'dark', 'light', 'wifi', 'notch'],
    icon: (
      <Squircle gradient="linear-gradient(180deg, #b6b9c0 0%, #6f737c 100%)">
        <FaCog className="w-[64%] h-[64%] text-white/95 drop-shadow-sm" />
      </Squircle>
    ),
    isDock: true,
    isDesktop: false,
    dockGroup: 'utility',
  },
  {
    id: 'about',
    title: 'About Me',
    category: 'Portfolio',
    keywords: ['bio', 'profile', 'developer', 'privotech'],
    icon: <MacFolderIcon className="w-full h-full drop-shadow-md" />,
    isDock: false,
    isDesktop: true,
  },
  {
    id: 'projects',
    title: 'Projects',
    category: 'Portfolio',
    keywords: ['work', 'apps', 'showcase', 'github'],
    icon: <MacFolderIcon className="w-full h-full drop-shadow-md" />,
    isDock: false,
    isDesktop: true,
  },
  {
    id: 'skills',
    title: 'Skills',
    category: 'Portfolio',
    keywords: ['tech', 'stack', 'react', 'typescript', 'node'],
    icon: <MacFolderIcon className="w-full h-full drop-shadow-md" />,
    isDock: false,
    isDesktop: true,
  },
  {
    id: 'resume',
    title: 'Resume',
    category: 'Portfolio',
    keywords: ['cv', 'pdf', 'experience', 'education'],
    icon: <MacFolderIcon className="w-full h-full drop-shadow-md" />,
    isDock: false,
    isDesktop: true,
  },
  {
    id: 'contact',
    title: 'Contact',
    category: 'Portfolio',
    keywords: ['email', 'hire', 'message', 'social'],
    icon: <MacFolderIcon className="w-full h-full drop-shadow-md" />,
    isDock: false,
    isDesktop: true,
  },
];

export const getAppById = (id) => apps.find((a) => a.id === id);