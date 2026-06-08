import { useState } from 'react';
import {
  Mail,
  AlertTriangle,
  CheckCircle,
  Send,
  Layers,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { fireWebhook } from '../webhooks';
import { isPendingDraft } from '../data';
export default function OutlookDrafts({ prospects, setProspects }) {
  const [selectedLeadId, setSelectedLeadId] = useState('');
  const [activeTouchIndex, setActiveTouchIndex] = useState(0);
  const [editedDrafts, setEditedDrafts] = useState({});
  const [notification, setNotification] = useState(null);
  const [isSending, setIsSending] = useState(false);

  const leadsWithDrafts = prospects.filter(isPendingDraft);
  const effectiveSelectedId = selectedLeadId || leadsWithDrafts[0]?.id || '';
  const activeLead = prospects.find(p => p.id === effectiveSelectedId);

  const getDraftKey = (leadId, touchIndex = 0) =>
    activeLead?.sequence ? `${leadId}-touch-${touchIndex}` : leadId;

  const getComposerSubject = () => {
    if (!activeLead) return '';
    const key = getDraftKey(activeLead.id, activeTouchIndex);
    if (editedDrafts[key]?.subject !== undefined) return editedDrafts[key].subject;

    if (activeLead.sequence?.length > 0) {
      return `[Touch ${activeTouchIndex + 1}] ${activeLead.outreach?.subject || 'Prysm Follow-up'}`;
    }
    return activeLead.outreach?.subject || '';
  };

  const getComposerBody = () => {
    if (!activeLead) return '';
    const key = getDraftKey(activeLead.id, activeTouchIndex);
    if (editedDrafts[key]?.body !== undefined) return editedDrafts[key].body;

    if (activeLead.sequence?.length > 0) {
      return activeLead.sequence[activeTouchIndex]?.body || '';
    }
    return activeLead.outreach?.body || '';
  };

  const composerSubject = getComposerSubject();
  const composerBody = getComposerBody();

  const updateComposer = (field, value) => {
    if (!activeLead) return;
    const key = getDraftKey(activeLead.id, activeTouchIndex);
    setEditedDrafts(prev => ({
      ...prev,
      [key]: { ...prev[key], [field]: value },
    }));
  };

  const wordCount = composerBody.split(/\s+/).filter(Boolean).length;
  const isWordCountValid = wordCount <= 100;

  const forbiddenPhrases = [
    'hope this finds you well',
    'hope you are well',
    'wanted to reach out',
    'hope all is well',
    'hoping to connect',
    'just wanted to',
    'reach out to you',
  ];

  const detectedFluff = forbiddenPhrases.filter(phrase => composerBody.toLowerCase().includes(phrase));
  const hasFluff = detectedFluff.length > 0;
  const canSend = !hasFluff && isWordCountValid && !isSending && !!activeLead;

  const getDisabledReason = () => {
    if (isSending) return 'Sending in progress...';
    if (hasFluff) return `Remove fluff phrases: ${detectedFluff.join(', ')}`;
    if (!isWordCountValid) return `Trim email to 100 words (currently ${wordCount})`;
    return '';
  };

  const handleSend = () => {
    if (!activeLead || !canSend) return;

    setIsSending(true);
    const nextStage = activeLead.sequence ? 3 : 2;
    const leadId = activeLead.id;
    const leadName = activeLead.name;
    const isSequence = !!activeLead.sequence;
    const touchIndex = activeTouchIndex;

    setProspects(prev => prev.map(p => {
      if (p.id !== leadId) return p;

      if (isSequence) {
        const sentTouches = [...(p.sequenceSentTouches || []), touchIndex];
        return {
          ...p,
          status: nextStage,
          sequenceSentTouches: sentTouches,
          sequence: p.sequence.map((t, idx) => idx === touchIndex ? { ...t, body: composerBody } : t),
        };
      }

      return {
        ...p,
        status: nextStage,
        outreach: p.outreach
          ? { ...p.outreach, body: composerBody, subject: composerSubject, sent: true, sentAt: new Date().toISOString() }
          : null,
      };
    }));

    fireWebhook('outlookDraft', {
      event: 'outlook_draft_approved',
      leadId,
      name: leadName,
      email: activeLead.email,
      company: activeLead.company,
      subject: composerSubject,
      body: composerBody,
      wordCount,
      isSequence,
      touchIndex,
    });

    setNotification(`Successfully approved & sent draft to ${leadName}!`);
    setSelectedLeadId('');
    setActiveTouchIndex(0);
    setEditedDrafts(prev => {
      const next = { ...prev };
      Object.keys(next).forEach(k => { if (k.startsWith(leadId)) delete next[k]; });
      return next;
    });
    setIsSending(false);
    setTimeout(() => setNotification(null), 4000);
  };

  const selectLead = (leadId) => {
    setSelectedLeadId(leadId);
    const lead = prospects.find(p => p.id === leadId);
    if (lead?.sequence?.length) {
      const sentTouches = lead.sequenceSentTouches || [];
      const nextTouch = lead.sequence.findIndex((_, idx) => !sentTouches.includes(idx));
      setActiveTouchIndex(nextTouch >= 0 ? nextTouch : 0);
    } else {
      setActiveTouchIndex(0);
    }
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
          <div className="outlook-sidebar">
            <div className="outlook-sidebar-header">
              <Layers size={16} />
              <span>Pending Review ({leadsWithDrafts.length})</span>
            </div>
            <div className="outlook-drafts-list">
              {leadsWithDrafts.map(p => (
                <div
                  key={p.id}
                  className={`outlook-draft-item ${effectiveSelectedId === p.id ? 'active' : ''}`}
                  onClick={() => selectLead(p.id)}
                >
                  <div className="draft-item-header">
                    <span className="draft-item-name">{p.name}</span>
                    <span className={`badge-country ${p.country.toLowerCase().replace(' ', '-')}`} style={{ fontSize: '0.55rem', padding: '1px 4px' }}>
                      {p.country}
                    </span>
                  </div>
                  <div className="draft-item-subject">
                    {p.sequence ? `[5-Touch Sequence — Touch ${(p.sequenceSentTouches?.length || 0) + 1}/5]` : p.outreach.subject}
                  </div>
                  <div className="draft-item-preview">
                    {p.company} - {p.role}
                  </div>
                </div>
              ))}
            </div>
          </div>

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
                    onChange={(e) => updateComposer('subject', e.target.value)}
                    placeholder="Subject Line"
                  />
                </div>

                {activeLead.sequence && (
                  <div style={{ display: 'flex', flexDirection: 'column', marginTop: '10px', padding: '8px 12px', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border-color)', borderRadius: '8px' }}>
                    <div style={{ fontSize: '0.75rem', fontWeight: '700', color: 'var(--primary)', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      <Sparkles size={10} fill="var(--primary)" style={{ border: 'none' }} />
                      5-TOUCH AUTOMATED SEQUENCE ACTIVATED
                    </div>
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      {activeLead.sequence.map((touch, index) => {
                        const sent = (activeLead.sequenceSentTouches || []).includes(index);
                        return (
                          <button
                            key={index}
                            type="button"
                            className={`view-tab-btn ${activeTouchIndex === index ? 'active' : ''}`}
                            style={{ fontSize: '0.7rem', padding: '4px 10px', opacity: sent ? 0.5 : 1 }}
                            onClick={() => setActiveTouchIndex(index)}
                          >
                            Touch {index + 1}{sent ? ' ✓' : ''}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div className="composer-validation-bar">
                <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                  <span className={`word-count-badge ${isWordCountValid ? 'success' : 'warning'}`}>
                    {isWordCountValid ? <CheckCircle size={12} /> : <AlertTriangle size={12} />}
                    <span>Word Count: {wordCount}/100</span>
                  </span>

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

              <div className="composer-body-area">
                <textarea
                  className="composer-textarea"
                  value={composerBody}
                  onChange={(e) => updateComposer('body', e.target.value)}
                />

                <div className="personalization-highlighter">
                  <strong>Rule 1 Verified Personalization Anchor:</strong> Reference to{' '}
                  <span style={{ color: 'var(--text-main)', fontWeight: '600' }}>{activeLead.company}</span>{' '}
                  operational focus on high-yield models, and a direct contrast between Prysm&apos;s{' '}
                  <span style={{ color: 'var(--accent-emerald)', fontWeight: '700' }}>$0 upfront performance fee</span>{' '}
                  and competitor fees.
                </div>
              </div>

              <div className="composer-actions-bar">
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-dark)', textTransform: 'uppercase', fontWeight: '700' }}>
                    Scheduled Stage Progression
                  </span>
                  <span style={{ fontSize: '0.8rem', color: 'var(--accent-emerald)', fontWeight: '600' }}>
                    {activeLead.sequence ? 'Stage 3: Follow-up in progress' : 'Stage 2: First email sent'}
                  </span>
                  {!canSend && getDisabledReason() && (
                    <span style={{ fontSize: '0.75rem', color: 'var(--accent-crimson)', marginTop: '4px' }}>
                      {getDisabledReason()}
                    </span>
                  )}
                </div>

                <div style={{ display: 'flex', gap: '10px', flexShrink: 0 }}>
                  <button
                    type="button"
                    className="btn-card secondary"
                    onClick={() => {
                      setProspects(prev => prev.map(p => p.id === activeLead.id ? { ...p, outreach: null, sequence: null, sequenceSentTouches: [] } : p));
                      setSelectedLeadId('');
                      setEditedDrafts(prev => {
                        const next = { ...prev };
                        Object.keys(next).forEach(k => { if (k.startsWith(activeLead.id)) delete next[k]; });
                        return next;
                      });
                    }}
                  >
                    <Trash2 size={14} /> Discard Draft
                  </button>
                  <button
                    type="button"
                    className="btn-card primary"
                    style={{ background: 'var(--primary)', color: 'var(--bg-base)', border: 'none', padding: '10px 20px' }}
                    onClick={handleSend}
                    disabled={!canSend}
                    title={getDisabledReason()}
                  >
                    <Send size={14} /> {isSending ? 'Sending...' : 'Approve & Send Email'}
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
              Your email staging box is currently empty. Run pre-research on prospects in the Apollo.io tab or enter commands like &apos;draft Vance&apos; in the chat console to stage outreach.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
