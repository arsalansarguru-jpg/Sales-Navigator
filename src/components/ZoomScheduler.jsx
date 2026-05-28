import React, { useState } from 'react';
import { 
  Calendar as CalendarIcon, 
  Video, 
  Clock, 
  CheckCircle,
  Link,
  ChevronLeft,
  ChevronRight,
  Sparkles
} from 'lucide-react';

export default function ZoomScheduler({ prospects, setProspects }) {
  const [selectedMeeting, setSelectedMeeting] = useState(null);
  
  // Filter prospects that have scheduled meetings
  const activeMeetings = prospects.filter(p => p.zoomMeeting);

  const handleJoinCall = (meeting) => {
    setSelectedMeeting(meeting);
  };

  const handleLogCallComplete = (leadId) => {
    // Move to Stage 6: Proposal sent
    setProspects(prev => prev.map(p => p.id === leadId ? { 
      ...p, 
      status: 6, // Proposal sent
      zoomMeeting: null // clear scheduled meeting after completion
    } : p));
    setSelectedMeeting(null);
  };

  // Simple static 2026 calendar generator for visual wow-factor
  const daysInMonth = 31;
  const monthName = "June 2026";
  const startDayOffset = 1; // Mon
  const calendarDays = [];
  
  for (let i = 0; i < startDayOffset; i++) {
    calendarDays.push(null);
  }
  for (let i = 1; i <= daysInMonth; i++) {
    calendarDays.push(i);
  }

  // Highlight days like June 1st (Alastair Zoom call) and mock dates
  const hasMeeting = (day) => {
    if (day === 1) return true; // Alastair Sterling
    if (day === 5) return true; // Dr Amitabh mock
    if (day === 12) return true; // David Chen mock
    return false;
  };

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
        {/* Left Side: Meetings List & Details */}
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

                  <button 
                    className="btn-zoom"
                    onClick={() => handleJoinCall(p)}
                  >
                    Launch Zoom Room
                  </button>
                </div>
              ))}

              {activeMeetings.length === 0 && (
                <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--text-dark)' }}>
                  No zoom calls scheduled. Move a lead to "Replied" stage to setup a calendar event.
                </div>
              )}
            </div>
          </div>

          {/* Follow-up Reminders */}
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

        {/* Right Side: Interactive premium Calendar Widget */}
        <div className="shortcuts-panel">
          <div className="glass-card glow-gold">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '0.9rem', fontWeight: '700' }}>{monthName}</h3>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><ChevronLeft size={16} /></button>
                <button style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><ChevronRight size={16} /></button>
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
                    fontWeight: hasMeeting(day) ? '700' : '400'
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

      {/* Mock Zoom Call Room Modal Popup */}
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
                Presenting Prysm Algo's Forex, Gold, and Equities 18-month bot profit dashboards to <strong>{selectedMeeting.name}</strong>.
              </p>
            </div>

            <div className="run-modal-footer" style={{ gap: '10px' }}>
              <button 
                className="btn-card secondary"
                onClick={() => setSelectedMeeting(null)}
              >
                Close Window
              </button>
              <button 
                className="btn-card primary"
                style={{ background: 'var(--accent-blue)', border: 'none', color: '#fff' }}
                onClick={() => handleLogCallComplete(selectedMeeting.id)}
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
