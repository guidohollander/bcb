'use client';

import { useState } from 'react';
import versionInfo from '../../../version.json';

export function VersionBadge() {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div 
      className="fixed bottom-2 right-2 z-50 text-[10px] text-slate-400 opacity-50 hover:opacity-100 transition-opacity cursor-help"
      onMouseEnter={() => setIsExpanded(true)}
      onMouseLeave={() => setIsExpanded(false)}
    >
      {isExpanded ? (
        <div className="bg-slate-800 text-white px-2 py-1 rounded">
          <div>v{versionInfo.version}</div>
          <div className="text-[8px] text-slate-400">{versionInfo.buildDate}</div>
          <div className="text-[8px] text-slate-500">{versionInfo.commitHash.slice(0, 7)}</div>
        </div>
      ) : (
        <span>v{versionInfo.version}</span>
      )}
    </div>
  );
}
