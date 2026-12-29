import React from 'react';
import { getTemplateMetaByName } from '../../data/fileTemplates';

export const FileTypeIcon = ({ name, size = 'md' }) => {
  const meta = getTemplateMetaByName(name);
  const dims =
    size === 'sm'
      ? 'w-4 h-5 rounded-[3px] text-[6px]'
      : size === 'lg'
        ? 'w-14 h-16 rounded-xl text-[11px]'
        : 'w-11 h-12 rounded-lg text-[9px]';

  return (
    <div
      className={`${dims} relative bg-white dark:bg-[#2c2c2e] border border-black/15 dark:border-white/20 shadow-sm flex flex-col items-center justify-end pb-1.5 shrink-0 select-none`}
    >
      {/* Subtle folded top-right dog-ear */}
      <div
        className="absolute top-0 right-0 border-l border-b border-black/10 dark:border-white/15 bg-black/5 dark:bg-white/10"
        style={{
          width: size === 'sm' ? 4 : 10,
          height: size === 'sm' ? 4 : 10,
          borderBottomLeftRadius: size === 'sm' ? 1 : 3,
        }}
      />
      {/* Decorative text lines for md/lg */}
      {size !== 'sm' && (
        <div className="absolute top-3 left-2 right-2.5 space-y-1 opacity-20">
          <div className="h-[2px] bg-current rounded" />
          <div className="h-[2px] bg-current rounded w-3/4" />
        </div>
      )}
      <span
        className="px-1 py-[1px] rounded font-bold tracking-tight text-white leading-none"
        style={{ backgroundColor: meta.color }}
      >
        {meta.badge}
      </span>
    </div>
  );
};

export default FileTypeIcon;
