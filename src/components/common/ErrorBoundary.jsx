import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';
import { DEFAULT_LANGUAGE, translate } from '../../lang';

export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('[ErrorBoundary caught error]', error, errorInfo);
  }

  handleReload = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      let lang = DEFAULT_LANGUAGE;
      try {
        lang = localStorage.getItem('zp_language') || DEFAULT_LANGUAGE;
      } catch {
        lang = DEFAULT_LANGUAGE;
      }

      return (
        <div
          dir={lang === 'ur' ? 'rtl' : 'ltr'}
          className="min-h-[220px] p-6 bg-white rounded-md border border-red-300 flex flex-col items-center justify-center text-center my-4"
        >
          <div className="w-11 h-11 rounded bg-red-50 border border-red-200 text-red-700 flex items-center justify-center mb-3">
            <AlertTriangle className="w-6 h-6" aria-hidden="true" />
          </div>
          <h3 className="text-base font-bold text-slate-900">
            {translate(lang, 'errorBoundaryTitle')}
          </h3>
          <p className="text-sm text-slate-700 max-w-md mt-1 leading-relaxed">
            {translate(lang, 'errorBoundaryDesc')}
          </p>
          <button
            type="button"
            onClick={this.handleReload}
            className="mt-4 min-h-[44px] px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded flex items-center gap-2 transition-colors cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>{translate(lang, 'reloadBtn')}</span>
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
