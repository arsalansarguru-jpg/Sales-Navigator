import { useState } from 'react';
import {
  Video,
  Clock,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { dispatchWebhook } from '../webhooks';

export default function ZoomScheduler({ prospects, setProspects }) {
  const [selectedMeeting, setSelectedMeeting] = useState(null);
  const [calendarMonth, setCalendarMonth] = useState(() => new Date(2026, 5, 1));

  const activeMeetings = prospects.filter(p => p.zoomMeeting);

  const handleJoinCall = (meeting) => {
    setSelectedMeeting(meeting);
  };

  const handleLogCallComplete = async (lead) => {
    await dispatchWebhook('zoomScheduler', {
      event: 'zoom_call_completed',
      data: {
        id: lead.id,
        name: lead.name,
        email: lead.email,
        company: lead.company,
        outcome: 'proposal_sent',
        zoomMeeting: lead.zoomMeeting,
      },
    });

    setProspects(prev => prev.map(p => p.id === lead.id ? {
      ...p,
      status: 6,
      zoomMeeting: null,
    } : p));
    setSelectedMeeting(null);
  };

  const scheduleMeetingForLead = async (prospect) => {
    const zoomMeeting = {
      date: '2026-06-10T14:00:00',
      topic: `Discovery Call: Prysm Bot performance & ${prospect.company}`,
      link: 'https://zoom.us/j/9876543210',
    };

    setProspects(prev => prev.map(p => p.id === prospect.id ? {
      ...p,
      status: 5,
      zoomMeeting,
    } : p));

    await dispatchWebhook('zoomScheduler', {
      event: 'zoom_meeting_scheduled',
      data: {
        id: prospect.id,
        name: prospect.name,
        email: prospect.email,
        company: prospect.company,
        zoomMeeting,
      },
    });
  };

  const monthName = calendarMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const daysInMonth = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth() + 1, 0).getDate();
  const startDayOffset = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), 1).getDay();

  const calendarDays = [];
  for (let i = 0; i < startDayOffset; i++) calendarDays.push(null);
  for (let i = 1; i <= daysInMonth; i++) calendarDays.push(i);

  const meetingDays = new Set();
  activeMeetings.forEach(p => {
    const d = new Date(p.zoomMeeting.date);
    if (d.getMonth() === calendarMonth.getMonth() && d.getFullYear() === calendarMonth.getFullYear()) {
      meetingDays.add(d.getDate());
    }
  });

  const hasMeeting = (day) => day && meetingDays.has(day);

  const shiftMonth = (delta) => {
    setCalendarMonth(prev => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));
  };

  const repliedLeads = prospects.filter(p => p.status === 4 && !p.zoomMeeting);

  return (
    <div className="dashboard-view">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: '700' }}>Zoom discovery & Follow-up Calendar</h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Schedule and join live trading bot demonstrations, log outcomes, and monitor pension rollover touches.
          </p>
        </div>
        <div className="header-status-badge" style={{ background: 'rgba(37,99,235,0.06)', border: '1px solid rgba(37,99,235,0.15)', color: 'var(--accent-blue)' }}>
          <Video size={12} color="var(--accent-blue)" />
          <span>Zoom Rooms: Integrated</span>
        </div>
      </div>

      <div className="calendar-view-sec">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="glass-card">
            <h3 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Clock size={16} color="var(--primary)" /> Upcoming Discovery Conferences ({activeMeetings.length})
            </h3>

            <div className="zoom-list">
              {activeMeetings.map(p => (
                <div key={p.id} className="glass-card zoom-meeting-card glow-gold" style={{ background: 'rgba(255,255,255,0.01)', padding: '16px' }}>
                  <div className="zoom-card-details">
                    <div className="zoom-meeting-icon">
                      <Video size={20} />
                    </div>
                    <div className="zoom-card-text">
                      <h4>{p.zoomMeeting.topic}</h4>
                      <p>Lead: <strong>{p.name}</strong> ({p.company})</p>
                      <span>
                        📅 {new Date(p.zoomMeeting.date).toLocaleDateString()} at{' '}
                        {new Date(p.zoomMeeting.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>

                  <button className="btn-zoom" onClick={() => handleJoinCall(p)}>
                    Launch Zoom Room
                  </button>
                </div>
              ))}

              {activeMeetings.length === 0 && (
                <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-dark)' }}>
                  No zoom calls scheduled. Move a lead to &quot;Replied&quot; stage to setup a calendar event.
                </div>
              )}
            </div>
          </div>

          {repliedLeads.length > 0 && (
            <div className="glass-card">
              <h3 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: '16px' }}>
                📅 Schedule Discovery Calls
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {repliedLeads.map(p => (
                  <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', padding: '10px 14px', borderRadius: '8px', fontSize: '0.8rem' }}>
                    <div>
                      <strong>{p.name}</strong> ({p.company}) — replied, ready for demo
                    </div>
                    <button
                      style={{ background: 'var(--accent-blue)', border: 'none', color: '#fff', padding: '6px 12px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.7rem', fontWeight: '600' }}
                      onClick={() => scheduleMeetingForLead(p)}
                    >
                      Schedule Zoom
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="glass-card">
            <h3 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: '16px' }}>
              💡 Follow-up Task Triggers
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {prospects.filter(p => p.status === 2 || p.status === 3).map(p => (
                <div key={p.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', padding: '10px 14px', borderRadius: '8px', fontSize: '0.8rem' }}>
                  <div>
                    <strong>{p.name}</strong> ({p.company}) is in stage: <em>Follow-up in progress</em>.
                  </div>
                  <button
                    style={{ background: 'none', border: '1px solid var(--primary)', color: 'var(--primary)', padding: '4px 10px', borderRadius: '4px', cursor: 'pointer', fontSize: '0.7rem', fontWeight: '600' }}
                    onClick={() => handleJoinCall({ id: p.id, name: p.name, company: p.company, zoomMeeting: { topic: `Follow-up Touch Check-in: ${p.name}` } })}
                  >
                    Review outreach
                  </button>
                </div>
              ))}

              {prospects.filter(p => p.status === 2 || p.status === 3).length === 0 && (
                <p style={{ fontSize: '0.8rem', color: 'var(--text-dark)' }}>No outstanding follow-ups required at this moment.</p>
              )}
            </div>
          </div>
        </div>

        <div className="shortcuts-panel">
          <div className="glass-card glow-gold">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '0.9rem', fontWeight: '700' }}>{monthName}</h3>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button type="button" style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }} onClick={() => shiftMonth(-1)}><ChevronLeft size={16} /></button>
                <button type="button" style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }} onClick={() => shiftMonth(1)}><ChevronRight size={16} /></button>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '6px', textAlign: 'center', fontSize: '0.75rem', fontWeight: '600', color: 'var(--text-dark)', marginBottom: '8px' }}>
              <div>Su</div><div>Mo</div><div>Tu</div><div>We</div><div>Th</div><div>Fr</div><div>Sa</div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '6px', textAlign: 'center' }}>
              {calendarDays.map((day, idx) => (
                <div
                  key={idx}
                  style={{
                    height: '32px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '0.75rem',
                    borderRadius: '6px',
                    color: day ? 'var(--text-main)' : 'transparent',
                    background: hasMeeting(day) ? 'rgba(255, 191, 0, 0.12)' : 'none',
                    border: hasMeeting(day) ? '1px solid var(--primary)' : '1px solid transparent',
                    fontWeight: hasMeeting(day) ? '700' : '400',
                  }}
                >
                  {day || ''}
                </div>
              ))}
            </div>

            <div style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid var(--border-color)', fontSize: '0.75rem', display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--primary)', border: '1px solid var(--primary)' }}></span>
                <span>Active Discovery demonstration scheduled</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent-blue)', border: '1px solid var(--accent-blue)' }}></span>
                <span>Outlook campaign follow-up touchpoint</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {selectedMeeting && (
        <div className="full-run-overlay">
          <div className="full-run-modal" style={{ maxWidth: '440px', borderTopColor: 'var(--accent-blue)' }}>
            <div className="run-modal-header" style={{ padding: '30px 24px' }}>
              <div className="zoom-meeting-icon" style={{ margin: '0 auto 16px auto', width: '56px', height: '56px' }}>
                <Video size={28} />
              </div>
              <h2>Zoom Discovery Active</h2>
              <p>{selectedMeeting.zoomMeeting?.topic}</p>
            </div>

            <div style={{ padding: '0 24px 24px 24px', textAlign: 'center', fontSize: '0.85rem' }}>
              <div style={{ background: 'rgba(255,255,255,0.02)', padding: '12px', borderRadius: '8px', border: '1px solid var(--border-color)', marginBottom: '16px', fontFamily: 'var(--font-mono)' }}>
                Status: Connected to Room 987-654-3210
              </div>
              <p style={{ color: 'var(--text-muted)', lineHeight: '1.4' }}>
                Presenting Prysm Algo&apos;s Forex, Gold, and Equities 18-month bot profit dashboards to <strong>{selectedMeeting.name}</strong>.
              </p>
            </div>

            <div className="run-modal-footer" style={{ gap: '10px' }}>
              <button className="btn-card secondary" onClick={() => setSelectedMeeting(null)}>
                Close Window
              </button>
              {selectedMeeting.zoomMeeting?.link && (
                <button
                  className="btn-card secondary"
                  onClick={() => window.open(selectedMeeting.zoomMeeting.link, '_blank')}
                >
                  Open Zoom Link
                </button>
              )}
              <button
                className="btn-card primary"
                style={{ background: 'var(--accent-blue)', border: 'none', color: '#fff' }}
                onClick={() => handleLogCallComplete(selectedMeeting)}
              >
                ✓ Pitch Successful, Log Proposal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
