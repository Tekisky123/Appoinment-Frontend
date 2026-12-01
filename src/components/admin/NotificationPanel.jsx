import React, { useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Check, Trash2, X, UserPlus, CheckCircle2, XCircle, Power, Clock, ArrowRight, CalendarClock } from 'lucide-react';
import { useQueue } from '../../context/QueueContext';

export const NotificationPanel = ({ isOpen, onClose }) => {
  const {
    notifications,
    unreadNotificationsCount,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    clearNotifications
  } = useQueue();

  const navigate = useNavigate();
  const panelRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event) => {
      if (panelRef.current && !panelRef.current.contains(event.target)) {
        onClose();
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleNotificationClick = (notif) => {
    markNotificationAsRead(notif.id);
    if (notif.link) {
      navigate(notif.link);
      onClose();
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case 'appointment_new':
        return <UserPlus className="w-4 h-4 text-amber-700" aria-hidden="true" />;
      case 'appointment_completed':
        return <CheckCircle2 className="w-4 h-4 text-emerald-700" aria-hidden="true" />;
      case 'appointment_rejected':
        return <XCircle className="w-4 h-4 text-red-700" aria-hidden="true" />;
      case 'appointment_rescheduled':
        return <CalendarClock className="w-4 h-4 text-amber-700" aria-hidden="true" />;
      case 'office_status':
        return <Power className="w-4 h-4 text-slate-800" aria-hidden="true" />;
      default:
        return <Bell className="w-4 h-4 text-slate-800" aria-hidden="true" />;
    }
  };

  const formatTimestamp = (isoString) => {
    if (!isoString) return '';
    try {
      const date = new Date(isoString);
      const now = new Date();
      const diffMs = now - date;
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMins / 60);

      if (diffMins < 1) return 'आत्ताच (Just now)';
      if (diffMins < 60) return `${diffMins} मिनिटांपूर्वी (${diffMins}m ago)`;
      if (diffHours < 24) return `${diffHours} तासांपूर्वी (${diffHours}h ago)`;
      return date.toLocaleDateString('mr-IN', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return '';
    }
  };

  return (
    <div
      ref={panelRef}
      className="fixed inset-x-3 top-16 sm:absolute sm:inset-auto sm:right-0 sm:top-full sm:mt-2 sm:w-96 bg-white rounded-md shadow-sm border border-slate-300 z-50 text-slate-900 overflow-hidden"
      role="dialog"
      aria-label="Notifications"
    >
      {/* Header */}
      <div className="bg-slate-900 text-white p-3.5 flex items-center justify-between border-b-2 border-amber-600">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-amber-400" aria-hidden="true" />
          <div>
            <h3 className="text-sm font-bold font-devanagari">
              सूचना व घडामोडी (Notifications)
            </h3>
            <span className="text-xs text-slate-200 block">
              {unreadNotificationsCount > 0
                ? `${unreadNotificationsCount} नवीन न वाचलेल्या सूचना`
                : 'सर्व सूचना अद्ययावत आहेत'}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1">
          {unreadNotificationsCount > 0 && (
            <button
              type="button"
              onClick={markAllNotificationsAsRead}
              className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded hover:bg-slate-800 text-amber-300 transition-colors cursor-pointer"
              title="सर्व वाचले म्हणून नोंदवा (Mark all read)"
              aria-label="Mark all notifications as read"
            >
              <Check className="w-4 h-4" />
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded hover:bg-slate-800 text-slate-200 hover:text-white transition-colors cursor-pointer"
            title="बंद करा"
            aria-label="Close notifications"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Notifications List */}
      <div className="max-h-80 overflow-y-auto divide-y divide-slate-200">
        {notifications.length > 0 ? (
          notifications.map((item) => (
            <button
              type="button"
              key={item.id}
              onClick={() => handleNotificationClick(item)}
              className={`w-full text-left p-3.5 flex items-start gap-3 transition-colors cursor-pointer hover:bg-slate-50 ${
                !item.read ? 'bg-amber-50 border-l-4 border-l-amber-600' : 'bg-white'
              }`}
            >
              <div className="p-2 rounded bg-slate-100 border border-slate-200 flex-shrink-0 mt-0.5">
                {getIcon(item.type)}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                    {item.title}
                  </span>
                  {!item.read && (
                    <span className="w-2 h-2 rounded-full bg-amber-600 flex-shrink-0" aria-hidden="true" />
                  )}
                </div>

                <p className="text-xs text-slate-700 mt-0.5 line-clamp-2 leading-relaxed">
                  {item.message}
                </p>

                <div className="flex items-center justify-between mt-1.5 text-[11px] text-slate-600">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3" aria-hidden="true" />
                    {formatTimestamp(item.timestamp)}
                  </span>

                  <span className="text-slate-900 font-semibold flex items-center gap-0.5">
                    पहा <ArrowRight className="w-3 h-3" aria-hidden="true" />
                  </span>
                </div>
              </div>
            </button>
          ))
        ) : (
          <div className="py-10 px-4 text-center text-slate-700 space-y-2">
            <div className="w-11 h-11 rounded bg-slate-100 border border-slate-200 text-slate-600 flex items-center justify-center mx-auto">
              <Bell className="w-5 h-5" aria-hidden="true" />
            </div>
            <p className="text-sm font-semibold text-slate-900">
              कोणतीही नवीन सूचना नाही (No Notifications)
            </p>
            <p className="text-xs text-slate-600 max-w-xs mx-auto">
              नवीन नागरिक भेट अर्ज, टोकन व कार्यालयीन अपडेट्स येथे आपोआप दिसतील.
            </p>
          </div>
        )}
      </div>

      {/* Footer Actions */}
      {notifications.length > 0 && (
        <div className="p-2.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs">
          <button
            type="button"
            onClick={markAllNotificationsAsRead}
            className="text-slate-900 font-bold px-2.5 py-1.5 rounded hover:bg-slate-200 transition-colors cursor-pointer"
          >
            सर्व वाचले (Mark all read)
          </button>

          <button
            type="button"
            onClick={clearNotifications}
            className="text-red-700 hover:text-red-900 font-semibold px-2.5 py-1.5 rounded hover:bg-red-50 flex items-center gap-1 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>साफ करा (Clear all)</span>
          </button>
        </div>
      )}
    </div>
  );
};

export default NotificationPanel;
