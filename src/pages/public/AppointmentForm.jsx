import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { User, Phone, MapPin, FileText, AlertCircle, ArrowRight, RotateCcw, Building2, CheckCircle2, ShieldCheck, Clock } from 'lucide-react';
import { PublicGovHeader } from '../../components/common/GovHeader';
import { NetworkBanner } from '../../components/common/NetworkBanner';
import { ToastNotification } from '../../components/common/ToastNotification';
import { useQueue } from '../../context/QueueContext';
import { useLanguage } from '../../context/LanguageContext';
import { NANDED_TALUKAS } from '../../data/mockAppointments';
import { unlockAudioContext } from '../../utils/alertSound';

export const AppointmentForm = () => {
  const { officeCode } = useParams();
  const navigate = useNavigate();
  const { isOnline, submitAppointment, isNetworkOnline, showToast, slotDuration } = useQueue();
  const { t, language } = useLanguage();

  useEffect(() => {
    if (!isOnline) {
      navigate(`/appointment/${officeCode || 'zp-ceo-nanded'}/unavailable`, { replace: true });
    }
  }, [isOnline, officeCode, navigate]);

  const savedToken = React.useMemo(() => {
    try {
      const raw = localStorage.getItem('zp_active_appointment');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, []);

  const initialForm = {
    applicantName: '',
    mobileNumber: '',
    schoolName: '',
    designation: '',
    reason: '',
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

    if (!formData.reason.trim()) {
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
    unlockAudioContext();

    if (!isOnline) {
      navigate(`/appointment/${officeCode || 'zp-ceo-nanded'}/unavailable`, { replace: true });
      return;
    }

    if (!validate()) {
      return;
    }

    setIsSubmitting(true);

    try {
      const finalReason = formData.reason.trim();
      const combinedLocation = `${formData.location.trim()} (ता. ${formData.taluka})`;

      const newAppointment = await submitAppointment({
        applicantName: formData.applicantName,
        mobileNumber: formData.mobileNumber,
        schoolName: formData.schoolName,
        designation: formData.designation,
        reason: finalReason,
        category: 'general',
        details: formData.details,
        location: combinedLocation,
        taluka: formData.taluka,
      });

      const appId = newAppointment.id || newAppointment.appointmentId;
      try {
        localStorage.setItem(
          'zp_active_appointment',
          JSON.stringify({
            appointmentId: appId,
            trackingToken: newAppointment.trackingToken || '',
            officeCode: officeCode || 'zp-ceo-nanded',
            savedAt: Date.now()
          })
        );
      } catch {
        // Ignore storage restrictions
      }

      setIsSubmitting(false);

      navigate(`/appointment/${officeCode || 'zp-ceo-nanded'}/success?id=${appId}`, {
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

  const inputBaseClass =
    'w-full min-h-[46px] text-base bg-white border rounded outline-none text-slate-900 placeholder:text-slate-500 font-devanagari transition-colors leading-normal';

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col justify-between pb-safe">
      <NetworkBanner />
      <ToastNotification />
      <PublicGovHeader />

      {/* Mobile Compact Official Status Strip (visible only below lg so mobile users reach the form immediately) */}
      <div className="lg:hidden bg-white border-b border-slate-300 px-3 py-2.5">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 bg-emerald-50 border border-emerald-300 text-emerald-900 font-bold px-2.5 py-1 rounded">
            <span className="w-2 h-2 rounded-full bg-emerald-700" aria-hidden="true" />
            नोंदणी सुरू आहे (ONLINE)
          </span>
          <span className="text-slate-700 font-semibold">
            {slotDuration || 20} Min / Citizen | No OTP
          </span>
        </div>
      </div>

      {/* Main Responsive Content Area */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-3 py-4 sm:p-6 space-y-4">
        {savedToken && savedToken.appointmentId && (
          <div className="bg-amber-50 border border-amber-400 rounded-md p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5">
              <Clock className="w-5 h-5 text-amber-800 flex-shrink-0" aria-hidden="true" />
              <div className="text-xs sm:text-sm text-slate-900">
                <span className="font-bold">आपले सक्रिय टोकन: </span>
                <span className="font-mono font-bold">{savedToken.appointmentId}</span>
                <span className="text-slate-700 block sm:inline sm:ml-2">
                  (थेट टायमर आणि रांग स्थिती पाहण्यासाठी येथे क्लिक करा)
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate(`/appointment/${savedToken.officeCode || officeCode || 'zp-ceo-nanded'}/success?id=${savedToken.appointmentId}`)}
              className="min-h-[40px] px-3.5 py-2 rounded bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-bold cursor-pointer whitespace-nowrap"
            >
              माझे टोकन पहा (View Token) →
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Guidelines Sidebar (Bottom on mobile for fast registration, Left column on desktop) */}
          <aside className="order-2 lg:order-1 lg:col-span-5 space-y-4">
            <div className="bg-white rounded-md p-4 sm:p-5 border border-slate-300 space-y-4">
              <div className="hidden lg:flex items-center justify-between pb-3 border-b border-slate-200">
                <span className="inline-flex items-center gap-1.5 bg-emerald-50 border border-emerald-300 text-emerald-900 text-xs font-bold px-2.5 py-1 rounded uppercase tracking-wide">
                  <span className="w-2 h-2 rounded-full bg-emerald-700" aria-hidden="true" />
                  नोंदणी सुरू आहे (ONLINE)
                </span>
                <span className="text-xs text-slate-700 font-semibold">CEO Office Nanded</span>
              </div>

              <div>
                <h1 className="text-base sm:text-xl font-bold text-slate-900 font-devanagari leading-snug border-l-4 border-amber-600 pl-3">
                  {t('publicFormTitle')}
                </h1>
                <p className="text-xs sm:text-sm text-slate-700 leading-relaxed mt-2">
                  {t('publicFormSubtitle')}
                </p>
              </div>

              {/* Citizen Instructions */}
              <div className="border-t border-slate-200 pt-3.5 space-y-2.5">
                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-slate-800" aria-hidden="true" />
                  <span>नागरिकांसाठी महत्त्वाची मार्गदर्शक तत्त्वे</span>
                </h2>
                <ul className="text-xs sm:text-sm text-slate-800 space-y-2 leading-relaxed">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 flex-shrink-0 mt-0.5" aria-hidden="true" />
                    <span>नोंदणी पूर्ण होताच आपणास थेट <strong>टोकन क्रमांक</strong> व <strong>अपेक्षित वेळ</strong> मिळेल.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 flex-shrink-0 mt-0.5" aria-hidden="true" />
                    <span>प्रत्येक नागरिकासाठी अंदाजे <strong>{slotDuration || 20} मिनिटे</strong> राखीव असतात.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-700 flex-shrink-0 mt-0.5" aria-hidden="true" />
                    <span>कोणताही <strong>पासवर्ड किंवा OTP ची आवश्यकता नाही</strong>. थेट टोकन जनरेट होते.</span>
                  </li>
                </ul>
              </div>

              <div className="bg-slate-50 p-3.5 rounded border border-slate-300 text-xs sm:text-sm text-slate-800 space-y-1">
                <p className="font-bold text-slate-900">कार्यालय पत्ता (Office Address):</p>
                <p>जिल्हा परिषद प्रशासकीय भवन, स्टेशन रोड, नांदेड - ४३१६०१</p>
              </div>
            </div>
          </aside>

          {/* Appointment Form Card (First on mobile!) */}
          <div className="order-1 lg:order-2 lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="bg-white rounded-md border border-slate-300 overflow-hidden"
            >
              {/* Form Header Strip */}
              <div className="bg-slate-900 text-white px-4 sm:px-6 py-3.5 border-b-2 border-amber-600">
                <h2 className="text-sm sm:text-base font-bold font-devanagari">
                  अर्जदाराचा तपशील (Citizen Registration Form)
                </h2>
                <p className="text-xs text-slate-200 mt-0.5">
                  सर्व आवश्यक (*) माहिती काळजीपूर्वक भरा.
                </p>
              </div>

              <div className="p-4 sm:p-6 space-y-4">
                {/* Marathi / English Notice */}
                <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 border border-slate-300 rounded px-3 py-2 text-xs text-slate-800">
                  <span>
                    <strong>मराठी / English:</strong> आपण मराठी (देवनागरी) किंवा इंग्रजी दोन्ही भाषांमध्ये माहिती लिहू शकता.
                  </span>
                  <span className="text-[11px] font-semibold text-slate-900 bg-white border border-slate-300 px-2 py-0.5 rounded">
                    देवनागरी समर्थित
                  </span>
                </div>

                {/* Row 1: Name & Mobile */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Full Name */}
                  <div>
                    <label htmlFor="field-applicantName" className="block text-xs sm:text-sm font-bold text-slate-900 mb-1.5">
                      {t('fullNameLabel')}
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-600 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                      <input
                        id="field-applicantName"
                        type="text"
                        autoComplete="name"
                        value={formData.applicantName}
                        onChange={(e) => {
                          setFormData({ ...formData, applicantName: e.target.value });
                          if (errors.applicantName) setErrors({ ...errors, applicantName: null });
                        }}
                        placeholder={t('fullNamePlaceholder')}
                        className={`${inputBaseClass} pl-9 pr-3 py-2.5 ${
                          errors.applicantName
                            ? 'border-red-600 ring-1 ring-red-600'
                            : 'border-slate-400 focus:ring-2 focus:ring-slate-900 focus:border-slate-900'
                        }`}
                      />
                    </div>
                    {errors.applicantName && (
                      <p role="alert" className="text-xs text-red-700 font-medium mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
                        <span>{errors.applicantName}</span>
                      </p>
                    )}
                  </div>

                  {/* Mobile Number */}
                  <div>
                    <label htmlFor="field-mobileNumber" className="block text-xs sm:text-sm font-bold text-slate-900 mb-1.5">
                      {t('mobileLabel')}
                    </label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-slate-600 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                      <input
                        id="field-mobileNumber"
                        type="tel"
                        inputMode="numeric"
                        autoComplete="tel"
                        maxLength={10}
                        value={formData.mobileNumber}
                        onChange={(e) => {
                          const val = e.target.value.replace(/\D/g, '');
                          setFormData({ ...formData, mobileNumber: val });
                          if (errors.mobileNumber) setErrors({ ...errors, mobileNumber: null });
                        }}
                        placeholder={t('mobilePlaceholder')}
                        className={`${inputBaseClass} pl-9 pr-3 py-2.5 font-mono ${
                          errors.mobileNumber
                            ? 'border-red-600 ring-1 ring-red-600'
                            : 'border-slate-400 focus:ring-2 focus:ring-slate-900 focus:border-slate-900'
                        }`}
                      />
                    </div>
                    {errors.mobileNumber && (
                      <p role="alert" className="text-xs text-red-700 font-medium mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
                        <span>{errors.mobileNumber}</span>
                      </p>
                    )}
                  </div>
                </div>

                {/* Row 2: School Name & Designation (Optional) */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label htmlFor="field-schoolName" className="text-xs sm:text-sm font-bold text-slate-900">
                        {language === 'mr' ? 'शाळेचे नाव' : 'School Name'}
                      </label>
                      <span className="text-[11px] font-medium text-slate-700 bg-slate-100 border border-slate-300 px-1.5 py-0.5 rounded">
                        {language === 'mr' ? 'ऐच्छिक' : 'Optional'}
                      </span>
                    </div>
                    <div className="relative">
                      <Building2 className="w-4 h-4 text-slate-600 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                      <input
                        id="field-schoolName"
                        type="text"
                        value={formData.schoolName}
                        onChange={(e) => setFormData({ ...formData, schoolName: e.target.value })}
                        placeholder={language === 'mr' ? 'उदा. जि.प. प्रा. शाळा किंवा संस्था' : 'e.g. Z.P. Primary School'}
                        className={`${inputBaseClass} pl-9 pr-3 py-2.5 border-slate-400 focus:ring-2 focus:ring-slate-900 focus:border-slate-900`}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label htmlFor="field-designation" className="text-xs sm:text-sm font-bold text-slate-900">
                        {language === 'mr' ? 'पद / हुद्दा' : 'Post / Designation'}
                      </label>
                      <span className="text-[11px] font-medium text-slate-700 bg-slate-100 border border-slate-300 px-1.5 py-0.5 rounded">
                        {language === 'mr' ? 'ऐच्छिक' : 'Optional'}
                      </span>
                    </div>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-600 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                      <input
                        id="field-designation"
                        type="text"
                        value={formData.designation}
                        onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
                        placeholder={language === 'mr' ? 'उदा. मुख्याध्यापक / शिक्षक / नागरिक' : 'e.g. Headmaster / Teacher / Citizen'}
                        className={`${inputBaseClass} pl-9 pr-3 py-2.5 border-slate-400 focus:ring-2 focus:ring-slate-900 focus:border-slate-900`}
                      />
                    </div>
                  </div>
                </div>

                {/* Row 3: Reason / Purpose (Simple Text Input) */}
                <div>
                  <label htmlFor="field-reason" className="block text-sm font-bold text-slate-900 mb-1.5">
                    {t('reasonLabel')}
                  </label>
                  <div className="relative">
                    <FileText className="w-4 h-4 text-slate-600 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                    <input
                      id="field-reason"
                      type="text"
                      value={formData.reason}
                      onChange={(e) => {
                        setFormData({ ...formData, reason: e.target.value });
                        if (errors.reason) setErrors({ ...errors, reason: null });
                      }}
                      placeholder={t('reasonPlaceholder')}
                      className={`${inputBaseClass} pl-9 pr-3 py-2.5 ${
                        errors.reason
                          ? 'border-red-600 ring-1 ring-red-600'
                          : 'border-slate-400 focus:ring-2 focus:ring-slate-900 focus:border-slate-900'
                      }`}
                    />
                  </div>
                  {errors.reason && (
                    <p role="alert" className="text-xs text-red-700 font-medium mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
                      <span>{errors.reason}</span>
                    </p>
                  )}
                </div>

                {/* Row 4: Detailed Issue */}
                <div>
                  <label htmlFor="field-details" className="block text-xs sm:text-sm font-bold text-slate-900 mb-1.5">
                    {t('detailsLabel')}
                  </label>
                  <textarea
                    id="field-details"
                    rows={3}
                    value={formData.details}
                    onChange={(e) => {
                      setFormData({ ...formData, details: e.target.value });
                      if (errors.details) setErrors({ ...errors, details: null });
                    }}
                    placeholder={t('detailsPlaceholder')}
                    className={`w-full p-3 text-sm sm:text-base bg-white border rounded outline-none text-slate-900 placeholder:text-slate-500 font-devanagari transition-colors ${
                      errors.details
                        ? 'border-red-600 ring-1 ring-red-600'
                        : 'border-slate-400 focus:ring-2 focus:ring-slate-900 focus:border-slate-900'
                    }`}
                  />
                  {errors.details && (
                    <p role="alert" className="text-xs text-red-700 font-medium mt-1 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
                      <span>{errors.details}</span>
                    </p>
                  )}
                </div>

                {/* Row 5: Location and Taluka */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="field-location" className="block text-xs sm:text-sm font-bold text-slate-900 mb-1.5">
                      {t('locationLabel')}
                    </label>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-slate-600 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                      <input
                        id="field-location"
                        type="text"
                        value={formData.location}
                        onChange={(e) => {
                          setFormData({ ...formData, location: e.target.value });
                          if (errors.location) setErrors({ ...errors, location: null });
                        }}
                        placeholder={t('locationPlaceholder')}
                        className={`${inputBaseClass} pl-9 pr-3 py-2.5 ${
                          errors.location
                            ? 'border-red-600 ring-1 ring-red-600'
                            : 'border-slate-400 focus:ring-2 focus:ring-slate-900 focus:border-slate-900'
                        }`}
                      />
                    </div>
                    {errors.location && (
                      <p role="alert" className="text-xs text-red-700 font-medium mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
                        <span>{errors.location}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="field-taluka" className="block text-xs sm:text-sm font-bold text-slate-900 mb-1.5">
                      {t('talukaSelectLabel')}
                    </label>
                    <div className="relative">
                      <Building2 className="w-4 h-4 text-slate-600 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                      <select
                        id="field-taluka"
                        value={formData.taluka}
                        onChange={(e) => setFormData({ ...formData, taluka: e.target.value })}
                        className={`${inputBaseClass} pl-9 pr-4 py-2.5 border-slate-400 focus:ring-2 focus:ring-slate-900 focus:border-slate-900 cursor-pointer`}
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

                {/* Action Buttons */}
                <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  <button
                    type="submit"
                    disabled={isSubmitting || !isNetworkOnline}
                    className="sm:flex-1 min-h-[48px] py-3 px-5 rounded bg-slate-900 hover:bg-slate-800 text-white text-sm sm:text-base font-bold transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                  >
                    <span>{isSubmitting ? t('submitting') : t('btnSubmitAppointment')}</span>
                    <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={handleClear}
                    className="min-h-[48px] py-3 px-4 rounded border border-slate-400 bg-white hover:bg-slate-100 text-slate-800 text-sm font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" aria-hidden="true" />
                    <span>{t('btnClearForm')}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </main>

      {/* Official Footer */}
      <footer className="text-center text-xs text-slate-700 py-4 px-3 border-t border-slate-300 mt-4 bg-white">
        जिल्हा परिषद नांदेड | अधिकृत ई-कार्यालय व डिजिटल टोकन व्यवस्था
      </footer>
    </div>
  );
};
