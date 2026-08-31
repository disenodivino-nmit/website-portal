import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import PortalLayout from '../../components/layout/PortalLayout';
import {
  subscribeNotifications, markNotificationRead, markAllRead, deleteNotification
} from '../../services/notificationService';
import Button from '../../components/ui/Button';
import EmptyState from '../../components/ui/EmptyState';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

function NotificationIcon({ type }) {
  const icons = {
    new_join_request: { icon: 'person_add', color: '#5ff3e8' },
    request_accepted_by_head: { icon: 'how_to_reg', color: '#d2bbff' },
    task_assigned: { icon: 'assignment', color: '#ffb156' },
    new_event: { icon: 'event', color: '#5ff3e8' },
    event_concluded: { icon: 'event_available', color: '#859491' },
    member_created: { icon: 'person', color: '#5ff3e8' },
  };
  const config = icons[type] || { icon: 'notifications', color: '#5ff3e8' };
  return (
    <div
      className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
      style={{ background: `${config.color}15`, border: `1px solid ${config.color}30` }}
    >
      <span className="material-symbols-outlined text-[18px]" style={{ color: config.color }}>
        {config.icon}
      </span>
    </div>
  );
}

export default function Notifications() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [markingAll, setMarkingAll] = useState(false);
  const [filter, setFilter] = useState('all'); // all | unread | read

  const [errorMsg, setErrorMsg] = useState(null);

  useEffect(() => {
    const unsub = subscribeNotifications(user.uid, (n) => {
      setNotifications(n);
      setLoading(false);
      setErrorMsg(null);
    }, (error) => {
      console.error(error);
      if (error.code === 'failed-precondition' || String(error).includes('index')) {
        setErrorMsg("Missing Firestore Composite Index. Check your browser console for a direct link to create it.");
      } else {
        setErrorMsg("Failed to load notifications.");
      }
      setLoading(false);
    });
    return () => unsub();
  }, [user.uid]);

  const filtered = notifications.filter(n => {
    if (filter === 'unread') return !n.read;
    if (filter === 'read') return n.read;
    return true;
  });

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleClick = async (notification) => {
    if (!notification.read) {
      await markNotificationRead(notification.id);
    }
    if (notification.link) {
      navigate(notification.link);
    }
  };

  const handleMarkAll = async () => {
    setMarkingAll(true);
    try { await markAllRead(user.uid); }
    catch (err) { console.error(err); }
    finally { setMarkingAll(false); }
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    await deleteNotification(id);
  };

  const formatTime = (timestamp) => {
    if (!timestamp?.toDate) return '';
    const date = timestamp.toDate();
    const now = new Date();
    const diff = now - date;
    const mins = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <PortalLayout>
      <div className="space-y-6" style={{ animation: 'fadeIn 0.3s ease-out' }}>
        {/* Header */}
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <h1 className="page-title flex items-center gap-3">
              Notifications
              {unreadCount > 0 && (
                <span className="badge badge-primary">{unreadCount} unread</span>
              )}
            </h1>
            <p className="page-subtitle">Your club activity feed</p>
          </div>
          {unreadCount > 0 && (
            <Button variant="secondary" size="sm" loading={markingAll} onClick={handleMarkAll} icon="done_all">
              Mark all read
            </Button>
          )}
        </div>

        {/* Filter tabs */}
        <div className="flex gap-2" role="tablist" aria-label="Notification filter">
          {[
            { key: 'all', label: 'All', count: notifications.length },
            { key: 'unread', label: 'Unread', count: unreadCount },
            { key: 'read', label: 'Read', count: notifications.length - unreadCount },
          ].map(f => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              role="tab"
              aria-selected={filter === f.key}
              className={`badge cursor-pointer transition-all ${
                filter === f.key ? 'badge-primary' : 'badge-neutral hover:badge-primary'
              }`}
            >
              {f.label} ({f.count})
            </button>
          ))}
        </div>

        {/* Notification List */}
        {loading ? (
          <LoadingSpinner centered text="Loading notifications..." />
        ) : errorMsg ? (
          <EmptyState
            icon="error_outline"
            title="Error Loading Notifications"
            description={errorMsg}
          />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon="notifications_none"
            title={filter === 'unread' ? 'All caught up!' : 'No notifications'}
            description={filter === 'unread' ? "You've read all your notifications." : "Notifications will appear here."}
          />
        ) : (
          <div className="space-y-2">
            {filtered.map(n => (
              <div
                key={n.id}
                className={`notification-item cursor-pointer ${!n.read ? 'unread' : ''}`}
                onClick={() => handleClick(n)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && handleClick(n)}
                aria-label={`${n.title} — ${n.read ? 'Read' : 'Unread'}`}
              >
                <NotificationIcon type={n.type} />

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-3">
                    <p className={`text-sm font-medium ${!n.read ? 'text-on-surface' : 'text-on-surface-variant'}`}>
                      {n.title}
                    </p>
                    <span className="text-xs text-outline flex-shrink-0">{formatTime(n.createdAt)}</span>
                  </div>
                  <p className="text-on-surface-variant text-xs mt-0.5 line-clamp-2">{n.message}</p>
                  {n.link && (
                    <p className="text-primary text-xs mt-1 flex items-center gap-1">
                      <span className="material-symbols-outlined text-[12px]">open_in_new</span>
                      View Details
                    </p>
                  )}
                </div>

                {/* Unread dot + Delete */}
                <div className="flex flex-col items-center gap-2">
                  {!n.read && <div className="w-2 h-2 rounded-full bg-primary" aria-hidden="true" />}
                  <button
                    onClick={(e) => handleDelete(e, n.id)}
                    className="opacity-0 group-hover:opacity-100 text-outline hover:text-error transition-all"
                    aria-label="Delete notification"
                  >
                    <span className="material-symbols-outlined text-[16px]">delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </PortalLayout>
  );
}
