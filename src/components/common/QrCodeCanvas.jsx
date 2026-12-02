import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';

export const QrCodeCanvas = ({ value, size = 200, className = '', onDataUrlReady }) => {
  const [dataUrl, setDataUrl] = useState('');

  useEffect(() => {
    let cancelled = false;
    if (!value) return;

    QRCode.toDataURL(value, {
      width: size * 2,
      margin: 2,
      color: {
        dark: '#0f294a',
        light: '#ffffff'
      },
      errorCorrectionLevel: 'M'
    })
      .then((url) => {
        if (!cancelled) {
          setDataUrl(url);
          if (onDataUrlReady) onDataUrlReady(url);
        }
      })
      .catch((err) => {
        console.error('[QRCode Error]', err);
      });

    return () => {
      cancelled = true;
    };
  }, [value, size, onDataUrlReady]);

  if (!dataUrl) {
    return (
      <div
        style={{ width: size, height: size }}
        className={`bg-slate-100 animate-pulse rounded-lg mx-auto ${className}`}
      />
    );
  }

  return (
    <img
      src={dataUrl}
      alt={`QR code for ${value}`}
      width={size}
      height={size}
      className={`block mx-auto rounded-md ${className}`}
    />
  );
};
