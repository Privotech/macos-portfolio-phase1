import React from 'react';
import { AnimatePresence } from 'framer-motion';
import { useWindowStore } from '../../store/windowStore';
import { useSettingsStore } from '../../store/settingsStore';
import { useOSStore } from '../../store/osStore';
import Window from './Window';

const WindowContainer = () => {
  const windows = useWindowStore((state) => state.windows);
  const autoHideDock = useSettingsStore((s) => s.autoHideDock);
  const dragSnapPreview = useOSStore((s) => s.dragSnapPreview);

  return (
    <div
      className="fixed inset-x-0 pointer-events-none overflow-hidden transition-[bottom] duration-200"
      style={{ top: '28px', bottom: autoHideDock ? '6px' : '82px', zIndex: 25 }}
    >
      {/* Translucent macOS Sequoia edge-tiling snap preview */}
      {dragSnapPreview && (
        <div
          className="absolute bg-white/15 border border-white/40 backdrop-blur-md rounded-xl transition-all duration-150 pointer-events-none"
          style={
            dragSnapPreview === 'left'
              ? { top: 4, left: 4, width: 'calc(50% - 6px)', height: 'calc(100% - 8px)', zIndex: 5 }
              : dragSnapPreview === 'right'
                ? { top: 4, left: 'calc(50% + 2px)', width: 'calc(50% - 6px)', height: 'calc(100% - 8px)', zIndex: 5 }
                : { top: 2, left: 2, width: 'calc(100% - 4px)', height: 'calc(100% - 4px)', zIndex: 5 }
          }
        />
      )}

      <div className="relative w-full h-full pointer-events-none">
        <AnimatePresence>
          {windows.map((win) => (
            <Window key={win.id} windowState={win} />
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default WindowContainer;
