import React, { useRef, useState } from 'react';
import Draggable from 'react-draggable';
import { motion } from 'framer-motion';
import { FaTimes, FaMinus, FaExpandAlt, FaCompressAlt } from 'react-icons/fa';
import { useWindowStore } from '../../store/windowStore';
import { useSettingsStore } from '../../store/settingsStore';
import { useOSStore } from '../../store/osStore';
import WindowContent from './WindowContent';

const Window = ({ windowState }) => {
  const {
    id,
    title,
    isMinimized,
    isMaximized,
    tiled,
    zIndex,
    x,
    y,
    width,
    height,
    noResize,
  } = windowState;

  const {
    closeWindow,
    minimizeWindow,
    maximizeWindow,
    centerWindow,
    tileWindow,
    focusWindow,
    updateWindowBounds,
    activeWindowId,
  } = useWindowStore();

  const animationsEnabled = useSettingsStore((state) => state.animationsEnabled);
  const autoHideDock = useSettingsStore((state) => state.autoHideDock);
  const setDragSnapPreview = useOSStore((s) => s.setDragSnapPreview);

  const nodeRef = useRef(null);
  const hoverTimerRef = useRef(null);
  const [isResizing, setIsResizing] = useState(false);
  const [showTileMenu, setShowTileMenu] = useState(false);
  const isActive = activeWindowId === id;

  const dockReserve = autoHideDock ? 12 : 82;

  const detectSnapZone = (clientX, clientY) => {
    if (noResize) return null;
    if (clientX <= 12) return 'left';
    if (clientX >= window.innerWidth - 12) return 'right';
    if (clientY <= 38) return 'top';
    return null;
  };

  const handleDrag = (e) => {
    const zone = detectSnapZone(e.clientX, e.clientY);
    setDragSnapPreview(zone);
  };

  const handleDragStop = (e, ui) => {
    const zone = detectSnapZone(e.clientX, e.clientY);
    setDragSnapPreview(null);
    if (zone) {
      tileWindow(id, zone);
      return;
    }
    updateWindowBounds(id, { x: ui.x, y: Math.max(0, ui.y) });
  };

  const startResize = (direction) => (e) => {
    if (isMaximized || tiled || noResize) return;
    e.preventDefault();
    e.stopPropagation();
    focusWindow(id);
    setIsResizing(true);

    const startX = e.clientX;
    const startY = e.clientY;
    const startLeft = x;
    const startW = width;
    const startH = height;
    const maxH = window.innerHeight - 28 - dockReserve;

    const onMove = (moveEvt) => {
      const dx = moveEvt.clientX - startX;
      const dy = moveEvt.clientY - startY;
      let nextX = startLeft;
      let nextW = startW;
      let nextH = startH;

      if (direction.includes('e')) {
        nextW = Math.max(320, Math.min(window.innerWidth - startLeft - 6, startW + dx));
      }
      if (direction.includes('w')) {
        const proposedW = startW - dx;
        if (proposedW >= 320 && startLeft + dx >= 4) {
          nextW = proposedW;
          nextX = startLeft + dx;
        }
      }
      if (direction.includes('s')) {
        nextH = Math.max(220, Math.min(maxH - y, startH + dy));
      }
      updateWindowBounds(id, { x: nextX, width: nextW, height: nextH });
    };

    const onUp = () => {
      setIsResizing(false);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const openTilePopover = () => {
    if (noResize) return;
    clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = setTimeout(() => setShowTileMenu(true), 220);
  };

  const closeTilePopover = () => {
    clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = setTimeout(() => setShowTileMenu(false), 180);
  };

  const isDockedLayout = isMaximized || Boolean(tiled);

  const frameStyle = isMaximized
    ? { top: 0, left: 0, width: '100%', height: '100%' }
    : tiled === 'left'
      ? { top: 4, left: 4, width: 'calc(50% - 6px)', height: 'calc(100% - 8px)' }
      : tiled === 'right'
        ? { top: 4, left: 'calc(50% + 2px)', width: 'calc(50% - 6px)', height: 'calc(100% - 8px)' }
        : { top: 0, left: 0, width, height };

  return (
    <Draggable
      nodeRef={nodeRef}
      handle=".window-handle"
      cancel=".no-drag"
      position={isDockedLayout ? { x: 0, y: 0 } : { x, y }}
      onStart={() => focusWindow(id)}
      onDrag={handleDrag}
      onStop={handleDragStop}
      disabled={isDockedLayout || isResizing}
    >
      <div
        ref={nodeRef}
        className="absolute pointer-events-auto"
        style={{
          zIndex,
          ...frameStyle,
          display: isMinimized ? 'none' : 'block',
        }}
        onMouseDown={() => focusWindow(id)}
      >
        <motion.div
          initial={animationsEnabled ? { opacity: 0, scale: 0.96, y: 12 } : false}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={animationsEnabled ? { opacity: 0, scale: 0.92, y: 18 } : undefined}
          transition={{ duration: animationsEnabled ? 0.16 : 0, ease: [0.16, 1, 0.3, 1] }}
          className={`w-full h-full glass-window flex flex-col overflow-hidden relative ${
            isMaximized ? 'rounded-none' : 'rounded-xl'
          } ${
            isActive
              ? 'shadow-[0_28px_72px_rgba(0,0,0,0.58),0_0_0_0.5px_rgba(255,255,255,0.22)]'
              : 'shadow-[0_14px_38px_rgba(0,0,0,0.34)] opacity-95'
          }`}
        >
          {/* Authentic macOS Window Title Bar */}
          <div
            className={`window-handle h-9 flex items-center justify-between px-3.5 select-none shrink-0 border-b border-black/10 dark:border-white/10 ${
              isActive
                ? 'bg-[var(--macos-window-bar)]'
                : 'bg-black/[0.03] dark:bg-white/[0.03]'
            }`}
            onDoubleClick={() => !noResize && maximizeWindow(id)}
          >
            <div className="no-drag flex items-center gap-2 group z-10 w-20 relative">
              <button
                type="button"
                aria-label="Close"
                onClick={(e) => {
                  e.stopPropagation();
                  closeWindow(id);
                }}
                className={`w-3 h-3 rounded-full flex items-center justify-center transition-colors ${
                  isActive ? 'bg-[#ff5f57]' : 'bg-black/20 dark:bg-white/25 group-hover:bg-[#ff5f57]'
                }`}
              >
                <FaTimes className="opacity-0 group-hover:opacity-100 text-[7px] text-[#4d0000]" />
              </button>
              <button
                type="button"
                aria-label="Minimize"
                onClick={(e) => {
                  e.stopPropagation();
                  minimizeWindow(id);
                }}
                className={`w-3 h-3 rounded-full flex items-center justify-center transition-colors ${
                  isActive ? 'bg-[#febc2e]' : 'bg-black/20 dark:bg-white/25 group-hover:bg-[#febc2e]'
                }`}
              >
                <FaMinus className="opacity-0 group-hover:opacity-100 text-[6px] text-[#6b4800]" />
              </button>
              <div
                className="relative flex items-center"
                onMouseEnter={openTilePopover}
                onMouseLeave={closeTilePopover}
              >
                <button
                  type="button"
                  aria-label="Zoom or Tile"
                  disabled={noResize}
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowTileMenu(false);
                    if (!noResize) maximizeWindow(id);
                  }}
                  className={`w-3 h-3 rounded-full flex items-center justify-center transition-colors ${
                    noResize
                      ? 'bg-black/15 dark:bg-white/15 cursor-default'
                      : isActive
                        ? 'bg-[#28c840]'
                        : 'bg-black/20 dark:bg-white/25 group-hover:bg-[#28c840]'
                  }`}
                >
                  {!noResize &&
                    (isMaximized ? (
                      <FaCompressAlt className="opacity-0 group-hover:opacity-100 text-[6px] text-[#004d00]" />
                    ) : (
                      <FaExpandAlt className="opacity-0 group-hover:opacity-100 text-[6px] text-[#004d00]" />
                    ))}
                </button>

                {/* macOS Sequoia Green Button Hover Tiling Popover */}
                {showTileMenu && (
                  <div
                    className="absolute top-5 left-0 min-w-[168px] glass-popover rounded-xl p-1.5 z-[95] text-[12px] text-[var(--macos-text)]"
                    onMouseEnter={() => clearTimeout(hoverTimerRef.current)}
                    onMouseLeave={closeTilePopover}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setShowTileMenu(false);
                        maximizeWindow(id);
                      }}
                      className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[var(--macos-accent)] hover:text-white transition-colors"
                    >
                      {isMaximized ? 'Exit Full Screen' : 'Enter Full Screen'}
                    </button>
                    <div className="h-px my-1 bg-black/10 dark:bg-white/10 mx-2" />
                    <button
                      type="button"
                      onClick={() => {
                        setShowTileMenu(false);
                        tileWindow(id, 'left');
                      }}
                      className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[var(--macos-accent)] hover:text-white transition-colors"
                    >
                      Move to Left Half
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowTileMenu(false);
                        tileWindow(id, 'right');
                      }}
                      className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[var(--macos-accent)] hover:text-white transition-colors"
                    >
                      Move to Right Half
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowTileMenu(false);
                        centerWindow(id);
                      }}
                      className="w-full text-left px-2.5 py-1.5 rounded-lg hover:bg-[var(--macos-accent)] hover:text-white transition-colors"
                    >
                      Center Window
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="flex-1 text-center text-[13px] font-semibold text-[var(--macos-text)]/85 truncate px-2">
              {title}
            </div>

            <div className="w-20" />
          </div>

          {/* Content */}
          <div className="flex-1 overflow-hidden relative min-h-0">
            <WindowContent id={id} title={title} />
          </div>

          {/* Multi-edge smooth resize handles */}
          {!isDockedLayout && !noResize && (
            <>
              <div onPointerDown={startResize('e')} className="no-drag absolute top-9 bottom-3 right-0 w-1.5 cursor-ew-resize z-30" />
              <div onPointerDown={startResize('w')} className="no-drag absolute top-9 bottom-3 left-0 w-1.5 cursor-ew-resize z-30" />
              <div onPointerDown={startResize('s')} className="no-drag absolute bottom-0 left-3 right-3 h-1.5 cursor-ns-resize z-30" />
              <div onPointerDown={startResize('se')} className="no-drag absolute bottom-0 right-0 w-3.5 h-3.5 cursor-nwse-resize z-40" />
              <div onPointerDown={startResize('sw')} className="no-drag absolute bottom-0 left-0 w-3.5 h-3.5 cursor-nesw-resize z-40" />
            </>
          )}
        </motion.div>
      </div>
    </Draggable>
  );
};

export default Window;
