import React from 'react';

export const ZpLogo = ({ size = 48, className = '' }) => {
  return (
    <img
      src="/zp-logo.svg"
      alt="Zilla Parishad Nanded Emblem"
      width={size}
      height={size}
      className={`inline-block select-none object-contain flex-shrink-0 drop-shadow-sm ${className}`}
    />
  );
};
