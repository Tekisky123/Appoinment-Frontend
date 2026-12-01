import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, User, ShieldCheck, ArrowRight } from 'lucide-react';
import { PublicGovHeader } from '../../components/common/GovHeader';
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

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col justify-between pb-safe">
      <ToastNotification />
      <PublicGovHeader />

      {/* Login Box */}
      <main className="flex-1 flex flex-col items-center justify-center px-3 py-6 sm:p-6">
        <div className="max-w-md w-full space-y-5">
          <div className="text-center space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-amber-800 font-devanagari block">
              महाराष्ट्र शासन | जिल्हा परिषद नांदेड
            </span>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 font-devanagari">
              {t('ceoOffice')}
            </h1>
            <p className="text-xs sm:text-sm text-slate-700 font-medium">
              {t('queueSystemTitle')}
            </p>
          </div>

          <div className="bg-white rounded-md border border-slate-300 overflow-hidden">
            <div className="bg-slate-900 text-white px-5 py-3.5 border-b-2 border-amber-600">
              <h2 className="text-sm sm:text-base font-bold flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-amber-400" aria-hidden="true" />
                <span>{t('loginTitle')}</span>
              </h2>
              <p className="text-xs text-slate-200 mt-0.5">
                अधिकृत प्रशासकीय वापरासाठीच (Authorized Administrative Console)
              </p>
            </div>

            <form onSubmit={handleSubmit} className="p-5 sm:p-6 space-y-4">
              <div>
                <label htmlFor="login-username" className="block text-xs sm:text-sm font-bold text-slate-900 mb-1.5">
                  {t('usernameLabel')}
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-600 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                  <input
                    id="login-username"
                    type="text"
                    required
                    autoComplete="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="ceo@zpnanded.gov.in"
                    className="w-full min-h-[44px] pl-9 pr-3 py-2.5 text-sm sm:text-base bg-white border border-slate-400 rounded focus:ring-2 focus:ring-slate-900 focus:border-slate-900 outline-none text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="login-password" className="block text-xs sm:text-sm font-bold text-slate-900 mb-1.5">
                  {t('passwordLabel')}
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-600 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full min-h-[44px] pl-9 pr-11 py-2.5 text-sm sm:text-base bg-white border border-slate-400 rounded focus:ring-2 focus:ring-slate-900 focus:border-slate-900 outline-none text-slate-900"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-600 hover:text-slate-900 p-2 cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full min-h-[48px] py-3 px-4 rounded bg-slate-900 hover:bg-slate-800 text-white text-sm sm:text-base font-bold transition-colors flex items-center justify-center gap-2 mt-2 cursor-pointer disabled:opacity-50"
              >
                <span>{isLoading ? 'प्रक्रिया सुरू आहे...' : t('loginBtn')}</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </form>
          </div>

          <div className="text-center">
            <button
              type="button"
              onClick={() => navigate('/appointment/zp-ceo-nanded')}
              className="text-xs sm:text-sm font-bold text-slate-800 hover:text-slate-950 underline underline-offset-4 cursor-pointer py-2"
            >
              नागरिक भेट नोंदणी पोर्टलवर जा (Public Citizen Portal) →
            </button>
          </div>
        </div>
      </main>

      <footer className="text-center text-xs text-slate-700 py-4 px-3 border-t border-slate-300 bg-white">
        राष्ट्रीय सूचना-विज्ञान केंद्र (NIC) व जिल्हा परिषद नांदेड मार्गदर्शक तत्त्वांनुसार
      </footer>
    </div>
  );
};
