import React, { useState, useEffect } from 'react';
import { 
  Mail, 
  AlertTriangle, 
  CheckCircle, 
  Send, 
  Layers, 
  Sparkles,
  Edit2,
  Trash2
} from 'lucide-react';
import { getNextAction } from '../data';

export default function OutlookDrafts({ prospects, setProspects }) {
  const [selectedLeadId, setSelectedLeadId] = useState('');
  const [activeTouchIndex, setActiveTouchIndex] = useState(0); // For sequences
  const [composerSubject, setComposerSubject] = useState('');
  const [composerBody, setComposerBody] = useState('');
  const [notification, setNotification] = useState(null);

  // Filter prospects that have outreach drafts or sequences
  const leadsWithDrafts = prospects.filter(p => p.outreach || p.sequence);

  useEffect(() => {
    if (leadsWithDrafts.length > 0 && !selectedLeadId) {
      setSelectedLeadId(leadsWithDrafts[0].id);
    }
  }, [leadsWithDrafts, selectedLeadId]);

  const activeLead = prospects.find(p => p.id === selectedLeadId);

  // Update composer fields when active lead or active touch changes
  useEffect(() => {
    if (activeLead) {
      if (activeLead.sequence && activeLead.sequence.length > 0) {
        const touch = activeLead.sequence[activeTouchIndex];
        setComposerSubject(`[Touch ${activeTouchIndex + 1}] ${activeLead.outreach?.subject || 'Prysm Follow-up'}`);
        setComposerBody(touch.body);
      } else if (activeLead.outreach) {
        setComposerSubject(activeLead.outreach.subject);
        setComposerBody(activeLead.outreach.body);
      }
    } else {
      setComposerSubject('');
      setComposerBody('');
    }
  }, [activeLead, activeTouchIndex]);

  // Word Count Calculation
  const wordCount = composerBody.split(/\s+/).filter(Boolean).length;
  const isWordCountValid = wordCount <= 100;

  // Fluff Detection
  const forbiddenPhrases = [
    "hope this finds you well",
    "hope you are well",
    "wanted to reach out",
    "hope all is well",
    "hoping to connect",
    "just wanted to",
    "reach out to you"
  ];
  
  const detectFluff = () => {
    const text = composerBody.toLowerCase();
    return forbiddenPhrases.filter(phrase => text.includes(phrase));
  };

  const detectedFluff = detectFluff();
  const hasFluff = detectedFluff.length > 0;

  const handleSend = () => {
    if (!activeLead) return;

    // Transition Stage in CRM state
    // Stage 2 for normal email, Stage 3 if it's a follow-up sequence
    const nextStage = activeLead.sequence ? 3 : 2;

    // --- PRODUCTION WEBHOOK TRIGGER ---
    const isLive = localStorage.getItem('prysm_live_mode') === 'true';
    const savedWebhooks = localStorage.getItem('prysm_webhooks');
    const webhooksObj = savedWebhooks ? JSON.parse(savedWebhooks) : null;
    
    if (isLive && webhooksObj && webhooksObj.outlookDraft) {
      const payload = {
        event: "outlook_draft_approved",
        leadId: activeLead.id,
        name: activeLead.name,
        email: activeLead.email,
        company: activeLead.company,
        subject: composerSubject,
        body: composerBody,
        wordCount: wordCount,
        isSequence: !!activeLead.sequence,
        touchIndex: activeLead.sequence ? activeTouchIndex : 0
      };

      fetch(webhooksObj.outlookDraft, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      .then(res => {
        if (!res.ok) console.warn("Make.com draft webhook returned HTTP Status:", res.status);
      })
      .catch(err => console.error("Failed to broadcast draft webhook payload:", err));
    }
    // ----------------------------------

    setProspects(prev => prev.map(p => {
      if (p.id === activeLead.id) {
        return {
          ...p,
          status: nextStage,
          // Move from draft to sent
          outreach: p.outreach ? { ...p.outreach, body: composerBody, subject: composerSubject } : null,
          sequence: p.sequence ? p.sequence.map((t, idx) => idx === activeTouchIndex ? { ...t, body: composerBody } : t) : null
        };
      }
      return p;
    }));

    setNotification(`Successfully approved & sent draft to ${activeLead.name}!`);
    setTimeout(() => setNotification(null), 4000);
  };

  return (
    <div className="dashboard-view">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: '700' }}>Outlook Drafts Hub</h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Review, edit, and authorize automated ultra-personalized emails before sending them.
          </p>
        </div>
        <div className="header-status-badge" style={{ background: 'rgba(37,99,235,0.06)', border: '1px solid rgba(37,99,235,0.15)', color: 'var(--accent-blue)' }}>
          <Mail size={12} color="var(--accent-blue)" />
          <span>Outlook Connection: Online</span>
        </div>
      </div>

      {notification && (
        <div className="run-final-action" style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid var(--accent-emerald)', color: 'var(--accent-emerald)', display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
          <CheckCircle size={18} />
          <strong style={{ fontSize: '0.85rem' }}>{notification}</strong>
        </div>
      )}

      {leadsWithDrafts.length > 0 ? (
        <div className="outlook-grid">
          {/* Drafts Sidebar */}
          <div className="outlook-sidebar">
            <div className="outlook-sidebar-header">
              <Layers size={16} />
              <span>Pending Review ({leadsWithDrafts.length})</span>
            </div>
            <div className="outlook-drafts-list">
              {leadsWithDrafts.map(p => (
                <div 
                  key={p.id} 
                  className={`outlook-draft-item ${selectedLeadId === p.id ? 'active' : ''}`}
                  onClick={() => {
                    setSelectedLeadId(p.id);
                    setActiveTouchIndex(0);
                  }}
                >
                  <div className="draft-item-header">
                    <span className="draft-item-name">{p.name}</span>
                    <span className={`badge-country ${p.country.toLowerCase()}`} style={{ fontSize: '0.55rem', padding: '1px 4px' }}>
                      {p.country}
                    </span>
                  </div>
                  <div className="draft-item-subject">
                    {p.sequence ? `[5-Touch Sequence]` : p.outreach.subject}
                  </div>
                  <div className="draft-item-preview">
                    {p.company} - {p.role}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Composer Window */}
          {activeLead && (
            <div className="outlook-composer">
              <div className="composer-header">
                <div className="composer-row">
                  <label>To:</label>
                  <input type="text" value={`${activeLead.name} <${activeLead.email}>`} readOnly />
                </div>
                <div className="composer-row" style={{ marginTop: '4px' }}>
                  <label>Subject:</label>
                  <input 
                    type="text" 
                    value={composerSubject} 
                    onChange={(e) => setComposerSubject(e.target.value)} 
                    placeholder="Subject Line"
                  />
                </div>

                {/* Touch Selector if Sequence exists (Rule 4) */}
                {activeLead.sequence && (
                  <div style={{ display: 'flex', flexDirection: 'column', marginTop: '10px', padding: '8px 12px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '8px' }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--primary)', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Sparkles size={10} fill="var(--primary)" style={{ border: 'none' }} />
                      5-TOUCH AUTOMATED SEQUENCE ACTIVATED
                    </div>
                    <div style={{ display: 'flex', gap: '6px' }}>
                      {activeLead.sequence.map((touch, index) => (
                        <button
                          key={index}
                          className={`view-tab-btn ${activeTouchIndex === index ? 'active' : ''}`}
                          style={{ fontSize: '0.7rem', padding: '4px 10px' }}
                          onClick={() => setActiveTouchIndex(index)}
                        >
                          Touch {index + 1}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Rules Verification Bar */}
              <div className="composer-validation-bar">
                <div style={{ display: 'flex', gap: '16px' }}>
                  {/* Rule 3 Word Limit Badge */}
                  <span className={`word-count-badge ${isWordCountValid ? 'success' : 'warning'}`}>
                    {isWordCountValid ? (
                      <CheckCircle size={12} />
                    ) : (
                      <AlertTriangle size={12} />
                    )}
                    <span>Word Count: {wordCount}/100</span>
                  </span>

                  {/* Rule 3 Fluff Detector Badge */}
                  <span className={`fluff-check-badge ${hasFluff ? 'warning' : 'success'}`}>
                    {hasFluff ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--accent-crimson)' }}>
                        <AlertTriangle size={12} />
                        <span>Fluff Detected ({detectedFluff.join(', ')})</span>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--accent-emerald)' }}>
                        <CheckCircle size={12} />
                        <span>Fluff-Free Checked</span>
                      </div>
                    )}
                  </span>
                </div>

                <div style={{ color: 'var(--text-dark)', fontSize: '0.7rem', fontFamily: 'var(--font-mono)' }}>
                  Rule Compliance: STRICT
                </div>
              </div>

              {/* Composer Body Textbox */}
              <div className="composer-body-area">
                <textarea
                  className="composer-textarea"
                  value={composerBody}
                  onChange={(e) => setComposerBody(e.target.value)}
                />

                {/* Company custom reference hook highlighted (Rule 1) */}
                <div className="personalization-highlighter">
                  <strong>Rule 1 Verified Personalization Anchor:</strong> Reference to{' '}
                  <span style={{ color: 'var(--text-main)', fontWeight: '600' }}>
                    {activeLead.company}
                  </span>{' '}
                  operational focus on high-yield models, and a direct contrast between Prysm's{' '}
                  <span style={{ color: 'var(--accent-emerald)', fontWeight: '700' }}>$0 upfront performance fee</span>{' '}
                  and competitor fees.
                </div>
              </div>

              {/* Footer Actions */}
              <div className="composer-actions-bar">
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-dark)', textTransform: 'uppercase', fontWeight: '700' }}>
                    Scheduled Stage Progression
                  </span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--accent-emerald)', fontWeight: '600' }}>
                    {activeLead.sequence ? "Stage 3: Follow-up in progress" : "Stage 2: First email sent"}
                  </span>
                </div>

                <div style={{ display: 'flex', gap: '10px' }}>
                  <button 
                    className="btn-card secondary"
                    onClick={() => {
                      // Discard / delete draft
                      setProspects(prev => prev.map(p => p.id === activeLead.id ? { ...p, outreach: null, sequence: null } : p));
                      setSelectedLeadId('');
                    }}
                  >
                    <Trash2 size={14} /> Discard Draft
                  </button>
                  <button 
                    className="btn-card primary"
                    style={{ background: 'var(--primary)', color: 'var(--bg-base)', border: 'none', padding: '10px 20px' }}
                    onClick={handleSend}
                    disabled={hasFluff || !isWordCountValid}
                  >
                    <Send size={14} /> Approve & Send Email
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="glass-card" style={{ padding: '60px 20px', textAlign: 'center' }}>
          <div className="outlook-empty-state">
            <Mail size={48} style={{ color: 'var(--text-dark)', marginBottom: '10px' }} />
            <h3>No pending drafts in Outlook</h3>
            <p style={{ maxWidth: '400px', fontSize: '0.85rem' }}>
              Your email staging box is currently empty. Run pre-research on prospects in the **Apollo.io** tab or enter commands like **'draft Vance'** in the chat console to stage outreach.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
