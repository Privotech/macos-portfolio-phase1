import React, { useState } from 'react';
import { FaDownload, FaPrint, FaSearchMinus, FaSearchPlus } from 'react-icons/fa';
import { useOSStore } from '../store/osStore';

const ResumeApp = () => {
  const [zoom, setZoom] = useState(100);
  const pushNotification = useOSStore((s) => s.pushNotification);

  const handleDownload = () => {
    const text = `PRIVOTECH — Software Engineer & UI Designer\nhello@privotech.dev · github.com/privotech · Remote / Global\n\nSUMMARY\nCreative and detail-oriented Software Engineer specializing in React, TypeScript, modern JavaScript, and refined user interfaces.\n\nEXPERIENCE\nSenior Frontend Developer · Tech Solutions Inc. (2021 - Present)\n- Spearheaded flagship SaaS product with React and modern state tooling.\n- Mentored 5 junior developers and established engineering standards.\n- Reduced load times by 60% through code splitting and optimization.\n\nWeb Developer · Creative Digital Agency (2018 - 2021)\n- Delivered 20+ custom web products using React and Vue.\n\nEDUCATION\nB.S. Computer Science · University of Technology (2014 - 2018)\n`;
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Privotech_Resume.txt';
    a.click();
    URL.revokeObjectURL(url);
    pushNotification('Download Complete', 'Saved Privotech_Resume.txt');
  };

  return (
    <div className="w-full h-full flex flex-col bg-[#2b2d30] text-white">
      <div className="h-11 bg-[#323639] border-b border-black/40 flex items-center justify-between px-4 shrink-0">
        <span className="font-medium text-xs opacity-90 truncate">Privotech_Resume.pdf</span>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(70, z - 10))}
              aria-label="Zoom Out"
              className="p-1.5 rounded hover:bg-white/10"
            >
              <FaSearchMinus className="text-xs" />
            </button>
            <span className="text-xs tabular-nums w-10 text-center">{zoom}%</span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(130, z + 10))}
              aria-label="Zoom In"
              className="p-1.5 rounded hover:bg-white/10"
            >
              <FaSearchPlus className="text-xs" />
            </button>
          </div>
          <div className="w-px h-4 bg-white/20" />
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              aria-label="Print"
              className="p-1.5 rounded hover:bg-white/10"
            >
              <FaPrint className="text-xs" />
            </button>
            <button
              type="button"
              onClick={handleDownload}
              aria-label="Download"
              className="p-1.5 rounded hover:bg-white/10"
            >
              <FaDownload className="text-xs" />
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 p-6 overflow-auto scrollbar-macos flex justify-center items-start">
        <div
          className="bg-white w-full max-w-[760px] shadow-2xl text-[#1d1d1f] p-10 rounded-sm select-text origin-top transition-transform duration-150"
          style={{ transform: `scale(${zoom / 100})` }}
        >
          <header className="border-b-2 border-[#1d1d1f] pb-5 mb-6">
            <h1 className="text-3xl font-bold tracking-tight">Privotech</h1>
            <p className="text-[#0a84ff] font-medium mt-0.5">Software Engineer & UI Designer</p>
            <div className="flex flex-wrap gap-2 mt-3 text-xs text-neutral-600">
              <span>hello@privotech.dev</span>
              <span aria-hidden="true">·</span>
              <span>github.com/privotech</span>
              <span aria-hidden="true">·</span>
              <span>Remote / Global</span>
            </div>
          </header>

          <section className="mb-6">
            <h3 className="text-xs font-bold text-neutral-500 mb-2">Summary</h3>
            <p className="text-sm text-neutral-700 leading-relaxed">
              Software Engineer focused on crafting responsive, tactile web applications and clean frontend architecture with React, TypeScript, and modern design systems.
            </p>
          </section>

          <section className="mb-6">
            <h3 className="text-xs font-bold text-neutral-500 mb-3">Experience</h3>
            <div className="mb-4">
              <div className="flex justify-between items-baseline">
                <h4 className="font-semibold text-sm">Senior Frontend Developer</h4>
                <span className="text-xs text-neutral-500 tabular-nums">2021 – Present</span>
              </div>
              <div className="text-xs text-[#0a84ff] font-medium mb-1.5">Tech Solutions Inc.</div>
              <ul className="list-disc ml-4 text-xs text-neutral-700 space-y-1">
                <li>Spearheaded the flagship SaaS platform using React and modern state tooling.</li>
                <li>Mentored a team of 5 junior developers and established code quality standards.</li>
                <li>Reduced load times by 60% through code splitting and asset optimization.</li>
              </ul>
            </div>
            <div>
              <div className="flex justify-between items-baseline">
                <h4 className="font-semibold text-sm">Web Developer</h4>
                <span className="text-xs text-neutral-500 tabular-nums">2018 – 2021</span>
              </div>
              <div className="text-xs text-[#0a84ff] font-medium mb-1.5">Creative Digital Agency</div>
              <ul className="list-disc ml-4 text-xs text-neutral-700 space-y-1">
                <li>Delivered 20+ custom client web applications using React and Vue.</li>
                <li>Partnered closely with design teams to execute pixel-accurate interfaces.</li>
              </ul>
            </div>
          </section>

          <section>
            <h3 className="text-xs font-bold text-neutral-500 mb-2">Education</h3>
            <div className="flex justify-between items-baseline">
              <h4 className="font-semibold text-sm">B.S. Computer Science</h4>
              <span className="text-xs text-neutral-500 tabular-nums">2014 – 2018</span>
            </div>
            <div className="text-xs text-neutral-600">University of Technology</div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default ResumeApp;
