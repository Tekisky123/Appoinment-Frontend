import React, { useState } from 'react';
import { Clock, Building2, ShieldCheck, Phone, MapPin, Calendar, CheckCircle2 } from 'lucide-react';
import { OfficeStatusToggle } from '../../components/admin/OfficeStatusToggle';
import { useQueue } from '../../context/QueueContext';
import { useLanguage } from '../../context/LanguageContext';

export const Settings = () => {
  const { officeCode, slotDuration, updateSlotDuration } = useQueue();
  const { t } = useLanguage();

  const [selectedDuration, setSelectedDuration] = useState(slotDuration);

  const handleSaveDuration = (mins) => {
    setSelectedDuration(mins);
    updateSlotDuration(mins);
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Top Banner */}
      <div className="bg-white p-4 rounded-md border border-slate-300">
        <h2 className="text-base sm:text-xl font-bold text-slate-900 font-devanagari border-l-4 border-amber-600 pl-2.5">
          {t('settingsTitle')}
        </h2>
        <p className="text-xs sm:text-sm text-slate-700 mt-1">
          सीईओ कार्यालय वेळ, स्लॉट व प्रशासकीय नियंत्रण
        </p>
      </div>

      {/* Responsive Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
        {/* Left Column */}
        <div className="space-y-4 sm:space-y-5">
          <section className="bg-white p-4 rounded-md border border-slate-300">
            <OfficeStatusToggle />
          </section>

          <section className="bg-white p-4 sm:p-5 rounded-md border border-slate-300 space-y-3">
            <div className="flex items-center gap-2 pb-2.5 border-b border-slate-200">
              <Clock className="w-5 h-5 text-slate-800" aria-hidden="true" />
              <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-900">
                {t('slotDurationLabel')}
              </h3>
            </div>

            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              प्रत्येक नागरिकाच्या भेटीसाठी सरासरी वेळ निवडा. यानुसार रांगेतील अपेक्षित भेटीची वेळ आपोआप रीकॅल्क्युलेट होते.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
              {[10, 15, 20, 30].map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => handleSaveDuration(mins)}
                  className={`min-h-[44px] py-2.5 px-3 text-center rounded border text-xs sm:text-sm font-bold transition-colors cursor-pointer ${
                    selectedDuration === mins
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white hover:bg-slate-100 text-slate-900 border-slate-400'
                  }`}
                >
                  {mins} {t('minutes')}
                </button>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column */}
        <div className="space-y-4 sm:space-y-5">
          <section className="bg-white p-4 sm:p-5 rounded-md border border-slate-300 space-y-3.5">
            <div className="flex items-center gap-2 pb-2.5 border-b border-slate-200">
              <Building2 className="w-5 h-5 text-slate-800" aria-hidden="true" />
              <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-900">
                कार्यालयीन अधिकृत माहिती (Office Details)
              </h3>
            </div>

            <div className="space-y-2.5 text-xs sm:text-sm">
              <div className="p-3 bg-slate-50 rounded border border-slate-200 flex items-start gap-3">
                <Building2 className="w-4 h-4 text-slate-700 mt-0.5 flex-shrink-0" aria-hidden="true" />
                <div>
                  <span className="font-bold text-slate-900 block">जिल्हा परिषद नांदेड - मुख्य कार्यकारी अधिकारी कार्यालय</span>
                  <span className="text-slate-700 text-xs">Zilla Parishad Nanded | CEO Office ({officeCode})</span>
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded border border-slate-200 flex items-start gap-3">
                <Calendar className="w-4 h-4 text-slate-700 mt-0.5 flex-shrink-0" aria-hidden="true" />
                <div>
                  <span className="font-bold text-slate-900 block">अधिकृत नागरिक भेट वेळ (Visiting Timings)</span>
                  <span className="text-slate-700 font-medium">दुपारी ०२:०० ते सायंकाळी ०५:३० (सोमवार ते शुक्रवार)</span>
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded border border-slate-200 flex items-start gap-3">
                <Phone className="w-4 h-4 text-slate-700 mt-0.5 flex-shrink-0" aria-hidden="true" />
                <div>
                  <span className="font-bold text-slate-900 block">नागरिक हेल्पलाईन (Citizen Helpline)</span>
                  <span className="text-slate-700 font-medium font-mono">०२४६२-२३४५६७ / ०२४६२-२३४५६८</span>
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded border border-slate-200 flex items-start gap-3">
                <MapPin className="w-4 h-4 text-slate-700 mt-0.5 flex-shrink-0" aria-hidden="true" />
                <div>
                  <span className="font-bold text-slate-900 block">पत्ता (Official Address)</span>
                  <span className="text-slate-700 font-medium">जिल्हा परिषद प्रशासकीय भवन, स्टेशन रोड, नांदेड, महाराष्ट्र - ४३१६०१</span>
                </div>
              </div>
            </div>
          </section>

          <section className="bg-white p-4 sm:p-5 rounded-md border border-slate-300 space-y-3">
            <div className="flex items-center gap-2 pb-2.5 border-b border-slate-200">
              <ShieldCheck className="w-5 h-5 text-emerald-700" aria-hidden="true" />
              <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-slate-900">
                प्रणाली सुरक्षा व स्थिती (System Status)
              </h3>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs sm:text-sm">
              <div className="p-3 bg-emerald-50 rounded border border-emerald-300">
                <span className="text-emerald-900 font-bold block">MongoDB Database</span>
                <span className="text-emerald-950 font-semibold flex items-center gap-1 mt-1">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                  Live Connected
                </span>
              </div>

              <div className="p-3 bg-slate-50 rounded border border-slate-300">
                <span className="text-slate-900 font-bold block">Socket.IO Gateway</span>
                <span className="text-slate-800 font-semibold flex items-center gap-1 mt-1">
                  <CheckCircle2 className="w-4 h-4 text-emerald-700" aria-hidden="true" />
                  Real-time Active
                </span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Settings;
