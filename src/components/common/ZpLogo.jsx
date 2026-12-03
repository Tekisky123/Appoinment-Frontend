import React from 'react';
import zpLogoImg from '../../assets/zp-logo.png';
import nationalEmblemImg from '../../assets/national-emblem.png';

export const ZpLogo = ({ size = 44, className = '' }) => {
  return (
    <img
      src={zpLogoImg}
      alt="जिल्हा परिषद नांदेड"
      width={size}
      height={size}
      className={`inline-block select-none rounded-full object-cover flex-shrink-0 ${className}`}
    />
  );
};

export const NationalEmblem = ({ height = 38, variant = 'light', className = '' }) => {
  return (
    <span
      className={`inline-flex items-center justify-center rounded-md flex-shrink-0 ${
        variant === 'dark' ? 'bg-white/95 px-1.5 py-1 shadow-sm' : 'p-0.5'
      } ${className}`}
    >
      <img
        src={nationalEmblemImg}
        alt="सत्यमेव जयते"
        style={{ height: `${height}px`, width: 'auto' }}
        className="select-none object-contain block"
      />
    </span>
  );
};

export const GovBrandHeader = ({
  subtitle,
  title,
  officeTitle,
  variant = 'dark',
  compact = false
}) => {
  const isDark = variant === 'dark';

  return (
    <div className="flex items-center gap-2 sm:gap-3 min-w-0">
      <NationalEmblem height={compact ? 28 : 34} variant={variant} />
      <ZpLogo
        size={compact ? 34 : 42}
        className={isDark ? 'ring-1 ring-white/40 bg-white' : 'ring-1 ring-slate-200 bg-white'}
      />
      <div className="min-w-0 leading-tight">
        {subtitle && (
          <p
            className={`text-[10px] sm:text-[11px] font-medium truncate ${
              isDark ? 'text-amber-300' : 'text-amber-700'
            }`}
          >
            {subtitle}
          </p>
        )}
        <p
          className={`text-sm sm:text-base font-bold truncate ${
            isDark ? 'text-white' : 'text-gov-900'
          }`}
        >
          {title}
        </p>
        {officeTitle && (
          <p
            className={`text-[11px] sm:text-xs font-medium truncate ${
              isDark ? 'text-slate-200' : 'text-slate-600'
            }`}
          >
            {officeTitle}
          </p>
        )}
      </div>
    </div>
  );
};
