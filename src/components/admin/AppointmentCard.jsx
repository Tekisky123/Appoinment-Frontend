import React, { useState } from 'react';
import { Phone, MapPin, Clock, ChevronDown, ChevronUp, Check, X, Tag } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export const AppointmentCard = ({
  appointment,
  onComplete,
  onReject,
  isFirst = false,
}) => {
  const { t } = useLanguage();
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className={`bg-white rounded-2xl sm:rounded-3xl border transition-all duration-200 overflow-hidden shadow-sm flex flex-col justify-between ${
        isFirst
          ? 'border-emerald-400 ring-2 ring-emerald-500/20 shadow-emerald-500/10'
          : 'border-slate-200 hover:border-slate-300 hover:shadow-md'
      }`}
    >
      <div>
        {/* Top Header: Queue Position & Estimated Time */}
        <div
          className={`px-3.5 sm:px-4 py-2.5 flex items-center justify-between border-b gap-2 ${
            isFirst
              ? 'bg-emerald-50 border-emerald-100 text-emerald-900'
              : 'bg-slate-50/80 border-slate-100 text-slate-700'
          }`}
        >
          <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
            <span
              className={`text-xs font-black px-2.5 py-0.5 rounded-full ${
                isFirst
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-gov-900 text-white'
              }`}
            >
              {t('queuePosition').toUpperCase()} {appointment.queuePosition || appointment.currentQueuePosition || '-'}
            </span>
            <span className="text-[11px] font-semibold text-slate-500">
              {appointment.id || appointment.appointmentId}
            </span>
          </div>

          <div className="flex items-center gap-1 text-xs font-bold text-slate-800 flex-shrink-0">
            <Clock className="w-3.5 h-3.5 text-gov-700" />
            <span className="whitespace-nowrap">{appointment.estimatedTimeFormatted || 'Allocated Slot'}</span>
          </div>
        </div>

        {/* Main Body */}
        <div className="p-3.5 sm:p-4 space-y-3">
          {/* Applicant Name & Mobile */}
          <div className="flex flex-col xs:flex-row xs:items-start justify-between gap-2">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">
                {t('applicantName')}
              </span>
              <h4 className="text-sm sm:text-base font-bold text-slate-900 leading-snug font-devanagari">
                {appointment.applicantName}
              </h4>
            </div>

            <a
              href={`tel:${appointment.mobileNumber}`}
              className="self-start flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors active:scale-95 whitespace-nowrap"
              title="Call Applicant"
            >
              <Phone className="w-3.5 h-3.5 text-gov-700" />
              <span>{appointment.mobileNumber}</span>
            </a>
          </div>

          {/* Reason / Purpose */}
          <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-xs">
            <span className="font-bold text-slate-600 block mb-0.5">
              {t('reasonPurpose')}:
            </span>
            <p className="text-slate-800 font-medium leading-relaxed">{appointment.reason}</p>
          </div>

          {/* Location */}
          <div className="flex items-center gap-1.5 text-xs text-slate-600">
            <MapPin className="w-3.5 h-3.5 text-gov-700 flex-shrink-0" />
            <span className="font-semibold text-slate-500">{t('sourceLocation')}:</span>
            <span className="font-medium text-slate-800 truncate">{appointment.location}</span>
          </div>

          {/* Expandable Issue Details */}
          {appointment.details && (
            <div className="pt-0.5">
              <button
                type="button"
                onClick={() => setExpanded(!expanded)}
                className="text-[11px] font-semibold text-gov-700 hover:text-gov-900 flex items-center gap-1 transition-colors"
              >
                <span>{t('detailedIssue')}</span>
                {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>

              {expanded && (
                <div className="mt-2 p-3 bg-amber-50/70 rounded-xl border border-amber-200/70 text-xs text-slate-700 leading-relaxed animate-in fade-in duration-150">
                  {appointment.details}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons: [COMPLETE] [REJECT] */}
      <div className="p-3.5 sm:p-4 pt-0 grid grid-cols-2 gap-2 border-t border-slate-100 mt-2">
        <button
          type="button"
          onClick={() => onComplete(appointment)}
          className="flex items-center justify-center gap-1.5 py-2.5 sm:py-3 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white text-xs sm:text-sm font-bold shadow-sm transition-all"
        >
          <Check className="w-4 h-4 stroke-[3]" />
          <span>{t('actionComplete')}</span>
        </button>

        <button
          type="button"
          onClick={() => onReject(appointment)}
          className="flex items-center justify-center gap-1.5 py-2.5 sm:py-3 px-3 rounded-xl bg-white hover:bg-rose-50 border border-rose-300 active:scale-95 text-rose-600 text-xs sm:text-sm font-bold shadow-sm transition-all"
        >
          <X className="w-4 h-4 stroke-[2.5]" />
          <span>{t('actionReject')}</span>
        </button>
      </div>
    </div>
  );
};
