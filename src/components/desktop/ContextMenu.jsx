import React, { useState, useEffect, useRef } from 'react';
import { FaChevronRight } from 'react-icons/fa';

/**
 * Reusable macOS Glass Context Menu with optional nested submenus.
 * items: Array of { type?: 'divider', label, onClick, disabled, danger, badge, badgeColor, submenu }
 */
const ContextMenu = ({ x, y, items, onClose }) => {
  const [openSubIdx, setOpenSubIdx] = useState(null);
  const menuRef = useRef(null);

  useEffect(() => {
    const closeOnClick = () => onClose?.();
    const closeOnKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('click', closeOnClick);
    window.addEventListener('keydown', closeOnKey);
    return () => {
      window.removeEventListener('click', closeOnClick);
      window.removeEventListener('keydown', closeOnKey);
    };
  }, [onClose]);

  const width = 220;
  const estHeight = Math.min(items.length * 30 + 16, 420);
  const safeX = typeof window !== 'undefined' ? Math.max(8, Math.min(x, window.innerWidth - width - 8)) : x;
  const safeY = typeof window !== 'undefined' ? Math.max(32, Math.min(y, window.innerHeight - estHeight - 12)) : y;
  const flipSubLeft = typeof window !== 'undefined' && safeX + width + 220 > window.innerWidth;

  return (
    <div
      ref={menuRef}
      className="fixed z-[220] w-[220px] glass-popover rounded-xl p-1.5 text-[12px] text-[var(--macos-text)] shadow-2xl select-none"
      style={{ left: safeX, top: safeY }}
      onClick={(e) => e.stopPropagation()}
      onContextMenu={(e) => e.preventDefault()}
    >
      {items.map((item, idx) => {
        if (item.type === 'divider') {
          return <div key={`div-${idx}`} className="h-px my-1 bg-black/10 dark:bg-white/10 mx-2" />;
        }

        const hasSub = Array.isArray(item.submenu) && item.submenu.length > 0;
        return (
          <div
            key={item.label + idx}
            className="relative"
            onMouseEnter={() => setOpenSubIdx(hasSub ? idx : null)}
          >
            <button
              type="button"
              disabled={item.disabled}
              onClick={(e) => {
                e.stopPropagation();
                if (item.disabled) return;
                if (hasSub) {
                  setOpenSubIdx(openSubIdx === idx ? null : idx);
                  return;
                }
                item.onClick?.();
                onClose?.();
              }}
              className={`w-full flex items-center justify-between gap-2 text-left px-2.5 py-1.5 rounded-lg transition-colors ${
                item.disabled
                  ? 'opacity-40 cursor-default'
                  : item.danger
                    ? 'text-[#ff453a] hover:bg-[#ff453a] hover:text-white'
                    : 'hover:bg-[var(--macos-accent)] hover:text-white'
              }`}
            >
              <span className="truncate flex items-center gap-2">
                {item.badge && (
                  <span
                    className="inline-flex items-center justify-center min-w-[30px] px-1 py-0.5 rounded text-[8px] font-bold text-white leading-none"
                    style={{ backgroundColor: item.badgeColor || '#8e8e93' }}
                  >
                    {item.badge}
                  </span>
                )}
                <span className="truncate">{item.label}</span>
              </span>
              {hasSub && <FaChevronRight className="text-[9px] opacity-60 shrink-0" />}
            </button>

            {hasSub && openSubIdx === idx && (
              <div
                className={`absolute top-0 ${
                  flipSubLeft ? 'right-full mr-1' : 'left-full ml-1'
                } w-[215px] max-h-[340px] overflow-y-auto scrollbar-macos glass-popover rounded-xl p-1.5 text-[12px] text-[var(--macos-text)] shadow-2xl z-[221]`}
                style={{
                  top:
                    typeof window !== 'undefined' && safeY + idx * 28 + 300 > window.innerHeight
                      ? 'auto'
                      : -4,
                  bottom:
                    typeof window !== 'undefined' && safeY + idx * 28 + 300 > window.innerHeight
                      ? -4
                      : 'auto',
                }}
              >
                {item.submenu.map((sub, sIdx) => {
                  if (sub.type === 'divider') {
                    return <div key={`sdiv-${sIdx}`} className="h-px my-1 bg-black/10 dark:bg-white/10 mx-2" />;
                  }
                  return (
                    <button
                      key={sub.label + sIdx}
                      type="button"
                      disabled={sub.disabled}
                      onClick={(e) => {
                        e.stopPropagation();
                        if (sub.disabled) return;
                        sub.onClick?.();
                        onClose?.();
                      }}
                      className="w-full flex items-center justify-between gap-2 text-left px-2.5 py-1.5 rounded-lg hover:bg-[var(--macos-accent)] hover:text-white transition-colors"
                    >
                      <span className="flex items-center gap-2 truncate">
                        {sub.badge && (
                          <span
                            className="inline-flex items-center justify-center min-w-[30px] px-1 py-0.5 rounded text-[8px] font-bold text-white leading-none"
                            style={{ backgroundColor: sub.badgeColor || '#8e8e93' }}
                          >
                            {sub.badge}
                          </span>
                        )}
                        <span className="truncate">{sub.label}</span>
                      </span>
                      {sub.hint && <span className="text-[10px] opacity-55 shrink-0">{sub.hint}</span>}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};

export default ContextMenu;
