import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { User, Phone, MapPin, FileQuestion, MessageSquare, AlertCircle, ArrowRight, RotateCcw, Building2, Clock, CheckCircle2, ShieldCheck, HelpCircle } from 'lucide-react';
import { ZpLogo } from '../../components/common/ZpLogo';
import { LanguageSwitcher } from '../../components/common/LanguageSwitcher';
import { NetworkBanner } from '../../components/common/NetworkBanner';
import { ToastNotification } from '../../components/common/ToastNotification';
import { useQueue } from '../../context/QueueContext';
import { useLanguage } from '../../context/LanguageContext';
import { NANDED_TALUKAS, APPOINTMENT_REASONS } from '../../data/mockAppointments';

export const AppointmentForm = () => {
  const { officeCode } = useParams();
  const navigate = useNavigate();
  const { isOnline, submitAppointment, isNetworkOnline, showToast } = useQueue();
  const { t, language } = useLanguage();

  // Redirect if offline
  useEffect(() => {
    if (!isOnline) {
      navigate(`/appointment/${officeCode || 'zp-ceo-nanded'}/unavailable`, { replace: true });
    }
  }, [isOnline, officeCode, navigate]);

  // Form State
  const initialForm = {
    applicantName: '',
    mobileNumber: '',
    reason: '',
    customReason: '',
    details: '',
    location: '',
    taluka: 'Nanded',
  };

  const [formData, setFormData] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = () => {
    const errs = {};
    if (!formData.applicantName.trim()) {
      errs.applicantName = t('errNameRequired');
    }

    const cleanMobile = formData.mobileNumber.replace(/\D/g, '');
    if (!cleanMobile || cleanMobile.length !== 10) {
      errs.mobileNumber = t('errMobileInvalid');
    }

    if (!formData.reason) {
      errs.reason = t('errReasonRequired');
    }

    if (!formData.details.trim()) {
      errs.details = t('errDetailsRequired');
    }

    if (!formData.location.trim()) {
      errs.location = t('errLocationRequired');
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isOnline) {
      navigate(`/appointment/${officeCode || 'zp-ceo-nanded'}/unavailable`, { replace: true });
      return;
    }

    if (!validate()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const finalReason = formData.reason === 'other' && formData.customReason.trim()
        ? `इतर: ${formData.customReason.trim()}`
        : APPOINTMENT_REASONS.find(r => r.value === formData.reason)?.[language] || formData.reason;

      const combinedLocation = `${formData.location.trim()} (ता. ${formData.taluka})`;

      const newAppointment = await submitAppointment({
        applicantName: formData.applicantName,
        mobileNumber: formData.mobileNumber,
        reason: finalReason,
        category: formData.reason,
        details: formData.details,
        location: combinedLocation,
        taluka: formData.taluka,
      });

      setIsSubmitting(false);

      // Navigate to success screen
      navigate(`/appointment/${officeCode || 'zp-ceo-nanded'}/success?id=${newAppointment.id || newAppointment.appointmentId}`, {
        state: { appointment: newAppointment },
        replace: true,
      });
    } catch (err) {
      setIsSubmitting(false);
      if (err.code === 'OFFICE_OFFLINE' || err.status === 403) {
        navigate(`/appointment/${officeCode || 'zp-ceo-nanded'}/unavailable`, { replace: true });
      } else {
        showToast(err.message || 'Error creating appointment', 'error');
      }
    }
  };

  const handleClear = () => {
    setFormData(initialForm);
    setErrors({});
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between antialiased overflow-x-hidden pb-safe">
      <NetworkBanner />
      <ToastNotification />

      {/* Public Header */}
      <header className="bg-gov-900 text-white shadow-md border-b border-gov-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-3 sm:py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <ZpLogo size={46} className="ring-2 ring-amber-400/40 rounded-full sm:w-12 sm:h-12" />
            <div className="leading-tight">
              <span className="text-xs sm:text-base font-black tracking-wide text-white font-devanagari block">
                {t('govTitle')}
              </span>
              <p className="text-[11px] sm:text-xs font-semibold text-amber-300">
                {t('ceoOffice')}
              </p>
            </div>
          </div>
          <LanguageSwitcher />
        </div>
      </header>

      {/* Main Responsive Content Area */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* Left Column: Office Guidelines & Overview (Shown prominently on lg, neat banner on mobile) */}
          <div className="lg:col-span-5 space-y-4 sm:space-y-5">
            <div className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-6 border border-slate-200/90 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 bg-emerald-100 text-emerald-800 text-xs font-extrabold px-3 py-1 rounded-full uppercase tracking-wider">
                  <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
                  नोंदणी सुरू आहे (Online)
                </span>
                <span className="text-xs text-slate-400 font-medium">CEO Office Nanded</span>
              </div>

              <div>
                <h1 className="text-lg sm:text-2xl font-black text-gov-900 font-devanagari leading-snug">
                  {t('publicFormTitle')}
                </h1>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mt-2">
                  {t('publicFormSubtitle')}
                </p>
              </div>

              {/* Citizen Instructions */}
              <div className="border-t border-slate-100 pt-4 space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-gov-700" />
                  नागरिकांसाठी महत्त्वाची मार्गदर्शक तत्त्वे:
                </h3>
                <ul className="text-xs text-slate-600 space-y-2 leading-relaxed">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <span>नोंदणी पूर्ण होताच आपणास थेट <strong>टोकन क्रमांक</strong> व <strong>अपेक्षित वेळ</strong> मिळेल.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <span>प्रत्येक नागरिकासाठी अंदाजे <strong>२० मिनिटे</strong> राखीव असतात.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                    <span>कोणताही <strong>पासवर्ड किंवा OTP ची आवश्यकता नाही</strong>. थेट टोकन जनरेट होते.</span>
                  </li>
                </ul>
              </div>

              <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 text-xs text-slate-500 space-y-1">
                <p className="font-bold text-slate-700">कार्यालय पत्ता:</p>
                <p>जिल्हा परिषद प्रशासकीय भवन, स्टेशन रोड, नांदेड - ४३१६०१</p>
              </div>
            </div>
          </div>

          {/* Right Column: Appointment Form Card */}
          <div className="lg:col-span-7">
            <form onSubmit={handleSubmit} className="bg-white rounded-2xl sm:rounded-3xl p-5 sm:p-7 border border-slate-200 shadow-sm space-y-4 sm:space-y-5">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="text-sm sm:text-base font-bold text-slate-800">
                  अर्जदाराचा तपशील (Citizen Registration Details)
                </h2>
                <p className="text-xs text-slate-400">सर्व आवश्यक (*) माहिती काळजीपूर्वक भरा.</p>
              </div>

              {/* Row 1: Name and Mobile Number (2 columns on sm+) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* 1. Full Name */}
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1.5">
                    {t('fullNameLabel')}
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={formData.applicantName}
                      onChange={(e) => {
                        setFormData({ ...formData, applicantName: e.target.value });
                        if (errors.applicantName) setErrors({ ...errors, applicantName: null });
                      }}
                      placeholder={t('fullNamePlaceholder')}
                      className={`w-full pl-10 pr-3.5 py-2.5 sm:py-3 text-xs sm:text-sm bg-slate-50 border rounded-xl sm:rounded-2xl outline-none focus:bg-white text-slate-900 transition-all ${
                        errors.applicantName
                          ? 'border-rose-400 ring-1 ring-rose-400'
                          : 'border-slate-300 focus:ring-2 focus:ring-gov-700 focus:border-gov-700'
                      }`}
                    />
                  </div>
                  {errors.applicantName && (
                    <p className="text-[11px] text-rose-600 mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span>{errors.applicantName}</span>
                    </p>
                  )}
                </div>

                {/* 2. Mobile Number */}
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1.5">
                    {t('mobileLabel')}
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="tel"
                      maxLength={10}
                      value={formData.mobileNumber}
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, '');
                        setFormData({ ...formData, mobileNumber: val });
                        if (errors.mobileNumber) setErrors({ ...errors, mobileNumber: null });
                      }}
                      placeholder={t('mobilePlaceholder')}
                      className={`w-full pl-10 pr-3.5 py-2.5 sm:py-3 text-xs sm:text-sm bg-slate-50 border rounded-xl sm:rounded-2xl outline-none focus:bg-white text-slate-900 transition-all ${
                        errors.mobileNumber
                          ? 'border-rose-400 ring-1 ring-rose-400'
                          : 'border-slate-300 focus:ring-2 focus:ring-gov-700 focus:border-gov-700'
                      }`}
                    />
                  </div>
                  {errors.mobileNumber && (
                    <p className="text-[11px] text-rose-600 mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span>{errors.mobileNumber}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* 3. Reason / Purpose */}
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1.5">
                  {t('reasonLabel')}
                </label>
                <div className="relative">
                  <FileQuestion className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    value={formData.reason}
                    onChange={(e) => {
                      setFormData({ ...formData, reason: e.target.value });
                      if (errors.reason) setErrors({ ...errors, reason: null });
                    }}
                    className={`w-full pl-10 pr-4 py-2.5 sm:py-3 text-xs sm:text-sm bg-slate-50 border rounded-xl sm:rounded-2xl outline-none focus:bg-white text-slate-900 appearance-none transition-all cursor-pointer ${
                      errors.reason
                        ? 'border-rose-400 ring-1 ring-rose-400'
                        : 'border-slate-300 focus:ring-2 focus:ring-gov-700 focus:border-gov-700'
                    }`}
                  >
                    <option value="">{t('reasonPlaceholder')}</option>
                    {APPOINTMENT_REASONS.map((r) => (
                      <option key={r.value} value={r.value}>
                        {r[language] || r.mr}
                      </option>
                    ))}
                  </select>
                </div>
                {errors.reason && (
                  <p className="text-[11px] text-rose-600 mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>{errors.reason}</span>
                  </p>
                )}

                {formData.reason === 'other' && (
                  <input
                    type="text"
                    value={formData.customReason}
                    onChange={(e) => setFormData({ ...formData, customReason: e.target.value })}
                    placeholder="कृपया विषयाचा थोडक्यात उल्लेख करा"
                    className="mt-2 w-full px-3.5 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-gov-700 outline-none"
                  />
                )}
              </div>

              {/* 4. Detailed Issue / Problem */}
              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1.5">
                  {t('detailsLabel')}
                </label>
                <div className="relative">
                  <textarea
                    rows={3}
                    value={formData.details}
                    onChange={(e) => {
                      setFormData({ ...formData, details: e.target.value });
                      if (errors.details) setErrors({ ...errors, details: null });
                    }}
                    placeholder={t('detailsPlaceholder')}
                    className={`w-full p-3.5 text-xs sm:text-sm bg-slate-50 border rounded-xl sm:rounded-2xl outline-none focus:bg-white text-slate-900 transition-all ${
                      errors.details
                        ? 'border-rose-400 ring-1 ring-rose-400'
                        : 'border-slate-300 focus:ring-2 focus:ring-gov-700 focus:border-gov-700'
                    }`}
                  />
                </div>
                {errors.details && (
                  <p className="text-[11px] text-rose-600 mt-1 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    <span>{errors.details}</span>
                  </p>
                )}
              </div>

              {/* Row 2: Location and Taluka (2 columns on sm+) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* 5. Where are you coming from */}
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1.5">
                    {t('locationLabel')}
                  </label>
                  <div className="relative">
                    <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={formData.location}
                      onChange={(e) => {
                        setFormData({ ...formData, location: e.target.value });
                        if (errors.location) setErrors({ ...errors, location: null });
                      }}
                      placeholder={t('locationPlaceholder')}
                      className={`w-full pl-10 pr-3.5 py-2.5 sm:py-3 text-xs sm:text-sm bg-slate-50 border rounded-xl sm:rounded-2xl outline-none focus:bg-white text-slate-900 transition-all ${
                        errors.location
                          ? 'border-rose-400 ring-1 ring-rose-400'
                          : 'border-slate-300 focus:ring-2 focus:ring-gov-700 focus:border-gov-700'
                      }`}
                    />
                  </div>
                  {errors.location && (
                    <p className="text-[11px] text-rose-600 mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span>{errors.location}</span>
                    </p>
                  )}
                </div>

                {/* 6. Taluka Selection */}
                <div>
                  <label className="block text-xs font-bold text-slate-800 mb-1.5">
                    {t('talukaSelectLabel')}
                  </label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <select
                      value={formData.taluka}
                      onChange={(e) => setFormData({ ...formData, taluka: e.target.value })}
                      className="w-full pl-10 pr-4 py-2.5 sm:py-3 text-xs sm:text-sm bg-slate-50 border border-slate-300 rounded-xl sm:rounded-2xl outline-none focus:bg-white focus:ring-2 focus:ring-gov-700 focus:border-gov-700 appearance-none text-slate-900 cursor-pointer"
                    >
                      {NANDED_TALUKAS.map((item) => (
                        <option key={item.value} value={item.value}>
                          {item.en}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Action Buttons: Submit & Clear */}
              <div className="pt-2 sm:pt-4 flex flex-col sm:flex-row items-center gap-3">
                <button
                  type="submit"
                  disabled={isSubmitting || !isNetworkOnline}
                  className="w-full sm:flex-1 py-3.5 sm:py-4 px-6 rounded-xl sm:rounded-2xl bg-gov-900 hover:bg-gov-950 active:scale-[0.98] text-white text-sm sm:text-base font-bold shadow-md shadow-gov-900/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  <span>{isSubmitting ? t('submitting') : t('btnSubmitAppointment')}</span>
                  <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>

                <button
                  type="button"
                  onClick={handleClear}
                  className="w-full sm:w-auto py-3 sm:py-4 px-5 rounded-xl sm:rounded-2xl border border-slate-200 hover:bg-slate-50 active:scale-[0.98] text-slate-600 text-xs sm:text-sm font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t('btnClearForm')}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="text-center text-[10px] sm:text-xs text-slate-400 py-4 border-t border-slate-200 mt-6 bg-white">
        जिल्हा परिषद नांदेड • अधिकृत ई-कार्यालय व डिजिटल टोकन व्यवस्था
      </footer>
    </div>
  );
};
