import React, { useState } from 'react';
import { Bell, Calendar, Ticket } from 'lucide-react';
import { apiRequest } from '../lib/api';

export default function CampusNoticesEventsSection({ notices, events, onRefresh }) {
  const [catFilter, setCatFilter] = useState('');
  const [q, setQ] = useState('');
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [rsvpForm, setRsvpForm] = useState({
    attendeeName: '',
    attendeeEmail: '',
    attendeePhone: '',
    affiliation: 'B.Tech CSE Student',
  });
  const [passResult, setPassResult] = useState(null);
  const [rsvpErr, setRsvpErr] = useState('');

  const filteredNotices = notices.filter((n) => {
    const okCat = !catFilter || n.category === catFilter;
    const term = q.trim().toLowerCase();
    const okQ = !term || n.title.toLowerCase().includes(term) || n.summary.toLowerCase().includes(term) || n.reference_no.toLowerCase().includes(term);
    return okCat && okQ;
  });

  async function submitRsvp(e) {
    e.preventDefault();
    setRsvpErr('');
    setPassResult(null);
    try {
      const res = await apiRequest(`/campus/events/${selectedEvent.id}/rsvp`, {
        method: 'POST',
        body: rsvpForm,
      });
      setPassResult(res.data);
      setRsvpForm({ attendeeName: '', attendeeEmail: '', attendeePhone: '', affiliation: 'B.Tech CSE Student' });
      onRefresh();
    } catch (err) {
      setRsvpErr(err.message);
    }
  }

  return (
    <div className="grid" style={{ gap: 22 }}>
      <div className="card">
        <div className="section-head">
          <div>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Bell size={20} color="#b91c1c" /> Official Notice Board & Circulars
            </h2>
            <p>Searchable institutional notices, RTU examination circulars, and statutory announcements</p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <input style={{ width: 220 }} placeholder="Search circular or ref no..." value={q} onChange={(e) => setQ(e.target.value)} />
            <select style={{ width: 180 }} value={catFilter} onChange={(e) => setCatFilter(e.target.value)}>
              <option value="">All Categories</option>
              <option>Academic</option>
              <option>Examination</option>
              <option>Placement</option>
              <option>Admission</option>
              <option>Approval/RTU</option>
              <option>Scholarship</option>
            </select>
          </div>
        </div>

        <div className="grid" style={{ gap: 12 }}>
          {filteredNotices.map((n) => (
            <div key={n.id} style={{ border: '1px solid #e2e8f0', borderRadius: 10, padding: 15, background: n.is_pinned ? '#fffbeb' : '#fff' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  {n.is_pinned ? <span className="badge badge-red">PINNED</span> : null}
                  <span className="badge badge-navy">{n.category}</span>
                  <span style={{ fontSize: 12, color: '#64748b' }}>Ref: {n.reference_no}</span>
                </div>
                <span style={{ fontSize: 12, color: '#64748b' }}>By {n.published_by}</span>
              </div>
              <h3 style={{ margin: '8px 0 4px', fontSize: 16 }}>{n.title}</h3>
              <p style={{ margin: '0 0 6px', fontSize: 13, fontWeight: 600, color: '#334155' }}>{n.summary}</p>
              <p style={{ margin: 0, fontSize: 13, color: '#475569' }}>{n.body}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="section-head">
          <div>
            <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <Calendar size={20} color="#0b192c" /> Campus Events, Conferences & Hackathons
            </h2>
            <p>Real-time seat availability with instant RSVP entry pass generation</p>
          </div>
        </div>

        <div className="grid grid-2">
          {events.map((ev) => (
            <div key={ev.id} style={{ border: '1px solid #cbd5e1', borderRadius: 12, padding: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span className="badge badge-green">{ev.category}</span>
                <span style={{ fontWeight: 700, fontSize: 13, color: '#b91c1c' }}>{ev.event_date}</span>
              </div>
              <h3 style={{ margin: '4px 0 6px', fontSize: 16 }}>{ev.title}</h3>
              <p style={{ fontSize: 13, color: '#475569', margin: '0 0 10px' }}>{ev.description}</p>
              <div style={{ fontSize: 12, color: '#334155', marginBottom: 12 }}>
                <div><strong>Venue:</strong> {ev.venue}</div>
                <div><strong>Organizer:</strong> {ev.organizer} · <strong>Seats Left:</strong> {ev.seats_remaining} / {ev.capacity}</div>
              </div>
              <button
                className="btn btn-primary btn-sm"
                disabled={ev.seats_remaining <= 0}
                onClick={() => {
                  setSelectedEvent(ev);
                  setPassResult(null);
                  setRsvpErr('');
                }}
              >
                <Ticket size={14} /> {ev.seats_remaining > 0 ? 'Register & Get Pass' : 'Full'}
              </button>
            </div>
          ))}
        </div>
      </div>

      {selectedEvent && (
        <div className="modal-backdrop" onClick={() => setSelectedEvent(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <h3 style={{ marginTop: 0 }}>RSVP: {selectedEvent.title}</h3>
            <p style={{ fontSize: 13, color: '#475569' }}>{selectedEvent.event_date} · {selectedEvent.venue}</p>

            {rsvpErr && <div className="alert alert-error">{rsvpErr}</div>}
            {passResult ? (
              <div className="alert alert-success">
                <strong>Confirmed! Event Entry Pass: {passResult.pass_code}</strong>
                <div>Attendee: {passResult.attendee_name} ({passResult.affiliation})</div>
                <div style={{ marginTop: 8 }}>
                  <button className="btn btn-navy btn-sm" onClick={() => setSelectedEvent(null)}>Done</button>
                </div>
              </div>
            ) : (
              <form onSubmit={submitRsvp} className="grid" style={{ gap: 10 }}>
                <input required placeholder="Full Name *" value={rsvpForm.attendeeName} onChange={(e) => setRsvpForm({ ...rsvpForm, attendeeName: e.target.value })} />
                <input type="email" required placeholder="Email Address *" value={rsvpForm.attendeeEmail} onChange={(e) => setRsvpForm({ ...rsvpForm, attendeeEmail: e.target.value })} />
                <input required placeholder="10-Digit Mobile *" value={rsvpForm.attendeePhone} onChange={(e) => setRsvpForm({ ...rsvpForm, attendeePhone: e.target.value })} />
                <input required placeholder="Department / Affiliation *" value={rsvpForm.affiliation} onChange={(e) => setRsvpForm({ ...rsvpForm, affiliation: e.target.value })} />
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-primary" type="submit">Confirm RSVP</button>
                  <button className="btn btn-outline" type="button" onClick={() => setSelectedEvent(null)}>Cancel</button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
