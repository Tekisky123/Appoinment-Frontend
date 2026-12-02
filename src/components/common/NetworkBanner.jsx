import React from 'react';
import { WifiOff } from 'lucide-react';
import { useQueue } from '../../context/QueueContext';
import { useLanguage } from '../../context/LanguageContext';

export const NetworkBanner = () => {
  const { isNetworkOnline } = useQueue();
  const { t } = useLanguage();

  if (isNetworkOnline) return null;

  return (
    <div className="no-print bg-rose-600 text-white px-4 py-2 text-xs font-medium flex items-center justify-center gap-2">
      <WifiOff className="w-3.5 h-3.5" />
      <span>{t('networkOffline')}</span>
    </div>
  );
};
