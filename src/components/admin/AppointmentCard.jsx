import React, { useState } from 'react';
import { Phone, MapPin, Clock, ChevronDown, ChevronUp, Check, X, CalendarClock } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { getAppointmentDisplayTime, formatTime12h } from '../../utils/timeUtils';

export const AppointmentCard = ({
  appointment,
  onComplete,
  onReject,
  onReschedule,
  onExtendTime,
  slotDuration,
  isFirst = false,
}) => {
  const { t } = useLanguage();
  const [expanded, setExpanded] = useState(false);

  return (
    <article
      className={`bg-white rounded-md border overflow-hidden flex flex-col justify-between ${
        isFirst
          ? 'border-2 border-emerald-700'
          : 'border-slate-300'
      }`}
    >
      <div>
        {/* Top Header: Queue Position & Estimated Time */}
        <div
          className={`px-3.5 py-2.5 flex items-center justify-between border-b gap-2 flex-wrap ${
            isFirst
              ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
              : 'bg-slate-100 border-slate-200 text-slate-900'
          }`}
        >
          <div className="flex items-center gap-2 flex-wrap">
            <span
              className={`text-xs font-bold px-2 py-0.5 rounded tabular-nums ${
                isFirst
                  ? 'bg-emerald-700 text-white'
                  : 'bg-slate-900 text-white'
              }`}
            >
              {t('queuePosition').toUpperCase()} {appointment.queuePosition || appointment.currentQueuePosition || '-'}
            </span>
            <span className="text-xs font-mono font-semibold text-slate-700">
              {appointment.id || appointment.appointmentId}
            </span>
          </div>

          <div className="flex items-center gap-1.5 flex-shrink-0">
            <div className="flex items-center gap-1 text-xs font-bold text-slate-900 tabular-nums" title="भेट वेळ / Actual Booking Time">
              <Clock className="w-3.5 h-3.5 text-slate-700" aria-hidden="true" />
              <span className="whitespace-nowrap">{getAppointmentDisplayTime(appointment, slotDuration)}</span>
            </div>
            {onExtendTime && (
              <button
                type="button"
                onClick={() => onExtendTime(appointment)}
                className="text-xs font-bold text-slate-900 bg-white hover:bg-slate-200 border border-slate-400 px-2 py-0.5 rounded cursor-pointer transition-colors"
                title="वेळ +५ मिनिटे वाढवा (Increase time by 5 min)"
              >
                +5 Min
              </button>
            )}
          </div>
        </div>

        {/* Main Body */}
        <div className="p-3.5 sm:p-4 space-y-3">
          {/* Applicant Name & Mobile */}
          <div className="flex flex-col xs:flex-row xs:items-start justify-between gap-2">
            <div className="min-w-0">
              <span className="text-[11px] uppercase font-bold text-slate-600 block tracking-wide">
                {t('applicantName')}
              </span>
              <h3 className="text-base font-bold text-slate-900 leading-snug font-devanagari break-words">
                {appointment.applicantName}
              </h3>
            </div>

            <a
              href={`tel:${appointment.mobileNumber}`}
              className="self-start inline-flex items-center gap-1.5 min-h-[36px] px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 border border-slate-300 text-slate-900 text-xs sm:text-sm font-semibold font-mono transition-colors whitespace-nowrap"
              title="Call Applicant"
            >
              <Phone className="w-3.5 h-3.5 text-slate-700" aria-hidden="true" />
              <span>{appointment.mobileNumber}</span>
            </a>
          </div>

          {/* School Name & Designation (if provided) */}
          {(appointment.schoolName || appointment.designation) && (
            <div className="flex items-center gap-2 flex-wrap text-xs sm:text-sm text-slate-800 bg-slate-50 border border-slate-200 p-2.5 rounded">
              {appointment.schoolName && (
                <div>
                  <span className="font-bold text-slate-900">शाळा: </span>
                  <span className="font-devanagari">{appointment.schoolName}</span>
                </div>
              )}
              {appointment.schoolName && appointment.designation && <span className="text-slate-400">|</span>}
              {appointment.designation && (
                <div>
                  <span className="font-bold text-slate-900">पद: </span>
                  <span className="font-devanagari">{appointment.designation}</span>
                </div>
              )}
            </div>
          )}

          {/* Reason / Purpose */}
          <div className="bg-slate-50 p-2.5 rounded border border-slate-200 text-xs sm:text-sm">
            <span className="font-bold text-slate-700 block mb-0.5">
              {t('reasonPurpose')}:
            </span>
            <p className="text-slate-900 font-medium leading-relaxed">{appointment.reason}</p>
          </div>

          {/* Location & Booking Timestamp */}
          <div className="flex items-center justify-between gap-2 text-xs text-slate-700 flex-wrap">
            <div className="flex items-center gap-1.5 min-w-0">
              <MapPin className="w-3.5 h-3.5 text-slate-700 flex-shrink-0" aria-hidden="true" />
              <span className="font-semibold text-slate-700">{t('sourceLocation')}:</span>
              <span className="font-medium text-slate-900 break-words">{appointment.location}</span>
            </div>

            {(appointment.submittedAt || appointment.createdAt) && (
              <span className="text-[11px] font-semibold text-slate-700 bg-slate-100 border border-slate-200 px-2 py-0.5 rounded flex items-center gap-1">
                <CalendarClock className="w-3 h-3 text-slate-600" aria-hidden="true" />
                नोंदणी: {formatTime12h(appointment.submittedAt || appointment.createdAt)}
              </span>
            )}
          </div>

          {/* Expandable Issue Details */}
          {appointment.details && (
            <div className="pt-0.5">
              <button
                type="button"
                onClick={() => setExpanded(!expanded)}
                aria-expanded={expanded}
                className="text-xs font-bold text-slate-900 hover:underline flex items-center gap-1 cursor-pointer py-1"
              >
                <span>{t('detailedIssue')}</span>
                {expanded ? <ChevronUp className="w-4 h-4" aria-hidden="true" /> : <ChevronDown className="w-4 h-4" aria-hidden="true" />}
              </button>

              {expanded && (
                <div className="mt-1.5 p-3 bg-amber-50 rounded border border-amber-300 text-xs sm:text-sm text-slate-900 leading-relaxed font-devanagari">
                  {appointment.details}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons: [COMPLETE] [REJECT] [COME TOMORROW / RESCHEDULE] */}
      <div className="p-3.5 pt-3 border-t border-slate-200 bg-slate-50 space-y-2">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => onComplete(appointment)}
            className="min-h-[44px] flex items-center justify-center gap-1.5 py-2 px-3 rounded bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer"
            title="भेट पूर्ण झाली (Mark Complete)"
          >
            <Check className="w-4 h-4" aria-hidden="true" />
            <span>{t('actionComplete')}</span>
          </button>

          <button
            type="button"
            onClick={() => onReject(appointment)}
            className="min-h-[44px] flex items-center justify-center gap-1.5 py-2 px-3 rounded bg-white hover:bg-red-50 border border-red-600 text-red-700 text-xs sm:text-sm font-bold transition-colors cursor-pointer"
            title="अर्ज नाकारा (Reject)"
          >
            <X className="w-4 h-4" aria-hidden="true" />
            <span>{t('actionReject')}</span>
          </button>
        </div>

        {onReschedule && (
          <button
            type="button"
            onClick={() => onReschedule(appointment)}
            className="w-full min-h-[44px] flex items-center justify-center gap-1.5 py-2 px-3 rounded bg-amber-50 hover:bg-amber-100 border border-amber-600 text-amber-950 text-xs sm:text-sm font-bold transition-colors cursor-pointer"
            title="उद्या या / Reschedule to tomorrow"
          >
            <CalendarClock className="w-4 h-4 text-amber-800" aria-hidden="true" />
            <span>उद्या या / Reschedule (Come Tomorrow)</span>
          </button>
        )}
      </div>
    </article>
  );
};
