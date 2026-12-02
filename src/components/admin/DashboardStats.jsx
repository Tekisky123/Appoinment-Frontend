import React, { useState } from 'react';
import { Users, Clock, CheckCircle2, XCircle, ArrowRight, MapPin, Check, X, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useQueue } from '../../context/QueueContext';
import { useLanguage } from '../../context/LanguageContext';
import { ConfirmationModal } from '../common/ConfirmationModal';

export const DashboardStats = () => {
  const { activeQueue, history, dashboardStats, slotDuration, completeAppointment, rejectAppointment, isActionLoading } = useQueue();
  const { t, language } = useLanguage();

  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);

  const completedCount = dashboardStats?.completed ?? history.filter((item) => item.status === 'COMPLETED').length;
  const rejectedCount = dashboardStats?.rejected ?? history.filter((item) => item.status === 'REJECTED').length;
  const expiredCount = dashboardStats?.expired ?? history.filter((item) => item.status === 'EXPIRED').length;
  const totalToday = dashboardStats?.todayTotal ?? (activeQueue.length + completedCount + rejectedCount);
  const activeCount = dashboardStats?.activeQueue ?? activeQueue.length;

  const currentServing = activeQueue.length > 0 ? activeQueue[0] : null;
  const nextUp = activeQueue.length > 1 ? activeQueue[1] : null;

  const kpis = [
    {
      label: t('activeQueueCount'),
      value: activeCount,
      sub: language === 'mr' ? 'प्रलंबित अर्जदार' : 'Waiting in queue',
      icon: Users,
      tone: 'text-gov-900',
      iconBg: 'bg-gov-50 text-gov-800 border-gov-200'
    },
    {
      label: t('todaysTotal'),
      value: totalToday,
      sub: language === 'mr' ? 'आजचे एकूण' : 'Issued today',
      icon: Clock,
      tone: 'text-slate-900',
      iconBg: 'bg-slate-100 text-slate-700 border-slate-200'
    },
    {
      label: t('completedCount'),
      value: completedCount,
      sub: language === 'mr' ? 'निकाली निघालेल्या' : 'Resolved meetings',
      icon: CheckCircle2,
      tone: 'text-emerald-700',
      iconBg: 'bg-emerald-50 text-emerald-700 border-emerald-200'
    },
    {
      label: `${t('rejectedCount')} / ${t('expiredCount')}`,
      value: rejectedCount + expiredCount,
      sub: `${rejectedCount} ${t('statusRejected')} • ${expiredCount} ${t('statusExpired')}`,
      icon: XCircle,
      tone: 'text-rose-700',
      iconBg: 'bg-rose-50 text-rose-700 border-rose-200'
    }
  ];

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
      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div
              key={kpi.label}
              className="bg-white p-4 rounded-xl border border-slate-200 shadow-gov flex items-start justify-between gap-2"
            >
              <div className="min-w-0">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 truncate">
                  {kpi.label}
                </p>
                <p className={`text-2xl sm:text-3xl font-bold font-mono tabular-nums mt-1 ${kpi.tone}`}>
                  {kpi.value}
                </p>
                <p className="text-[11px] text-slate-400 mt-1 truncate">{kpi.sub}</p>
              </div>
              <div className={`p-2 rounded-lg border flex-shrink-0 ${kpi.iconBg}`}>
                <Icon className="w-4 h-4" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Currently Serving Spotlight */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-gov overflow-hidden">
        <div className="px-5 py-3.5 bg-gov-900 text-white flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            <h3 className="text-xs sm:text-sm font-semibold uppercase tracking-wider">
              {t('currentlyServing')}
            </h3>
          </div>
          <Link
            to="/admin/appointments"
            className="text-xs font-medium text-amber-300 hover:text-white inline-flex items-center gap-1 transition-colors"
          >
            <span>{language === 'mr' ? 'संपूर्ण रांग पहा' : 'View Full Queue'}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {currentServing ? (
          <div className="p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-200 text-xs font-bold font-mono">
                    #1 • {currentServing.id}
                  </span>
                  {currentServing.isWalkIn && (
                    <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 text-[11px] font-medium">
                      Walk-In
                    </span>
                  )}
                </div>
                <h4 className="text-lg font-bold text-slate-900 font-devanagari">
                  {currentServing.applicantName}
                </h4>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    {currentServing.location}
                  </span>
                  <a
                    href={`tel:${currentServing.mobileNumber}`}
                    className="inline-flex items-center gap-1 text-gov-700 hover:underline font-mono"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    {currentServing.mobileNumber}
                  </a>
                </div>
              </div>

              <div className="bg-slate-50 px-3.5 py-2.5 rounded-lg border border-slate-200 text-left sm:text-right flex-shrink-0">
                <span className="text-[11px] font-medium text-slate-500 block">
                  {language === 'mr' ? 'भेट कालावधी' : 'Allocated Slot'}
                </span>
                <span className="text-sm font-bold text-gov-900 tabular-nums">
                  {slotDuration} {t('minutes')}
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200/80 text-xs sm:text-sm space-y-1">
              <p className="font-semibold text-slate-800">{currentServing.reason}</p>
              {(currentServing.details || currentServing.issueDetails) && (
                <p className="text-xs text-slate-600 leading-relaxed">
                  {currentServing.details || currentServing.issueDetails}
                </p>
              )}
            </div>

            {/* Inline Resolution Actions */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isActionLoading}
                  onClick={() => setShowCompleteModal(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>{t('actionComplete')}</span>
                </button>
                <button
                  type="button"
                  disabled={isActionLoading}
                  onClick={() => setShowRejectModal(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white hover:bg-rose-50 border border-rose-300 disabled:opacity-50 text-rose-700 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                  <span>{t('actionReject')}</span>
                </button>
              </div>

              {nextUp && (
                <div className="text-xs text-slate-500">
                  <span className="font-medium text-slate-400">{t('nextInQueue')}: </span>
                  <span className="font-semibold text-slate-700">
                    #2 {nextUp.applicantName}
                  </span>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="py-10 px-4 text-center text-sm text-slate-500">
            {t('noActiveAppointments')}
          </div>
        )}
      </div>

      {/* Inline Complete Modal */}
      <ConfirmationModal
        isOpen={showCompleteModal}
        title={t('confirmCompleteTitle')}
        message={
          currentServing
            ? `${currentServing.applicantName} (${currentServing.id}) — ${t('confirmCompleteMsg')}`
            : ''
        }
        confirmText={t('actionComplete')}
        cancelText={t('cancelBtn')}
        type="success"
        showInput={true}
        inputLabel={t('completeRemarksPrompt')}
        inputPlaceholder={language === 'mr' ? 'उदा. संबंधित अधिकाऱ्यांना निर्देश दिले.' : 'e.g. Directed BDO to resolve within 7 days.'}
        onConfirm={async (remarks) => {
          if (currentServing) {
            await completeAppointment(currentServing.id, remarks);
          }
          setShowCompleteModal(false);
        }}
        onCancel={() => setShowCompleteModal(false)}
      />

      {/* Inline Reject Modal */}
      <ConfirmationModal
        isOpen={showRejectModal}
        title={t('rejectModalTitle')}
        message={currentServing ? `${currentServing.applicantName} (${currentServing.id})` : ''}
        confirmText={t('confirmRejectBtn')}
        cancelText={t('cancelBtn')}
        type="danger"
        showInput={true}
        presets={rejectPresets}
        inputLabel={t('rejectReasonPrompt')}
        inputPlaceholder={language === 'mr' ? 'कारण नमूद करा...' : 'Enter rejection reason...'}
        onConfirm={async (reason) => {
          if (currentServing) {
            await rejectAppointment(currentServing.id, reason);
          }
          setShowRejectModal(false);
        }}
        onCancel={() => setShowRejectModal(false)}
      />
    </div>
  );
};
