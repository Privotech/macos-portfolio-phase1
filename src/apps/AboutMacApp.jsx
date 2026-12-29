import React from 'react';
import { FaLaptop } from 'react-icons/fa';
import { useWindowStore } from '../store/windowStore';

const AboutMacApp = () => {
  const openWindow = useWindowStore((s) => s.openWindow);

  const specs = [
    { label: 'Chip', value: 'Apple M4 Max (16-core CPU, 40-core GPU)' },
    { label: 'Memory', value: '64 GB Unified Memory' },
    { label: 'Display', value: '16.2-inch Liquid Retina XDR (3456 × 2234)' },
    { label: 'Storage', value: '2 TB NVMe SSD' },
    { label: 'macOS', value: 'Sequoia 15.4' },
    { label: 'Serial', value: 'PVT2025M4MAX' },
  ];

  return (
    <div className="w-full h-full flex flex-col items-center justify-between p-7 bg-[#f5f5f7] dark:bg-[#1e1e20] text-[#1d1d1f] dark:text-[#f5f5f7] select-none">
      <div className="flex flex-col items-center text-center mt-1">
        <div className="w-24 h-20 rounded-2xl bg-gradient-to-b from-[#3a3b40] to-[#1a1b1e] border border-white/15 flex items-center justify-center shadow-xl mb-4">
          <FaLaptop className="text-[48px] text-white/90" />
        </div>
        <h1 className="text-[22px] font-bold tracking-tight">MacBook Pro</h1>
        <p className="text-[12px] opacity-60 mt-0.5">16-inch, 2025 · Space Black</p>
      </div>

      <div className="w-full max-w-[390px] space-y-1.5 my-4 text-[12px]">
        {specs.map((row) => (
          <div key={row.label} className="grid grid-cols-[100px_1fr] gap-3 items-baseline">
            <span className="text-right font-semibold opacity-70">{row.label}</span>
            <span className="tabular-nums opacity-95">{row.value}</span>
          </div>
        ))}
      </div>

      <div className="flex flex-col items-center gap-3 w-full">
        <button
          type="button"
          onClick={() => openWindow('settings', 'System Settings')}
          className="px-5 py-1.5 rounded-lg bg-black/10 dark:bg-white/15 hover:bg-black/15 dark:hover:bg-white/25 text-[12px] font-medium transition-colors"
        >
          More Info…
        </button>
        <div className="text-[10px] opacity-45">
          Privotech Portfolio OS · Interactive MacBook Pro Environment
        </div>
      </div>
    </div>
  );
};

export default AboutMacApp;
