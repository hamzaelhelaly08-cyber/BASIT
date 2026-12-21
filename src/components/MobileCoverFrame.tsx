import React from 'react';

interface MobileCoverWavesProps {
  className?: string;
}

export const MobileCoverWaves: React.FC<MobileCoverWavesProps> = ({ className = '' }) => (
  <svg
    viewBox="0 0 430 16"
    preserveAspectRatio="none"
    aria-hidden="true"
    className={`pointer-events-none block w-full h-2.5 ${className}`}
  >
    <path
      d="M0,6 C125,14 250,2 375,10 C400,12 416,10 430,8 L430,16 L0,16 Z"
      fill="#FFFFFF"
    />
  </svg>
);

interface MobileGeometricNotchBarProps {
  statusText?: string;
}

export const MobileGeometricNotchBar: React.FC<MobileGeometricNotchBarProps> = ({
  statusText = 'BASIT',
}) => (
  <div
    dir="ltr"
    className="relative z-20 flex items-center justify-between px-4 pt-1.5 pb-1 select-none bg-white"
  >
    <span className="text-[10px] font-black tracking-wider text-[#68005F] w-14 text-start tabular-nums">
      {statusText}
    </span>

    <div
      aria-hidden="true"
      className="relative flex items-center justify-center gap-2 px-5 py-1.5 rounded-full bg-[#FFFFFF] border border-[#D000A8]/25 shadow-xs"
    >
      <span className="w-8 h-1 rounded-full bg-[#68005F]/25" />
      <span className="w-2 h-2 rounded-full bg-gradient-to-br from-[#68005F] via-[#D000A8] to-[#F5B335]" />
    </div>

    <div className="flex items-center justify-end gap-1 w-14" aria-hidden="true">
      <span className="w-1.5 h-1.5 rounded-full bg-[#D000A8]" />
      <span className="w-3.5 h-1.5 rounded-full bg-[#68005F]/35" />
    </div>
  </div>
);

interface BottomRoyalWaveFooterProps {
  children?: React.ReactNode;
}

export const BottomRoyalWaveFooter: React.FC<BottomRoyalWaveFooterProps> = ({ children }) => (
  <div className="relative w-full mt-auto shrink-0 border-t border-[#D000A8]/18 bg-white text-[#111111]">
    <div className="px-5 pb-6 pb-safe pt-4">
      {children}
    </div>
  </div>
);
