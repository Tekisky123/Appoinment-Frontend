import React, { useState, useMemo } from 'react';
import { Users, Search, Plus, X } from 'lucide-react';
import { AppointmentCard } from '../../components/admin/AppointmentCard';
import { ConfirmationModal } from '../../components/common/ConfirmationModal';
import { useQueue } from '../../context/QueueContext';
import { useLanguage } from '../../context/LanguageContext';
import { NANDED_TALUKAS, APPOINTMENT_REASONS } from '../../data/nandedOptions';

export const Appointments = () => {
  const {
    activeQueue,
    completeAppointment,
    rejectAppointment,
    rescheduleAppointment,
    extendAppointmentTime,
    addRemarks,
    createWalkInAppointment,
    slotDuration,
    isActionLoading,
    showToast
  } = useQueue();
  const { t, language } = useLanguage();

  const [searchQuery, setSearchQuery] = useState('');
  const [completeTarget, setCompleteTarget] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [remarkTarget, setRemarkTarget] = useState(null);
  const [showWalkInModal, setShowWalkInModal] = useState(false);

  const [walkInForm, setWalkInForm] = useState({
    applicantName: '',
    mobileNumber: '',
    reason: 'other',
    customReason: '',
    details: '',
    location: '',
    taluka: 'Nanded'
  });

  const filteredQueue = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return activeQueue;
    return activeQueue.filter(
      (item) =>
        item.applicantName?.toLowerCase().includes(q) ||
        item.id?.toLowerCase().includes(q) ||
        item.mobileNumber?.includes(q) ||
        item.location?.toLowerCase().includes(q) ||
        item.reason?.toLowerCase().includes(q)
    );
  }, [activeQueue, searchQuery]);

  const handleWalkInSubmit = async (e) => {
    e.preventDefault();
    if (!walkInForm.applicantName.trim() || !/^[6-9]\d{9}$/.test(walkInForm.mobileNumber.trim())) {
      showToast(
        language === 'mr'
          ? 'कृपया वैध नाव व १० अंकी मोबाईल क्रमांक भरा.'
          : 'Please enter a valid name and 10-digit mobile number.',
        'error'
      );
      return;
    }

    const selectedReason = APPOINTMENT_REASONS.find((r) => r.value === walkInForm.reason);
    const reasonText =
      walkInForm.reason === 'other' && walkInForm.customReason.trim()
        ? walkInForm.customReason.trim()
        : selectedReason?.[language] || selectedReason?.mr || 'General Meeting';

    try {
      await createWalkInAppointment({
        applicantName: walkInForm.applicantName.trim(),
        mobileNumber: walkInForm.mobileNumber.trim(),
        reason: reasonText,
        category: walkInForm.reason,
        details: walkInForm.details.trim() || reasonText,
        location: `${walkInForm.location.trim() || 'Nanded'} (${walkInForm.taluka})`,
        taluka: walkInForm.taluka
      });
      setShowWalkInModal(false);
      setWalkInForm({
        applicantName: '',
        mobileNumber: '',
        reason: 'other',
        customReason: '',
        details: '',
        location: '',
        taluka: 'Nanded'
      });
    } catch {
      // Toast already handled by QueueContext
    }
  };

  const rejectPresets =
    language === 'mr'
      ? [
          'विषय ग्रामपंचायत / पंचायत समिती अखत्यारीतील आहे',
          'अपूर्ण कागदपत्रे',
          'प्रकरण न्यायप्रविष्ट आहे',
          'अर्जदार अनुपस्थित'
        ]
      : [
          'Not under ZP jurisdiction',
          'Incomplete documentation',
          'Matter sub-judice',
          'Applicant absent'
        ];

  return (
    <div className="space-y-5">
      {/* Header Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-gov space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-base sm:text-lg font-bold text-slate-900 font-devanagari">
                {t('activeQueueCount')}
              </h2>
              <span className="bg-gov-900 text-white text-xs font-semibold font-mono px-2.5 py-0.5 rounded-md tabular-nums">
                {activeQueue.length}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {language === 'mr'
                ? `FIFO क्रमवारी • प्रत्येक भेट ${slotDuration} मिनिटे`
                : `First-In, First-Out Order • ${slotDuration} min per slot`}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowWalkInModal(true)}
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-gov-900 hover:bg-gov-800 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>{t('walkInBtn')}</span>
          </button>
        </div>

        {/* Search Queue */}
        {activeQueue.length > 0 && (
          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('searchPlaceholder')}
              className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-gov-600/20 focus:border-gov-700 outline-none"
            />
          </div>
        )}
      </div>

      {/* Queue Grid */}
      {filteredQueue.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredQueue.map((appointment) => {
            const isFirstInQueue = (appointment.queuePosition || appointment.currentQueuePosition) === 1;
            return (
              <AppointmentCard
                key={appointment.id}
                appointment={appointment}
                isFirst={isFirstInQueue}
                onComplete={(app) => !isActionLoading && setCompleteTarget(app)}
                onReject={(app) => !isActionLoading && setRejectTarget(app)}
                onReschedule={(app) => !isActionLoading && setRescheduleTarget(app)}
                onExtendTime={(app) => !isActionLoading && extendAppointmentTime(app.id, 5)}
                onAddRemark={(app) => !isActionLoading && setRemarkTarget(app)}
              />
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-slate-500 shadow-gov space-y-2">
          <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <Users className="w-6 h-6" />
          </div>
          <h3 className="text-sm sm:text-base font-semibold text-slate-800">
            {searchQuery ? t('noHistoryRecords') : t('noActiveAppointments')}
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            {language === 'mr'
              ? 'नागरिकांनी QR कोडद्वारे नोंदणी केल्यास किंवा थेट नोंदणी केल्यास येथे दिसेल.'
              : 'New citizen registrations via the QR portal or walk-in desk will appear here automatically.'}
          </p>
        </div>
      )}

      {/* Complete Modal */}
      <ConfirmationModal
        isOpen={!!completeTarget}
        title={t('confirmCompleteTitle')}
        message={
          completeTarget
            ? `${completeTarget.applicantName} (#${completeTarget.queuePosition} • ${completeTarget.id}) — ${t('confirmCompleteMsg')}`
            : ''
        }
        confirmText={t('actionComplete')}
        cancelText={t('cancelBtn')}
        type="success"
        showInput={true}
        inputLabel={t('completeRemarksPrompt')}
        inputPlaceholder={language === 'mr' ? 'ऐच्छिक प्रशासकीय शेरा...' : 'Optional administrative remarks...'}
        onConfirm={async (remarks) => {
          if (completeTarget && !isActionLoading) {
            await completeAppointment(completeTarget.id, remarks);
            setCompleteTarget(null);
          }
        }}
        onCancel={() => setCompleteTarget(null)}
      />

      {/* Reject Modal */}
      <ConfirmationModal
        isOpen={!!rejectTarget}
        title={t('rejectModalTitle')}
        message={
          rejectTarget
            ? `${rejectTarget.applicantName} (#${rejectTarget.queuePosition} • ${rejectTarget.id})`
            : ''
        }
        confirmText={t('confirmRejectBtn')}
        cancelText={t('cancelBtn')}
        type="danger"
        showInput={true}
        presets={rejectPresets}
        inputLabel={t('rejectReasonPrompt')}
        inputPlaceholder={language === 'mr' ? 'नाकारण्याचे कारण लिहा...' : 'Enter rejection reason...'}
        onConfirm={async (reason) => {
          if (rejectTarget && !isActionLoading) {
            await rejectAppointment(rejectTarget.id, reason);
            setRejectTarget(null);
          }
        }}
        onCancel={() => setRejectTarget(null)}
      />

      {/* Reschedule Modal */}
      <ConfirmationModal
        isOpen={!!rescheduleTarget}
        title={t('rescheduleModalTitle')}
        message={
          rescheduleTarget
            ? `${rescheduleTarget.applicantName} (#${rescheduleTarget.queuePosition} • ${rescheduleTarget.id})`
            : ''
        }
        confirmText={t('confirmRescheduleBtn')}
        cancelText={t('cancelBtn')}
        type="warning"
        showInput={true}
        inputLabel={t('reschedulePrompt')}
        inputPlaceholder={
          language === 'mr'
            ? 'आज आपली भेट होऊ शकली नाही. कृपया उद्या भेटण्यासाठी यावे.'
            : 'Kindly visit tomorrow at 2:00 PM.'
        }
        onConfirm={async (msg) => {
          if (rescheduleTarget && !isActionLoading) {
            await rescheduleAppointment(rescheduleTarget.id, msg);
            setRescheduleTarget(null);
          }
        }}
        onCancel={() => setRescheduleTarget(null)}
      />

      {/* Add Internal Remark Modal */}
      <ConfirmationModal
        isOpen={!!remarkTarget}
        title={language === 'mr' ? 'प्रशासकीय शेरा जोडा' : 'Add Internal Remark'}
        message={
          remarkTarget
            ? `${remarkTarget.applicantName} (${remarkTarget.id})`
            : ''
        }
        confirmText={language === 'mr' ? 'शेरा जतन करा' : 'Save Remark'}
        cancelText={t('cancelBtn')}
        type="warning"
        showInput={true}
        inputLabel={language === 'mr' ? 'टीप / निर्देश:' : 'Note / Directive:'}
        inputPlaceholder={language === 'mr' ? 'कार्यालयीन शेरा लिहा...' : 'Enter internal note...'}
        onConfirm={async (text) => {
          if (remarkTarget && text && text.trim()) {
            await addRemarks(remarkTarget.id, text);
          }
          setRemarkTarget(null);
        }}
        onCancel={() => setRemarkTarget(null)}
      />

      {/* Walk-In Registration Modal */}
      {showWalkInModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-[2px]">
          <div className="bg-white rounded-xl max-w-md w-full border border-slate-200 shadow-xl overflow-hidden">
            <div className="px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">{t('walkInBtn')}</h3>
              <button
                type="button"
                onClick={() => setShowWalkInModal(false)}
                className="p-1 rounded-md text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleWalkInSubmit} className="p-5 space-y-3.5 text-xs sm:text-sm">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('fullNameLabel')}
                </label>
                <input
                  type="text"
                  required
                  value={walkInForm.applicantName}
                  onChange={(e) => setWalkInForm({ ...walkInForm, applicantName: e.target.value })}
                  placeholder={t('fullNamePlaceholder')}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none focus:border-gov-700"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('mobileLabel')}
                  </label>
                  <input
                    type="tel"
                    required
                    maxLength={10}
                    value={walkInForm.mobileNumber}
                    onChange={(e) =>
                      setWalkInForm({ ...walkInForm, mobileNumber: e.target.value.replace(/\D/g, '') })
                    }
                    placeholder="98XXXXXXXX"
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg font-mono outline-none focus:border-gov-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('talukaSelectLabel')}
                  </label>
                  <select
                    value={walkInForm.taluka}
                    onChange={(e) => setWalkInForm({ ...walkInForm, taluka: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none focus:border-gov-700"
                  >
                    {NANDED_TALUKAS.map((item) => (
                      <option key={item.value} value={item.value}>
                        {item.en}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('locationLabel')}
                </label>
                <input
                  type="text"
                  required
                  value={walkInForm.location}
                  onChange={(e) => setWalkInForm({ ...walkInForm, location: e.target.value })}
                  placeholder={t('locationPlaceholder')}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none focus:border-gov-700"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('reasonLabel')}
                </label>
                <select
                  value={walkInForm.reason}
                  onChange={(e) => setWalkInForm({ ...walkInForm, reason: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none focus:border-gov-700"
                >
                  {APPOINTMENT_REASONS.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r[language] || r.mr}
                    </option>
                  ))}
                </select>
                {walkInForm.reason === 'other' && (
                  <input
                    type="text"
                    value={walkInForm.customReason}
                    onChange={(e) => setWalkInForm({ ...walkInForm, customReason: e.target.value })}
                    placeholder={language === 'mr' ? 'भेटीचा विषय' : 'Specify subject'}
                    className="mt-2 w-full px-3 py-2 border border-slate-300 rounded-lg outline-none focus:border-gov-700"
                  />
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('detailsLabel')}
                </label>
                <textarea
                  rows={2}
                  value={walkInForm.details}
                  onChange={(e) => setWalkInForm({ ...walkInForm, details: e.target.value })}
                  placeholder={t('detailsPlaceholder')}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg outline-none focus:border-gov-700"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowWalkInModal(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  {t('cancelBtn')}
                </button>
                <button
                  type="submit"
                  disabled={isActionLoading}
                  className="px-4 py-2 rounded-lg bg-gov-900 hover:bg-gov-800 disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
                >
                  {t('btnSubmitAppointment')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
