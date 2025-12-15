'use client';

import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import { Source } from '@/types';

interface SourceCardProps {
  source: Source;
  isNotificationEnabled: boolean;
  onToggle: (sourceId: string, currentlyEnabled: boolean) => Promise<void>;
}

export default function SourceCard({ source, isNotificationEnabled, onToggle }: SourceCardProps) {
  const [toggling, setToggling] = useState(false);

  const handleToggle = async () => {
    setToggling(true);
    try {
      await onToggle(source._id, isNotificationEnabled);
    } finally {
      setToggling(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-lg transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Tender Source
          </h3>
          <a
            href={source.source_url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1 break-all"
          >
            {source.source_url}
            <ExternalLink className="w-3 h-3 flex-shrink-0" />
          </a>
        </div>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-gray-200">
        <span className="text-sm text-gray-600 font-medium">Notifications</span>
        <button
          onClick={handleToggle}
          disabled={toggling}
          className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
            isNotificationEnabled ? 'bg-blue-600' : 'bg-gray-300'
          } ${toggling ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
              isNotificationEnabled ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
      </div>
    </div>
  );
}