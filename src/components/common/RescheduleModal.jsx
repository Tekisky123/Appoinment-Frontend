import React, { useState, useEffect } from 'react';
import { CalendarClock, X, Calendar, MessageSquare, AlertCircle } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export const RescheduleModal = ({
  isOpen,
  appointment,
  onConfirm,
  onCancel,
  isLoading = false,
}) => {
  const { language } = useLanguage();

  const getTomorrowDate = () => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  const getTodayDate = () => {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  };

  const defaultMessage =
    language === 'mr'
      ? 'आज आपली भेट होऊ शकली नाही. कृपया उद्या भेटण्यासाठी यावे. धन्यवाद.'
      : 'Your appointment could not be completed today. Kindly visit tomorrow. Thank you.';

  const [rescheduledDate, setRescheduledDate] = useState(getTomorrowDate());
  const [message, setMessage] = useState(defaultMessage);

  useEffect(() => {
    if (isOpen) {
      setRescheduledDate(getTomorrowDate());
      setMessage(defaultMessage);
    }
  }, [isOpen, language]);

  if (!isOpen || !appointment) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onConfirm({
      rescheduledToDate: rescheduledDate || getTomorrowDate(),
      rescheduleMessage: message.trim() || defaultMessage,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reschedule-modal-title"
    >
      <div className="bg-white rounded-md max-w-md w-full p-5 border border-slate-300 shadow-sm">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-200">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 rounded bg-amber-50 border border-amber-300 text-amber-800 flex-shrink-0">
              <CalendarClock className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h3 id="reschedule-modal-title" className="text-base font-bold text-slate-900">
                उद्या या / पुनर्नियोजन (Reschedule)
              </h3>
              <p className="text-xs text-slate-600 font-devanagari truncate">
                {appointment.applicantName} (टोकन #{appointment.queuePosition || appointment.currentQueuePosition || '-'})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            disabled={isLoading}
            aria-label="Close reschedule dialog"
            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded text-slate-600 hover:text-slate-900 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Next Visit Date */}
          <div>
            <label htmlFor="reschedule-date-input" className="text-xs sm:text-sm font-bold text-slate-800 mb-1.5 flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-slate-700" aria-hidden="true" />
              <span>पुढील भेटीची तारीख (Next Visit Date) *</span>
            </label>
            <input
              id="reschedule-date-input"
              type="date"
              min={getTodayDate()}
              value={rescheduledDate}
              onChange={(e) => setRescheduledDate(e.target.value)}
              required
              className="w-full min-h-[44px] px-3 py-2 text-sm sm:text-base bg-white border border-slate-400 rounded outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 font-mono font-semibold text-slate-900"
            />
            <p className="text-xs text-slate-600 mt-1">
              डीफॉल्ट तारीख: उद्याची तारीख (Tomorrow)
            </p>
          </div>

          {/* Citizen Notification / Custom Message */}
          <div>
            <label htmlFor="reschedule-msg-input" className="text-xs sm:text-sm font-bold text-slate-800 mb-1.5 flex items-center gap-1.5">
              <MessageSquare className="w-4 h-4 text-amber-700" aria-hidden="true" />
              <span>नागरिकासाठी सूचना / निरोप (Citizen Message)</span>
            </label>
            <textarea
              id="reschedule-msg-input"
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="उदा. कामाच्या तातडीच्या बैठकीमुळे आज भेट होऊ शकली नाही. कृपया उद्या भेटण्यासाठी यावे."
              className="w-full p-3 text-sm bg-white border border-slate-400 rounded outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900 font-devanagari text-slate-900 leading-relaxed"
            />
            <p className="text-xs text-slate-600 mt-1">
              हा निरोप नागरिकाच्या स्टेटस स्क्रीनवर थेट दिसेल.
            </p>
          </div>

          {/* Quick Notice */}
          <div className="bg-amber-50 border border-amber-300 rounded p-3 text-xs sm:text-sm text-slate-900 leading-relaxed flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-amber-800 flex-shrink-0 mt-0.5" aria-hidden="true" />
            <span>
              हा अर्ज <strong>Rescheduled</strong> म्हणून इतिहासात जतन होईल आणि पुढील टोकन पुढे सरकेल.
            </span>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={onCancel}
              disabled={isLoading}
              className="min-h-[44px] px-4 py-2.5 rounded border border-slate-400 bg-white text-sm font-semibold text-slate-800 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              रद्द करा (Cancel)
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="min-h-[44px] px-4 py-2.5 rounded bg-amber-700 hover:bg-amber-800 text-white text-sm font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <CalendarClock className="w-4 h-4" aria-hidden="true" />
              <span>{isLoading ? 'प्रक्रिया सुरू आहे...' : 'उद्या या (Confirm Reschedule)'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
