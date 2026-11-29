import React, { useEffect, useState } from 'react';
import { WifiOff } from 'lucide-react';

export function useOnlineStatus(): boolean {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}

export const OfflineIndicator: React.FC<{ isRtl?: boolean }> = ({ isRtl = true }) => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-20 inset-x-0 mx-auto max-w-[380px] px-3 z-50 pointer-events-none"
    >
      <div className="pointer-events-auto flex items-center justify-center gap-2 rounded-2xl bg-[linear-gradient(135deg,#240046,#4B148C)] border border-[rgba(212,175,55,0.65)] px-3.5 py-2 text-[11px] font-black text-[#FFE875] shadow-xl">
        <WifiOff className="w-3.5 h-3.5 shrink-0" />
        <span>
          {isRtl
            ? 'وضع عدم الاتصال — يتم عرض البيانات المحفوظة محلياً'
            : 'Offline Mode — Using cached app data'}
        </span>
      </div>
    </div>
  );
};
