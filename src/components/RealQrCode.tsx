import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Download, QrCode } from 'lucide-react';

interface RealQrCodeProps {
  value: string;
  size?: number;
  darkColor?: string;
  lightColor?: string;
  alt?: string;
  className?: string;
  downloadFilename?: string;
  downloadLabel?: string;
}

function triggerBlobDownload(dataUrl: string, filename: string): void {
  try {
    const parts = dataUrl.split(',');
    const mimeMatch = parts[0].match(/:(.*?);/);
    const mime = mimeMatch ? mimeMatch[1] : 'image/png';
    const bstr = atob(parts[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    const blob = new Blob([u8arr], { type: mime });
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
  } catch {
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
  }
}

export const RealQrCode: React.FC<RealQrCodeProps> = ({
  value,
  size = 180,
  darkColor = '#111827',
  lightColor = '#FFFFFF',
  alt = 'QR Code',
  className = '',
  downloadFilename,
  downloadLabel,
}) => {
  const [dataUrl, setDataUrl] = useState<string>('');

  useEffect(() => {
    let active = true;
    const payload = value.trim() || 'tel:01041482940';
    QRCode.toDataURL(payload, {
      width: Math.max(512, size * 3),
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: darkColor,
        light: lightColor,
      },
    })
      .then((url) => {
        if (active) setDataUrl(url);
      })
      .catch(() => {
        if (active) setDataUrl('');
      });

    return () => {
      active = false;
    };
  }, [value, size, darkColor, lightColor]);

  return (
    <div className={`inline-flex flex-col items-center gap-2 ${className}`}>
      <div
        data-no-islamic="true"
        className="bg-white rounded-xl border-2 border-[#F5B335] p-2 flex items-center justify-center overflow-hidden shadow-xs"
        style={{ width: size, height: size }}
      >
        {dataUrl ? (
          <img
            src={dataUrl}
            alt={alt}
            decoding="async"
            className="w-full h-full object-contain block"
          />
        ) : (
          <QrCode className="w-10 h-10 text-slate-400 animate-pulse" />
        )}
      </div>

      {downloadFilename && dataUrl && (
        <button
          type="button"
          onClick={() => triggerBlobDownload(dataUrl, downloadFilename)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg basit-glass-btn-primary text-white text-[11px] font-bold transition-all print:hidden cursor-pointer"
        >
          <Download className="w-3.5 h-3.5 text-[#FFD966]" />
          <span>{downloadLabel || 'تنزيل QR PNG'}</span>
        </button>
      )}
    </div>
  );
};
