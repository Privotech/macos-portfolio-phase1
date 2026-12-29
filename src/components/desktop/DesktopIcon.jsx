import React, { useState, useEffect } from 'react';
import { useWindowStore } from '../../store/windowStore';
import { useOSStore } from '../../store/osStore';
import { useFSStore } from '../../store/fsStore';

const DesktopIcon = ({
  app,
  fsNode = null,
  isRenaming = false,
  onCommitRename = null,
  onCancelRename = null,
  onItemContextMenu = null,
}) => {
  const openWindow = useWindowStore((state) => state.openWindow);
  const selectedId = useOSStore((s) => s.selectedDesktopIconId);
  const setSelectedId = useOSStore((s) => s.setSelectedDesktopIconId);
  const setFinderTargetPath = useFSStore((s) => s.setFinderTargetPath);
  const setVSCodeTargetFile = useFSStore((s) => s.setVSCodeTargetFile);
  const isSelected = selectedId === app.id;
  const [draft, setDraft] = useState(app.title);

  useEffect(() => {
    if (isRenaming) setDraft(app.title);
  }, [isRenaming, app.title]);

  const handleSelect = (e) => {
    e.stopPropagation();
    setSelectedId(app.id);
  };

  const handleDoubleClick = (e) => {
    e.stopPropagation();
    if (isRenaming) return;
    if (fsNode) {
      if (fsNode.type === 'dir') {
        setFinderTargetPath(fsNode.path);
        openWindow('finder', 'Finder');
      } else {
        setVSCodeTargetFile(fsNode.path);
        openWindow('vscode', 'VS Code');
      }
      return;
    }
    openWindow(app.id, app.title);
  };

  const handleContextMenu = (e) => {
    if (!onItemContextMenu) return;
    e.preventDefault();
    e.stopPropagation();
    setSelectedId(app.id);
    onItemContextMenu(e, fsNode || { isPortfolioApp: true, app });
  };

  return (
    <button
      type="button"
      className={`w-[92px] flex flex-col items-center justify-center p-2 rounded-xl cursor-pointer transition-colors focus:outline-none ${
        isSelected ? 'bg-white/20 ring-1 ring-white/30' : 'hover:bg-white/10'
      }`}
      onClick={handleSelect}
      onDoubleClick={handleDoubleClick}
      onContextMenu={handleContextMenu}
    >
      <div className="w-12 h-12 flex items-center justify-center mb-1.5 drop-shadow-[0_4px_10px_rgba(0,0,0,0.45)]">
        {app.icon}
      </div>
      {isRenaming ? (
        <input
          type="text"
          autoFocus
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onClick={(e) => e.stopPropagation()}
          onBlur={() => onCommitRename?.(draft)}
          onKeyDown={(e) => {
            e.stopPropagation();
            if (e.key === 'Enter') onCommitRename?.(draft);
            if (e.key === 'Escape') onCancelRename?.();
          }}
          className="w-full text-[11px] text-center bg-black/75 text-white border border-[var(--macos-accent)] rounded px-1 py-0.5 outline-none"
        />
      ) : (
        <span
          className={`text-white text-[12px] font-medium text-center leading-tight drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)] line-clamp-2 max-w-full px-1.5 py-0.5 rounded ${
            isSelected ? 'bg-[var(--macos-accent)] text-white' : ''
          }`}
        >
          {app.title}
        </span>
      )}
    </button>
  );
};

export default DesktopIcon;
