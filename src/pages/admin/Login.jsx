import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, User, ShieldCheck, ArrowRight, Sparkles } from 'lucide-react';
import { ZpLogo } from '../../components/common/ZpLogo';
import { LanguageSwitcher } from '../../components/common/LanguageSwitcher';
import { ToastNotification } from '../../components/common/ToastNotification';
import { useQueue } from '../../context/QueueContext';
import { useLanguage } from '../../context/LanguageContext';

export const Login = () => {
  const navigate = useNavigate();
  const { login, adminUser, adminToken } = useQueue();
  const { t } = useLanguage();

  const [username, setUsername] = useState('ceo@zpnanded.gov.in');
  const [password, setPassword] = useState('admin123');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  React.useEffect(() => {
    if (adminUser && adminToken) {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [adminUser, adminToken, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const success = await login(username, password);
      setIsLoading(false);
      if (success) {
        navigate('/admin/dashboard');
      }
    } catch (err) {
      setIsLoading(false);
    }
  };

  const fillDemoCreds = () => {
    setUsername('ceo@zpnanded.gov.in');
    setPassword('admin123');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-between p-4 sm:p-6 lg:p-8 antialiased">
      <ToastNotification />

      {/* Top Bar with Language Switcher */}
      <div className="max-w-lg w-full mx-auto flex items-center justify-between pt-2">
        <div className="flex items-center gap-2">
          <ZpLogo size={36} />
          <span className="text-xs sm:text-sm font-bold text-gov-900 font-devanagari">
            जिल्हा परिषद नांदेड
          </span>
        </div>
        <LanguageSwitcher />
      </div>

      {/* Login Box */}
      <div className="max-w-md w-full mx-auto my-auto space-y-6 sm:space-y-8">
        {/* Emblem & Title */}
        <div className="text-center space-y-2.5">
          <div className="flex justify-center">
            <ZpLogo size={84} className="drop-shadow-lg" />
          </div>
          <div>
            <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-amber-700 font-devanagari block">
              महाराष्ट्र शासन • जिल्हा परिषद नांदेड
            </span>
            <h1 className="text-xl sm:text-2xl font-black text-gov-900 tracking-tight mt-1 font-devanagari">
              {t('ceoOffice')}
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium">
              {t('queueSystemTitle')}
            </p>
          </div>
        </div>

        {/* Login Form Card */}
        <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200 p-5 sm:p-7 shadow-gov-lg space-y-4 sm:space-y-5">
          <div className="border-b border-slate-100 pb-3 sm:pb-4">
            <h2 className="text-sm sm:text-base font-bold text-slate-800 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-gov-700" />
              <span>{t('loginTitle')}</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              अधिकृत प्रशासकीय वापरासाठीच (Authorized Administrative Console)
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Username / Email */}
            <div>
              <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">
                {t('usernameLabel')}
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="ceo@zpnanded.gov.in"
                  className="w-full pl-10 pr-3.5 py-3 text-xs sm:text-sm bg-slate-50 border border-slate-300 rounded-xl sm:rounded-2xl focus:bg-white focus:ring-2 focus:ring-gov-700 focus:border-gov-700 outline-none text-slate-800 transition-all"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1.5">
                {t('passwordLabel')}
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-11 py-3 text-xs sm:text-sm bg-slate-50 border border-slate-300 rounded-xl sm:rounded-2xl focus:bg-white focus:ring-2 focus:ring-gov-700 focus:border-gov-700 outline-none text-slate-800 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Login Button */}
            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 px-4 rounded-xl sm:rounded-2xl bg-gov-900 hover:bg-gov-950 active:scale-[0.98] text-white text-sm sm:text-base font-bold shadow-md shadow-gov-900/25 transition-all flex items-center justify-center gap-2 mt-2 cursor-pointer"
            >
              <span>{isLoading ? 'प्रक्रिया सुरू आहे...' : t('loginBtn')}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Demo Autofill Helper */}
          <div className="pt-2 text-center">
            <button
              type="button"
              onClick={fillDemoCreds}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-gov-700 hover:text-gov-900 bg-gov-50 hover:bg-gov-100 px-3.5 py-2 rounded-xl border border-gov-200 transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              <span>डेमो लॉगिन तपशील भरा (Fill Demo Creds)</span>
            </button>
          </div>
        </div>

        {/* Public Portal Link */}
        <div className="text-center">
          <button
            type="button"
            onClick={() => navigate('/appointment/zp-ceo-nanded')}
            className="text-xs sm:text-sm font-semibold text-slate-500 hover:text-gov-900 underline underline-offset-4 cursor-pointer"
          >
            नागरिक भेट नोंदणी पोर्टलवर जा (Public Citizen Portal) →
          </button>
        </div>
      </div>

      {/* Footer */}
      <footer className="text-center text-[10px] sm:text-xs text-slate-400 py-3">
        राष्ट्रीय सूचना-विज्ञान केंद्र (NIC) व जिल्हा परिषद नांदेड मार्गदर्शक तत्त्वांनुसार
      </footer>
    </div>
  );
};
