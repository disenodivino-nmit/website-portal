import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import PortalLayout from '../../components/layout/PortalLayout';
import { ROLES, EVENT_VISIBILITY } from '../../config/constants';
import { subscribeEvents, createEvent, markEventDone } from '../../services/eventService';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Modal from '../../components/ui/Modal';
import EmptyState from '../../components/ui/EmptyState';
import { StatusBadge } from '../../components/ui/Badge';
import LoadingSpinner from '../../components/ui/LoadingSpinner';

function EventCard({ event, isPresident, onMarkDone, markingDone }) {
  const isUpcoming = event.status === 'upcoming';
  const isPast = event.status === 'concluded';

  return (
    <article className="glass-card p-5 flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-bold text-on-surface" style={{ fontFamily: 'Bricolage Grotesque' }}>
            {event.title}
          </h3>
          {event.visibility === EVENT_VISIBILITY.MEMBERS_ONLY && (
            <span className="badge badge-secondary text-[10px] mt-1">Members Only</span>
          )}
        </div>
        <StatusBadge status={event.status} />
      </div>

      {event.description && (
        <p className="text-on-surface-variant text-sm leading-relaxed truncate-2">
          {event.description}
        </p>
      )}

      <div className="flex flex-col gap-1.5 text-xs text-on-surface-variant">
        {event.eventDate && (
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-[14px]">calendar_today</span>
            {event.eventDate}{event.eventTime && ` · ${event.eventTime}`}
          </div>
        )}
        {event.location && (
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-[14px]">location_on</span>
            {event.location}
          </div>
        )}
      </div>

      {/* Actions */}
      {isUpcoming && (
        <div className="flex items-center gap-2 mt-auto pt-3 border-t border-outline-variant/30 flex-wrap">
          {event.registrationLink && (
            <a
              href={event.registrationLink}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary !py-2 !px-4 !text-xs"
            >
              Register
            </a>
          )}
          {isPresident && (
            <Button
              variant="primary"
              size="sm"
              loading={markingDone === event.id}
              onClick={() => onMarkDone(event.id)}
              icon="check_circle"
            >
              Mark Done
            </Button>
          )}
        </div>
      )}
    </article>
  );
}

export default function Events() {
  const { user, role, isPresident } = useAuth();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [createModal, setCreateModal] = useState(false);
  const [markingDone, setMarkingDone] = useState('');
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({
    title: '', description: '', eventDate: '', eventTime: '',
    location: '', visibility: EVENT_VISIBILITY.MEMBERS_ONLY, registrationLink: '',
  });

  useEffect(() => {
    const unsub = subscribeEvents(role, (e) => {
      setEvents(e);
      setLoading(false);
    });
    return () => unsub();
  }, [role]);

  const upcomingEvents = events.filter(e => e.status === 'upcoming');
  const concludedEvents = events.filter(e => e.status === 'concluded');

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setCreating(true);
    try {
      await createEvent(user.uid, form);
      setCreateModal(false);
      setForm({ title: '', description: '', eventDate: '', eventTime: '', location: '', visibility: EVENT_VISIBILITY.MEMBERS_ONLY, registrationLink: '' });
    } catch (err) { alert(err.message); }
    finally { setCreating(false); }
  };

  const handleMarkDone = async (eventId) => {
    setMarkingDone(eventId);
    try { await markEventDone(user.uid, eventId); }
    catch (err) { alert(err.message); }
    finally { setMarkingDone(''); }
  };

  return (
    <PortalLayout>
      <div className="space-y-8" style={{ animation: 'fadeIn 0.3s ease-out' }}>
        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="page-title">Events</h1>
            <p className="page-subtitle">Club events and activities</p>
          </div>
          {isPresident() && (
            <Button variant="primary" icon="add" onClick={() => setCreateModal(true)}>
              Create Event
            </Button>
          )}
        </div>

        {loading ? (
          <LoadingSpinner centered text="Loading events..." />
        ) : (
          <>
            {/* Upcoming Events */}
            <section aria-labelledby="upcoming-events-title">
              <h2
                id="upcoming-events-title"
                className="font-bold text-on-surface mb-4 flex items-center gap-2"
                style={{ fontFamily: 'Bricolage Grotesque' }}
              >
                <span className="material-symbols-outlined text-primary">upcoming</span>
                Upcoming Events
                <span className="badge badge-primary">{upcomingEvents.length}</span>
              </h2>

              {upcomingEvents.length === 0 ? (
                <EmptyState icon="event" title="No upcoming events" description="Check back later for new events." />
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {upcomingEvents.map(event => (
                    <EventCard
                      key={event.id}
                      event={event}
                      isPresident={isPresident()}
                      onMarkDone={handleMarkDone}
                      markingDone={markingDone}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* Past / Concluded Events */}
            <section aria-labelledby="concluded-events-title">
              <h2
                id="concluded-events-title"
                className="font-bold text-on-surface mb-4 flex items-center gap-2"
                style={{ fontFamily: 'Bricolage Grotesque' }}
              >
                <span className="material-symbols-outlined text-outline">history</span>
                Past Events
                <span className="badge badge-neutral">{concludedEvents.length}</span>
              </h2>

              {concludedEvents.length === 0 ? (
                <EmptyState icon="history" title="No past events" description="Concluded events will appear here." />
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {concludedEvents.map(event => (
                    <EventCard
                      key={event.id}
                      event={event}
                      isPresident={false}
                      onMarkDone={handleMarkDone}
                      markingDone={markingDone}
                    />
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>

      {/* Create Event Modal */}
      <Modal
        isOpen={createModal}
        onClose={() => setCreateModal(false)}
        title="Create New Event"
        size="lg"
        footer={
          <>
            <Button variant="secondary" onClick={() => setCreateModal(false)}>Cancel</Button>
            <Button variant="primary" loading={creating} onClick={handleCreate}>Create Event</Button>
          </>
        }
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <Input id="event-title" label="Event Title" value={form.title} onChange={e => setForm(f => ({...f, title: e.target.value}))} required />
          <div>
            <label className="field-label" htmlFor="event-desc">Description</label>
            <textarea
              id="event-desc"
              value={form.description}
              onChange={e => setForm(f => ({...f, description: e.target.value}))}
              placeholder="Describe the event..."
              rows={3}
              className="input-field resize-none"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input id="event-date" label="Date" type="date" value={form.eventDate} onChange={e => setForm(f => ({...f, eventDate: e.target.value}))} required />
            <Input id="event-time" label="Time (Optional)" type="time" value={form.eventTime} onChange={e => setForm(f => ({...f, eventTime: e.target.value}))} />
          </div>
          <Input id="event-location" label="Location (Optional)" value={form.location} onChange={e => setForm(f => ({...f, location: e.target.value}))} />
          <div>
            <label className="field-label" htmlFor="event-visibility">Visibility</label>
            <select id="event-visibility" value={form.visibility} onChange={e => setForm(f => ({...f, visibility: e.target.value}))} className="input-field">
              <option value={EVENT_VISIBILITY.MEMBERS_ONLY}>Members Only</option>
              <option value={EVENT_VISIBILITY.PUBLIC}>Public (visible on home page)</option>
            </select>
          </div>
          <Input
            id="event-registration"
            label="Registration Link (Optional)"
            type="url"
            placeholder="https://forms.google.com/..."
            value={form.registrationLink}
            onChange={e => setForm(f => ({...f, registrationLink: e.target.value}))}
          />
        </form>
      </Modal>
    </PortalLayout>
  );
}
