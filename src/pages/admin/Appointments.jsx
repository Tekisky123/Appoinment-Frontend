import React, { useState, useMemo, useRef } from 'react';
import { Users, Search, Plus, X } from 'lucide-react';
import { AppointmentCard } from '../../components/admin/AppointmentCard';
import { ConfirmationModal } from '../../components/common/ConfirmationModal';
import { Pagination } from '../../components/common/Pagination';
import { useQueue } from '../../context/QueueContext';
import { useLanguage } from '../../context/LanguageContext';
import {
  NANDED_TALUKAS,
  APPOINTMENT_REASONS,
  getTalukaLabel,
  getRejectPresets
} from '../../data/nandedOptions';

const QUEUE_PAGE_SIZE = 9;

export const Appointments = () => {
  const {
    activeQueue,
    completeAppointment,
    rejectAppointment,
    rescheduleAppointment,
    addRemarks,
    createWalkInAppointment,
    slotDuration,
    isActionLoading,
    showToast
  } = useQueue();
  const { t, language } = useLanguage();

  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [completeTarget, setCompleteTarget] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [remarkTarget, setRemarkTarget] = useState(null);
  const [showWalkInModal, setShowWalkInModal] = useState(false);
  const walkInLockRef = useRef(false);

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

  const totalPages = Math.max(1, Math.ceil(filteredQueue.length / QUEUE_PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedQueue = filteredQueue.slice(
    (safePage - 1) * QUEUE_PAGE_SIZE,
    safePage * QUEUE_PAGE_SIZE
  );

  const handleWalkInSubmit = async (e) => {
    e.preventDefault();
    if (walkInLockRef.current || isActionLoading) return;

    if (!walkInForm.applicantName.trim() || !/^[6-9]\d{9}$/.test(walkInForm.mobileNumber.trim())) {
      showToast(t('errMobileInvalid'), 'error');
      return;
    }

    const selectedReason = APPOINTMENT_REASONS.find((r) => r.value === walkInForm.reason);
    const reasonText =
      walkInForm.reason === 'other' && walkInForm.customReason.trim()
        ? walkInForm.customReason.trim()
        : selectedReason?.[language] || selectedReason?.mr || 'Other';

    walkInLockRef.current = true;
    try {
      await createWalkInAppointment({
        applicantName: walkInForm.applicantName.trim(),
        mobileNumber: walkInForm.mobileNumber.trim(),
        reason: reasonText,
        category: walkInForm.reason,
        details: walkInForm.details.trim() || reasonText,
        location: `${walkInForm.location.trim() || 'Nanded'} (${getTalukaLabel(
          walkInForm.taluka,
          language
        )})`,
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
      // Handled in context
    } finally {
      walkInLockRef.current = false;
    }
  };

  const rejectPresets = getRejectPresets(language);

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Header Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-xl border border-slate-200 shadow-gov space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2.5">
              <h2 className="text-base sm:text-lg font-bold text-slate-900">
                {t('activeQueueCount')}
              </h2>
              <span
                dir="ltr"
                className="bg-gov-900 text-white text-xs font-semibold font-mono px-2.5 py-0.5 rounded-md tabular-nums"
              >
                {activeQueue.length}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {t('queueOrderNote', { mins: slotDuration })}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowWalkInModal(true)}
            className="w-full sm:w-auto min-h-[44px] inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-gov-900 hover:bg-gov-800 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>{t('walkInBtn')}</span>
          </button>
        </div>

        {/* Search Queue */}
        {activeQueue.length > 0 && (
          <div className="relative max-w-md">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              placeholder={t('searchPlaceholder')}
              className="w-full min-h-[44px] pl-9 pr-3 py-2 text-base sm:text-sm bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:ring-2 focus:ring-gov-600/20 focus:border-gov-700 outline-none"
            />
          </div>
        )}
      </div>

      {/* Queue Grid */}
      {filteredQueue.length > 0 ? (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {paginatedQueue.map((appointment) => {
              const isFirstInQueue =
                (appointment.queuePosition || appointment.currentQueuePosition) === 1;
              return (
                <AppointmentCard
                  key={appointment.id}
                  appointment={appointment}
                  isFirst={isFirstInQueue}
                  slotDuration={slotDuration}
                  onComplete={(app) => !isActionLoading && setCompleteTarget(app)}
                  onReject={(app) => !isActionLoading && setRejectTarget(app)}
                  onReschedule={(app) => !isActionLoading && setRescheduleTarget(app)}
                  onAddRemark={(app) => !isActionLoading && setRemarkTarget(app)}
                />
              );
            })}
          </div>

          {filteredQueue.length > QUEUE_PAGE_SIZE && (
            <div className="bg-white px-4 py-3 rounded-xl border border-slate-200 shadow-gov">
              <Pagination
                currentPage={safePage}
                totalItems={filteredQueue.length}
                pageSize={QUEUE_PAGE_SIZE}
                onPageChange={setCurrentPage}
                className="border-t-0 pt-0"
              />
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 p-8 sm:p-10 text-center text-slate-500 shadow-gov space-y-2">
          <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <Users className="w-6 h-6" />
          </div>
          <h3 className="text-sm sm:text-base font-semibold text-slate-800">
            {searchQuery ? t('noQueueSearchMatch') : t('noActiveAppointments')}
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            {t('queueEmptyHint')}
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
        inputPlaceholder={t('completeRemarksPlaceholder')}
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
        inputPlaceholder={t('rejectReasonPlaceholder')}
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
        inputPlaceholder={t('reschedulePlaceholder')}
        onConfirm={async (msg) => {
          if (rescheduleTarget && !isActionLoading) {
            await rescheduleAppointment(rescheduleTarget.id, msg);
            setRescheduleTarget(null);
          }
        }}
        onCancel={() => setRescheduleTarget(null)}
      />

      {/* Add Remark Modal */}
      <ConfirmationModal
        isOpen={!!remarkTarget}
        title={t('addRemarkTitle')}
        message={remarkTarget ? `${remarkTarget.applicantName} (${remarkTarget.id})` : ''}
        confirmText={t('saveRemarkBtn')}
        cancelText={t('cancelBtn')}
        type="warning"
        showInput={true}
        inputLabel={t('addRemarkLabel')}
        inputPlaceholder={t('addRemarkPlaceholder')}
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/50 backdrop-blur-[2px]">
          <div className="bg-white rounded-xl max-w-md w-full max-h-[92vh] overflow-y-auto border border-slate-200 shadow-xl">
            <div className="px-4 sm:px-5 py-3.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between sticky top-0 z-10">
              <h3 className="text-sm font-bold text-slate-900">{t('walkInBtn')}</h3>
              <button
                type="button"
                onClick={() => setShowWalkInModal(false)}
                aria-label="Close"
                className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleWalkInSubmit} className="p-4 sm:p-5 space-y-3.5 text-sm">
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
                  className="w-full min-h-[44px] px-3 py-2 text-base sm:text-sm border border-slate-300 rounded-lg outline-none focus:border-gov-700"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('mobileLabel')}
                  </label>
                  <input
                    type="tel"
                    dir="ltr"
                    required
                    inputMode="numeric"
                    maxLength={10}
                    value={walkInForm.mobileNumber}
                    onChange={(e) =>
                      setWalkInForm({
                        ...walkInForm,
                        mobileNumber: e.target.value.replace(/\D/g, '')
                      })
                    }
                    placeholder="98XXXXXXXX"
                    className="w-full min-h-[44px] px-3 py-2 text-base sm:text-sm border border-slate-300 rounded-lg font-mono outline-none focus:border-gov-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('talukaSelectLabel')}
                  </label>
                  <select
                    value={walkInForm.taluka}
                    onChange={(e) => setWalkInForm({ ...walkInForm, taluka: e.target.value })}
                    className="w-full min-h-[44px] px-3 py-2 text-base sm:text-sm border border-slate-300 rounded-lg outline-none focus:border-gov-700"
                  >
                    {NANDED_TALUKAS.map((item) => (
                      <option key={item.value} value={item.value}>
                        {getTalukaLabel(item, language)}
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
                  className="w-full min-h-[44px] px-3 py-2 text-base sm:text-sm border border-slate-300 rounded-lg outline-none focus:border-gov-700"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('reasonLabel')}
                </label>
                <select
                  value={walkInForm.reason}
                  onChange={(e) => setWalkInForm({ ...walkInForm, reason: e.target.value })}
                  className="w-full min-h-[44px] px-3 py-2 text-base sm:text-sm border border-slate-300 rounded-lg outline-none focus:border-gov-700"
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
                    placeholder={t('customReasonPlaceholder')}
                    className="mt-2 w-full min-h-[44px] px-3 py-2 text-base sm:text-sm border border-slate-300 rounded-lg outline-none focus:border-gov-700"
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
                  className="w-full px-3 py-2 text-base sm:text-sm border border-slate-300 rounded-lg outline-none focus:border-gov-700"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowWalkInModal(false)}
                  className="min-h-[42px] px-4 py-2 rounded-lg border border-slate-200 text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  {t('cancelBtn')}
                </button>
                <button
                  type="submit"
                  disabled={isActionLoading}
                  className="min-h-[42px] px-4 py-2 rounded-lg bg-gov-900 hover:bg-gov-800 disabled:opacity-50 text-white text-xs sm:text-sm font-semibold cursor-pointer"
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
