import React, { useState } from 'react';
import {
  Phone,
  MapPin,
  Clock,
  ChevronDown,
  ChevronUp,
  Check,
  X,
  MessageSquarePlus,
  CalendarClock
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { getReasonLabel } from '../../data/nandedOptions';

export const AppointmentCard = ({
  appointment,
  onComplete,
  onReject,
  onReschedule,
  onAddRemark,
  isFirst = false,
  slotDuration = 15
}) => {
  const { t, language } = useLanguage();
  const [expanded, setExpanded] = useState(isFirst);

  const pos = appointment.queuePosition || appointment.currentQueuePosition || '-';
  const idStr = appointment.id || appointment.appointmentId;
  const detailsText = appointment.details || appointment.issueDetails;

  return (
    <div
      className={`bg-white rounded-xl border shadow-gov flex flex-col justify-between overflow-hidden transition-colors ${
        isFirst ? 'border-gov-600 ring-1 ring-gov-600/20' : 'border-slate-200 hover:border-slate-300'
      }`}
    >
      <div>
        {/* Card Header */}
        <div
          className={`px-4 py-2.5 flex items-center justify-between border-b gap-2 ${
            isFirst ? 'bg-gov-900 text-white border-gov-900' : 'bg-slate-50 text-slate-700 border-slate-200'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <span
              dir="ltr"
              className={`text-xs font-bold font-mono px-2 py-0.5 rounded tabular-nums ${
                isFirst ? 'bg-amber-400 text-gov-950' : 'bg-gov-900 text-white'
              }`}
            >
              #{pos}
            </span>
            <span
              dir="ltr"
              className={`text-xs font-mono font-medium truncate ${
                isFirst ? 'text-slate-200' : 'text-slate-600'
              }`}
            >
              {idStr}
            </span>
            {appointment.isWalkIn && (
              <span
                className={`text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                  isFirst ? 'bg-white/15 text-white' : 'bg-slate-200 text-slate-700'
                }`}
              >
                {t('walkInBtn')}
              </span>
            )}
          </div>

          <div
            className={`flex items-center gap-1 text-xs font-semibold tabular-nums flex-shrink-0 ${
              isFirst ? 'text-amber-300' : 'text-slate-700'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>
              {isFirst
                ? t('inSessionLabel')
                : `${Math.max(1, (Number(pos) - 1) * slotDuration)} ${t('minutes')}`}
            </span>
          </div>
        </div>

        {/* Body */}
        <div className="p-4 space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <h4 className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                {appointment.applicantName}
              </h4>
              <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1">
                <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                <span className="truncate">{appointment.location}</span>
              </div>
            </div>

            <a
              href={`tel:${appointment.mobileNumber}`}
              dir="ltr"
              className="flex items-center gap-1.5 min-h-[36px] px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-mono font-medium transition-colors flex-shrink-0"
            >
              <Phone className="w-3 h-3 text-gov-700" />
              <span>{appointment.mobileNumber}</span>
            </a>
          </div>

          <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200/70 text-xs">
            <span className="font-semibold text-slate-500 block mb-0.5">{t('reasonPurpose')}</span>
            <p className="text-slate-800 font-medium leading-relaxed">
              {getReasonLabel(appointment.reason, language)}
            </p>
          </div>

          {/* Expandable Details & Remarks */}
          {detailsText && (
            <div>
              <button
                type="button"
                onClick={() => setExpanded(!expanded)}
                className="min-h-[32px] text-xs font-semibold text-gov-700 hover:text-gov-900 flex items-center gap-1 cursor-pointer"
              >
                <span>{t('detailedIssue')}</span>
                {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>

              {expanded && (
                <div className="mt-2 space-y-2">
                  <p className="p-2.5 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-700 leading-relaxed">
                    {detailsText}
                  </p>
                  {Array.isArray(appointment.internalRemarks) && appointment.internalRemarks.length > 0 && (
                    <div className="p-2.5 bg-amber-50/70 rounded-lg border border-amber-200 text-xs space-y-1">
                      <span className="font-semibold text-amber-900 block">
                        {t('internalRemarksTitle')}
                      </span>
                      {appointment.internalRemarks.map((rem, idx) => (
                        <p key={idx} className="text-amber-950">
                          • {rem.text}
                        </p>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Footer Actions */}
      <div className="px-4 py-3 bg-slate-50/60 border-t border-slate-100 flex items-center gap-2">
        <button
          type="button"
          onClick={() => onComplete(appointment)}
          className="flex-1 min-h-[42px] flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors cursor-pointer"
        >
          <Check className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>{t('actionComplete')}</span>
        </button>

        <button
          type="button"
          onClick={() => onReject(appointment)}
          className="flex-1 min-h-[42px] flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-white hover:bg-rose-50 border border-rose-300 text-rose-700 text-xs font-semibold transition-colors cursor-pointer"
        >
          <X className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>{t('actionReject')}</span>
        </button>

        {onReschedule && (
          <button
            type="button"
            onClick={() => onReschedule(appointment)}
            title={t('actionReschedule')}
            aria-label={t('actionReschedule')}
            className="min-h-[42px] min-w-[42px] flex items-center justify-center p-2 rounded-lg bg-white hover:bg-amber-50 border border-slate-200 hover:border-amber-300 text-amber-700 transition-colors cursor-pointer"
          >
            <CalendarClock className="w-4 h-4" />
          </button>
        )}

        {onAddRemark && (
          <button
            type="button"
            onClick={() => onAddRemark(appointment)}
            title={t('addRemarkTitle')}
            aria-label={t('addRemarkTitle')}
            className="min-h-[42px] min-w-[42px] flex items-center justify-center p-2 rounded-lg bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 transition-colors cursor-pointer"
          >
            <MessageSquarePlus className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
