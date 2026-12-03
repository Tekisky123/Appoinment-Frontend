import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, User, ShieldCheck, ArrowRight } from 'lucide-react';
import { ZpLogo } from '../../components/common/ZpLogo';
import { LanguageSwitcher } from '../../components/common/LanguageSwitcher';
import { ToastNotification } from '../../components/common/ToastNotification';
import { useQueue } from '../../context/QueueContext';
import { useLanguage } from '../../context/LanguageContext';

export const Login = () => {
  const navigate = useNavigate();
  const { login, adminUser, adminToken } = useQueue();
  const { t, isRtl } = useLanguage();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (adminUser && adminToken) {
      navigate('/admin/dashboard', { replace: true });
    }
  }, [adminUser, adminToken, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLoading) return;
    setIsLoading(true);
    try {
      const success = await login(username, password);
      if (success) {
        navigate('/admin/dashboard');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="min-h-screen bg-slate-50 flex flex-col justify-between antialiased overflow-x-hidden"
    >
      <ToastNotification />

      {/* Top Bar */}
      <header className="bg-gov-900 text-white border-b-2 border-amber-500">
        <div className="max-w-5xl mx-auto px-3 sm:px-6 py-3 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <ZpLogo size={36} className="rounded-full bg-white/10 p-0.5 flex-shrink-0" />
            <div className="leading-tight min-w-0">
              <span className="text-sm font-bold text-white block truncate">
                {t('govTitle')}
              </span>
              <span className="text-[11px] text-amber-300 font-medium block truncate">
                {t('ceoOffice')}
              </span>
            </div>
          </div>
          <LanguageSwitcher variant="dark" />
        </div>
      </header>

      {/* Center Card */}
      <main className="flex-1 flex items-center justify-center p-3 sm:p-6">
        <div className="max-w-md w-full space-y-5">
          <div className="bg-white rounded-xl border border-slate-200 shadow-gov p-5 sm:p-7 space-y-5">
            <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
              <div className="p-2.5 rounded-lg bg-gov-50 border border-gov-200 text-gov-900 flex-shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h1 className="text-base sm:text-lg font-bold text-slate-900">
                  {t('loginTitle')}
                </h1>
                <p className="text-xs text-slate-500 truncate">{t('loginSubtitle')}</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {t('usernameLabel')}
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    dir="ltr"
                    required
                    autoComplete="username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="email@example.com"
                    className="w-full min-h-[44px] pl-9 pr-3 py-2.5 text-base sm:text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-gov-600/20 focus:border-gov-700 outline-none text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {t('passwordLabel')}
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    dir="ltr"
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full min-h-[44px] pl-9 pr-11 py-2.5 text-base sm:text-sm bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-gov-600/20 focus:border-gov-700 outline-none text-slate-900"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 min-h-[36px] min-w-[36px] flex items-center justify-center cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full min-h-[48px] py-2.5 px-4 rounded-lg bg-gov-900 hover:bg-gov-800 disabled:opacity-50 text-white text-sm font-semibold shadow-sm transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>{isLoading ? '...' : t('loginBtn')}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            <div className="pt-3 border-t border-slate-100 text-center text-xs text-slate-400">
              {t('authorizedOnly')}
            </div>
          </div>

          <div className="text-center">
            <button
              type="button"
              onClick={() => navigate('/appointment/zp-ceo-nanded')}
              className="min-h-[40px] px-3 text-xs font-medium text-slate-500 hover:text-gov-900 hover:underline cursor-pointer"
            >
              {t('goToCitizenPortal')}
            </button>
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white py-3 text-center text-xs text-slate-400">
        {t('publicFooter')}
      </footer>
    </div>
  );
};
