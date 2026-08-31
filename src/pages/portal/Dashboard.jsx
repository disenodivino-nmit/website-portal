import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import PortalLayout from '../../components/layout/PortalLayout';
import { ROLES, DOMAIN_LABELS } from '../../config/constants';
import { subscribeTasks } from '../../services/taskService';
import { subscribeEvents } from '../../services/eventService';
import { subscribeNotifications } from '../../services/notificationService';
import { subscribeMembers } from '../../services/memberService';
import { subscribeRequests } from '../../services/requestService';
import { DomainBadge, StatusBadge } from '../../components/ui/Badge';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { TASK_STATUS, REQUEST_STATUS } from '../../config/constants';

function StatCard({ icon, label, value, color = 'primary', onClick }) {
  const colorMap = {
    primary: { bg: 'rgba(95,243,232,0.08)', border: 'rgba(95,243,232,0.2)', icon: '#5ff3e8' },
    secondary: { bg: 'rgba(210,187,255,0.08)', border: 'rgba(210,187,255,0.2)', icon: '#d2bbff' },
    warning: { bg: 'rgba(255,177,86,0.08)', border: 'rgba(255,177,86,0.2)', icon: '#ffb156' },
    error: { bg: 'rgba(255,180,171,0.08)', border: 'rgba(255,180,171,0.2)', icon: '#ffb4ab' },
  };
  const c = colorMap[color] || colorMap.primary;

  return (
    <div
      className={`glass-card p-6 flex items-center gap-4 ${onClick ? 'cursor-pointer hover:border-opacity-40' : ''}`}
      style={{ transition: 'all 0.2s' }}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
    >
      <div
        className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0"
        style={{ background: c.bg, border: `1px solid ${c.border}` }}
      >
        <span className="material-symbols-outlined text-[24px]" style={{ color: c.icon }}>{icon}</span>
      </div>
      <div>
        <p className="text-on-surface-variant text-xs uppercase tracking-widest">{label}</p>
        <p className="font-extrabold text-2xl text-on-surface" style={{ fontFamily: 'Bricolage Grotesque' }}>
          {value ?? <span className="skeleton w-12 h-6 inline-block" />}
        </p>
      </div>
    </div>
  );
}

// ---- President Dashboard ----
function PresidentDashboard() {
  const { user } = useAuth();
  const [members, setMembers] = useState([]);
  const [requests, setRequests] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [events, setEvents] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [initLoading, setInitLoading] = useState(false);

  useEffect(() => {
    const unsubs = [];
    unsubs.push(subscribeMembers((m) => setMembers(m)));
    unsubs.push(subscribeRequests(ROLES.PRESIDENT, null, (r) => { setRequests(r); setLoading(false); }));
    unsubs.push(subscribeTasks(user.uid, (t) => setTasks(t.filter(t => t.status !== TASK_STATUS.DELETED))));
    unsubs.push(subscribeEvents(ROLES.PRESIDENT, (e) => setEvents(e)));
    unsubs.push(subscribeNotifications(user.uid, (n) => setNotifications(n)));
    return () => unsubs.forEach(u => u());
  }, [user.uid]);

  const activeMembers = members.filter(m => m.status === 'active').length;
  const pendingRequests = requests.filter(r => r.status === REQUEST_STATUS.PENDING || r.status === REQUEST_STATUS.ACCEPTED_BY_HEAD).length;
  const pendingTasks = tasks.filter(t => t.status === TASK_STATUS.PENDING).length;
  const upcomingEvents = events.filter(e => e.status === 'upcoming').length;
  const unreadNotifications = notifications.filter(n => !n.read).length;

  const recentRequests = requests
    .filter(r => r.status === REQUEST_STATUS.PENDING || r.status === REQUEST_STATUS.ACCEPTED_BY_HEAD)
    .slice(0, 3);

  const handleInitializeTeam = async () => {
    setInitLoading(true);
    try {
      const { doc, setDoc, serverTimestamp } = await import('firebase/firestore');
      const { db } = await import('../../config/firebase');
      
      const coreTeamToProvision = [
        { name: 'Rohith Vishwanath', position: 'Secretary', role: 'member', domain: null, username: 'rohith_v', email: 'secretary@disenoclub.temp' },
        { name: 'Sriram P S', position: 'Treasurer', role: 'member', domain: null, username: 'sriram_ps', email: 'treasurer@disenoclub.temp' },
        { name: 'Yogesh Kumar Singh', position: 'UI/UX Head', role: 'domain_head', domain: 'uiux', username: 'uiux_head', email: 'uiux.head@disenoclub.temp' },
        { name: 'Devanshu', position: 'UI/UX Co-Head', role: 'member', domain: 'uiux', username: 'devanshu', email: 'uiux.cohead@disenoclub.temp' },
        { name: 'Wilfred D\'souza', position: 'Tech Head', role: 'domain_head', domain: 'tech', username: 'tech_head', email: 'tech.head@disenoclub.temp' },
        { name: 'Abhishek J C', position: 'Tech Co-Head', role: 'member', domain: 'tech', username: 'abhishek_jc', email: 'tech.cohead@disenoclub.temp' },
        { name: 'Vibhas Reddy', position: 'Graphics Head', role: 'domain_head', domain: 'graphics', username: 'graphics_head', email: 'graphics.head@disenoclub.temp' },
        { name: 'Udit Jayan', position: 'Graphics Co-Head', role: 'member', domain: 'graphics', username: 'udit_j', email: 'graphics.cohead@disenoclub.temp' },
        { name: 'Aasiya Shariff', position: 'Social Media Head', role: 'domain_head', domain: 'social_media', username: 'social_media_head', email: 'socialmedia.head@disenoclub.temp' },
        { name: 'Diya Sharma', position: 'Social Media Co-Head', role: 'member', domain: 'social_media', username: 'diya_s', email: 'socialmedia.cohead@disenoclub.temp' },
        { name: 'Sahil Yadav', position: 'PR-Marketing & Sponsorship Head', role: 'domain_head', domain: 'pr_marketing', username: 'pr_marketing_head', email: 'prmarketing.head@disenoclub.temp' },
        { name: 'Anirudha Acharya P', position: 'PR-Marketing & Sponsorship Co-Head', role: 'member', domain: 'pr_marketing', username: 'anirudha_a', email: 'prmarketing.cohead@disenoclub.temp' },
        { name: 'Somesh K', position: 'Operations Head', role: 'domain_head', domain: 'operations', username: 'operations_head', email: 'operations.head@disenoclub.temp' },
        { name: 'Prarthana T Raj', position: 'Operations Co-Head', role: 'member', domain: 'operations', username: 'prarthana_tr', email: 'operations.cohead@disenoclub.temp' }
      ];

      for (const m of coreTeamToProvision) {
        const uid = 'core_' + m.username;
        await setDoc(doc(db, 'members', uid), {
          uid: uid,
          email: m.email,
          displayName: m.name,
          role: m.role,
          domain: m.domain,
          status: 'active',
          position: m.position,
          username: m.username,
          firstLogin: true,
          bio: '',
          github: '',
          linkedin: '',
          website: '',
          instagram: '',
          status_message: '',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        
        await setDoc(doc(db, 'usernames', m.username), {
          username: m.username,
          email: m.email,
          uid: uid,
          createdAt: serverTimestamp(),
        });
      }
      alert('Club Team initialized successfully! All 14 core members have been added to the directory.');
    } catch (e) {
      alert('Failed to initialize team: ' + e.message);
    } finally {
      setInitLoading(false);
    }
  };

  return (
    <div className="space-y-8" style={{ animation: 'fadeIn 0.3s ease-out' }}>
      {/* Header */}
      <div>
        <h1 className="page-title">President Dashboard</h1>
        <p className="page-subtitle">Club overview and management center</p>
      </div>

      {/* Initialize Team Banner */}
      {members.length <= 1 && (
        <div 
          className="p-6 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
          style={{ background: 'rgba(210,187,255,0.08)', border: '1px solid rgba(210,187,255,0.2)' }}
        >
          <div>
            <h3 className="text-on-surface text-sm font-semibold mb-1" style={{ color: '#d2bbff' }}>
              ✨ Initialize Club Core Team
            </h3>
            <p className="text-on-surface-variant text-xs max-w-xl">
              There is currently only 1 member (you) in the database. Click the button to automatically provision Firestore profiles for the other 14 core members (Domain Heads, Treasurer, Secretary, etc.) so they show up in the Members Directory.
            </p>
          </div>
          <button 
            onClick={handleInitializeTeam}
            disabled={initLoading}
            className="badge badge-secondary py-2 px-4 cursor-pointer text-sm font-medium shrink-0 disabled:opacity-50"
          >
            {initLoading ? 'Initializing...' : 'Initialize Team'}
          </button>
        </div>
      )}

      {/* Stats */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon="group" label="Active Members" value={activeMembers} color="primary" />
        <StatCard
          icon="folder_open"
          label="Pending Review"
          value={pendingRequests}
          color={pendingRequests > 0 ? 'warning' : 'primary'}
        />
        <StatCard icon="check_circle" label="Open Tasks" value={pendingTasks} color="secondary" />
        <StatCard icon="event" label="Upcoming Events" value={upcomingEvents} color="primary" />
      </div>

      {/* Urgent: Requests awaiting president review */}
      {recentRequests.length > 0 && (
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-on-surface" style={{ fontFamily: 'Bricolage Grotesque' }}>
              Awaiting Your Decision
            </h2>
            <Link to="/dashboard/requests" className="text-primary text-sm hover:underline">
              View all →
            </Link>
          </div>
          <div className="space-y-3">
            {recentRequests.map(req => (
              <div key={req.id} className="flex items-center justify-between p-3 rounded-xl" style={{ background: 'rgba(95,243,232,0.05)', border: '1px solid rgba(95,243,232,0.15)' }}>
                <div>
                  <p className="text-on-surface text-sm font-medium">{req.applicantName}</p>
                  <p className="text-on-surface-variant text-xs">{DOMAIN_LABELS[req.domain]} — Head Accepted</p>
                </div>
                <Link to="/dashboard/requests" className="btn-primary !py-1.5 !px-4 !text-xs">
                  Review
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Notifications */}
      {notifications.length > 0 && (
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-on-surface" style={{ fontFamily: 'Bricolage Grotesque' }}>
              Recent Notifications
              {unreadNotifications > 0 && (
                <span className="ml-2 badge badge-primary">{unreadNotifications} new</span>
              )}
            </h2>
            <Link to="/dashboard/notifications" className="text-primary text-sm hover:underline">
              View all →
            </Link>
          </div>
          <div className="space-y-2">
            {notifications.slice(0, 4).map(n => (
              <div
                key={n.id}
                className={`notification-item ${!n.read ? 'unread' : ''}`}
              >
                <span className="material-symbols-outlined text-primary text-[18px] mt-0.5 flex-shrink-0">
                  {n.type === 'new_join_request' ? 'person_add' :
                   n.type === 'task_assigned' ? 'assignment' :
                   n.type === 'new_event' ? 'event' : 'notifications'}
                </span>
                <div className="min-w-0">
                  <p className="text-on-surface text-sm font-medium truncate">{n.title}</p>
                  <p className="text-on-surface-variant text-xs truncate">{n.message}</p>
                </div>
                {!n.read && (
                  <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0 mt-1.5" aria-label="Unread" />
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ---- Domain Head Dashboard ----
function DomainHeadDashboard() {
  const { user, memberData } = useAuth();
  const domain = memberData?.domain;
  const [requests, setRequests] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [events, setEvents] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [members, setMembers] = useState([]);

  useEffect(() => {
    if (!domain) return;
    const unsubs = [];
    unsubs.push(subscribeRequests(ROLES.DOMAIN_HEAD, domain, setRequests));
    unsubs.push(subscribeTasks(user.uid, (t) => setTasks(t.filter(t => t.status !== TASK_STATUS.DELETED))));
    unsubs.push(subscribeEvents(ROLES.DOMAIN_HEAD, setEvents));
    unsubs.push(subscribeNotifications(user.uid, setNotifications));
    unsubs.push(subscribeMembers(setMembers, domain));
    return () => unsubs.forEach(u => u());
  }, [user.uid, domain]);

  const pendingRequests = requests.filter(r => r.status === REQUEST_STATUS.PENDING).length;
  const domainMembers = members.filter(m => m.status === 'active').length;
  const pendingTasks = tasks.filter(t => t.status === TASK_STATUS.PENDING).length;
  const upcomingEvents = events.filter(e => e.status === 'upcoming').length;
  const unreadNotifications = notifications.filter(n => !n.read).length;

  return (
    <div className="space-y-8" style={{ animation: 'fadeIn 0.3s ease-out' }}>
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="page-title">Domain Head Dashboard</h1>
          <div className="flex items-center gap-2 mt-1">
            <p className="page-subtitle">Managing</p>
            <DomainBadge domain={domain} />
          </div>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon="group" label="Domain Members" value={domainMembers} color="primary" />
        <StatCard icon="folder_open" label="Pending Requests" value={pendingRequests} color={pendingRequests > 0 ? 'warning' : 'primary'} />
        <StatCard icon="check_circle" label="My Open Tasks" value={pendingTasks} color="secondary" />
        <StatCard icon="event" label="Upcoming Events" value={upcomingEvents} color="primary" />
      </div>

      {/* Pending requests for this domain */}
      {requests.filter(r => r.status === REQUEST_STATUS.PENDING).length > 0 && (
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-on-surface" style={{ fontFamily: 'Bricolage Grotesque' }}>
              New Applications
            </h2>
            <Link to="/dashboard/requests" className="text-primary text-sm hover:underline">
              Review all →
            </Link>
          </div>
          <div className="space-y-2">
            {requests.filter(r => r.status === REQUEST_STATUS.PENDING).slice(0, 3).map(req => (
              <div key={req.id} className="flex items-center justify-between p-3 rounded-xl" style={{ background: 'rgba(255,177,86,0.05)', border: '1px solid rgba(255,177,86,0.2)' }}>
                <div>
                  <p className="text-on-surface text-sm font-medium">{req.applicantName}</p>
                  <p className="text-on-surface-variant text-xs">{req.email} — {req.semester}</p>
                </div>
                <Link to="/dashboard/requests" className="btn-primary !py-1.5 !px-4 !text-xs">
                  Review
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Notifications */}
      {notifications.length > 0 && (
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-on-surface" style={{ fontFamily: 'Bricolage Grotesque' }}>
              Recent Notifications
              {unreadNotifications > 0 && <span className="ml-2 badge badge-primary">{unreadNotifications} new</span>}
            </h2>
            <Link to="/dashboard/notifications" className="text-primary text-sm hover:underline">View all →</Link>
          </div>
          <div className="space-y-2">
            {notifications.slice(0, 4).map(n => (
              <div key={n.id} className={`notification-item ${!n.read ? 'unread' : ''}`}>
                <span className="material-symbols-outlined text-primary text-[18px] mt-0.5 flex-shrink-0">notifications</span>
                <div className="min-w-0">
                  <p className="text-on-surface text-sm font-medium truncate">{n.title}</p>
                  <p className="text-on-surface-variant text-xs truncate">{n.message}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ---- Member Dashboard ----
function MemberDashboard() {
  const { user, memberData } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [events, setEvents] = useState([]);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const unsubs = [];
    unsubs.push(subscribeTasks(user.uid, (t) => setTasks(t.filter(t => t.status !== TASK_STATUS.DELETED))));
    unsubs.push(subscribeEvents(ROLES.MEMBER, setEvents));
    unsubs.push(subscribeNotifications(user.uid, setNotifications));
    return () => unsubs.forEach(u => u());
  }, [user.uid]);

  const pendingTasks = tasks.filter(t => t.status === TASK_STATUS.PENDING).length;
  const completedTasks = tasks.filter(t => t.status === TASK_STATUS.COMPLETED).length;
  const upcomingEvents = events.filter(e => e.status === 'upcoming').length;
  const unreadNotifications = notifications.filter(n => !n.read).length;

  return (
    <div className="space-y-8" style={{ animation: 'fadeIn 0.3s ease-out' }}>
      <div>
        <h1 className="page-title">
          Hello, {memberData?.displayName?.split(' ')[0] || 'Member'} 👋
        </h1>
        <p className="page-subtitle">Here's what's on your plate today</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon="pending_actions" label="Pending Tasks" value={pendingTasks} color={pendingTasks > 0 ? 'warning' : 'primary'} />
        <StatCard icon="task_alt" label="Completed" value={completedTasks} color="secondary" />
        <StatCard icon="event" label="Upcoming Events" value={upcomingEvents} color="primary" />
        <StatCard icon="notifications" label="Unread Alerts" value={unreadNotifications} color={unreadNotifications > 0 ? 'error' : 'primary'} />
      </div>

      {/* Member info card */}
      <div className="glass-card p-6">
        <h2 className="font-bold text-on-surface mb-4" style={{ fontFamily: 'Bricolage Grotesque' }}>
          Your Profile
        </h2>
        <div className="grid sm:grid-cols-2 gap-4 text-sm">
          {[
            { label: 'Position', value: memberData?.position || '—' },
            { label: 'Domain', value: DOMAIN_LABELS[memberData?.domain] || '—' },
            { label: 'Branch', value: memberData?.branch || '—' },
            { label: 'Semester', value: memberData?.semester ? `Semester ${memberData.semester}` : '—' },
          ].map(({ label, value }) => (
            <div key={label} className="flex flex-col gap-0.5">
              <span className="text-on-surface-variant text-xs uppercase tracking-wider">{label}</span>
              <span className="text-on-surface font-medium">{value}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 pt-4 border-t border-outline-variant/30">
          <Link to="/dashboard/profile" className="btn-ghost !px-0 text-primary text-sm">
            Edit Profile →
          </Link>
        </div>
      </div>

      {/* Upcoming Events */}
      {events.filter(e => e.status === 'upcoming').length > 0 && (
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-on-surface" style={{ fontFamily: 'Bricolage Grotesque' }}>Upcoming Events</h2>
            <Link to="/dashboard/events" className="text-primary text-sm hover:underline">View all →</Link>
          </div>
          <div className="space-y-3">
            {events.filter(e => e.status === 'upcoming').slice(0, 3).map(event => (
              <div key={event.id} className="flex items-center gap-4 p-3 rounded-xl" style={{ background: 'rgba(26,33,32,0.6)', border: '1px solid rgba(255,255,255,0.06)' }}>
                <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(95,243,232,0.1)' }}>
                  <span className="material-symbols-outlined text-primary text-[18px]">event</span>
                </div>
                <div className="min-w-0">
                  <p className="text-on-surface text-sm font-medium truncate">{event.title}</p>
                  <p className="text-on-surface-variant text-xs">{event.eventDate} {event.eventTime && `· ${event.eventTime}`}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Notifications */}
      {notifications.length > 0 && (
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-on-surface" style={{ fontFamily: 'Bricolage Grotesque' }}>
              Notifications
              {unreadNotifications > 0 && <span className="ml-2 badge badge-primary">{unreadNotifications} new</span>}
            </h2>
            <Link to="/dashboard/notifications" className="text-primary text-sm hover:underline">View all →</Link>
          </div>
          <div className="space-y-2">
            {notifications.slice(0, 3).map(n => (
              <div key={n.id} className={`notification-item ${!n.read ? 'unread' : ''}`}>
                <span className="material-symbols-outlined text-primary text-[18px] mt-0.5 flex-shrink-0">
                  {n.type === 'task_assigned' ? 'assignment' : n.type === 'new_event' ? 'event' : 'notifications'}
                </span>
                <div className="min-w-0">
                  <p className="text-on-surface text-sm font-medium truncate">{n.title}</p>
                  <p className="text-on-surface-variant text-xs truncate">{n.message}</p>
                </div>
                {!n.read && <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0 mt-1.5" />}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ---- Main Dashboard ----
export default function Dashboard() {
  const { role, loading } = useAuth();

  if (loading) return <PortalLayout><LoadingSpinner centered text="Loading dashboard..." /></PortalLayout>;

  return (
    <PortalLayout>
      {role === ROLES.PRESIDENT && <PresidentDashboard />}
      {role === ROLES.DOMAIN_HEAD && <DomainHeadDashboard />}
      {role === ROLES.MEMBER && <MemberDashboard />}
      {!role && <MemberDashboard />}
    </PortalLayout>
  );
}
