import { useState, useEffect } from 'react';
import {
  Link2,
  Settings,
  HelpCircle,
  CheckCircle,
  Cpu,
  Mail,
  Database,
  Calendar,
  AlertTriangle,
  Copy,
  ExternalLink,
} from 'lucide-react';

export default function IntegrationsSettings() {
  const [liveMode, setLiveMode] = useState(() => {
    return localStorage.getItem('prysm_live_mode') === 'true';
  });
  
  const [webhooks, setWebhooks] = useState(() => {
    const saved = localStorage.getItem('prysm_webhooks');
    return saved ? JSON.parse(saved) : {
      fullRun: '',
      leadExport: '',
      outlookDraft: '',
      zoomScheduler: ''
    };
  });

  const [copiedIndex, setCopiedIndex] = useState(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    localStorage.setItem('prysm_live_mode', liveMode ? 'true' : 'false');
  }, [liveMode]);

  const handleSave = () => {
    localStorage.setItem('prysm_webhooks', JSON.stringify(webhooks));
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleCopySample = (index, payload) => {
    navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
    setCopiedIndex(index);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const samplePayloads = [
    {
      title: "Full Run Automation Trigger JSON",
      event: "full_run_completed",
      data: {
        prospect: "Faisal Al-Sayed",
        email: "faisal@alsayedfo.ae",
        company: "Al-Sayed Family Office",
        location: "Dubai, UAE",
        country: "Middle East",
        research: {
          aum: "$80 Million Family Pool",
          coreFocus: "Algorithmic currency models and Gold volatility hedges",
          news: "Expanding DIFC holdings",
          painPoint: "Frustrated with non-transparent CTA management fees.",
          angle: "Pitch Myfxbook audited +503.42% Gain on Euro1494PT."
        },
        outreachDraft: {
          subject: "Al-Sayed Family Office - Myfxbook Verified Algorithmic Gold & Forex",
          body: "Faisal - noted your expansion of DIFC holdings... (fluff-free, <100 words)"
        },
        zoomMeeting: {
          topic: "Prysm Bot Demo: Faisal Al-Sayed",
          date: "2026-06-03T10:00:00",
          link: "https://zoom.us/j/1234567890"
        }
      }
    }
  ];

  return (
    <div className="dashboard-view">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: '700' }}>Live API Integrations Hub</h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Connect your B2B sales dashboard directly to Make.com or Zapier to update your real Notion CRM, stage real emails, and schedule real Zoom rooms.
          </p>
        </div>
        <div className={`header-status-badge ${liveMode ? 'green' : 'gold'}`} style={{ 
          background: liveMode ? 'rgba(16,185,129,0.06)' : 'rgba(255,191,0,0.06)', 
          borderColor: liveMode ? 'rgba(16,185,129,0.2)' : 'rgba(255,191,0,0.2)', 
          color: liveMode ? 'var(--accent-emerald)' : 'var(--primary)' 
        }}>
          <Link2 size={12} />
          <span>{liveMode ? 'Mode: LIVE PRODUCTION' : 'Mode: SANDBOX SIMULATOR'}</span>
        </div>
      </div>

      {saveSuccess && (
        <div className="run-final-action" style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid var(--accent-emerald)', color: 'var(--accent-emerald)', display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
          <CheckCircle size={18} />
          <strong style={{ fontSize: '0.85rem' }}>Webhook configurations saved successfully! Live endpoints active.</strong>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '30px' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Connection Toggle Card */}
          <div className="glass-card glow-gold">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h3 style={{ fontSize: '1rem', fontWeight: '700' }}>Production Activation</h3>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Toggle to forward dashboard triggers to external webhooks.</p>
              </div>
              
              <button 
                onClick={() => setLiveMode(!liveMode)}
                style={{ 
                  background: liveMode ? 'var(--accent-emerald)' : 'rgba(255,255,255,0.03)', 
                  border: liveMode ? 'none' : '1px solid var(--border-color)',
                  color: liveMode ? 'var(--bg-base)' : 'var(--text-main)',
                  padding: '8px 20px', 
                  borderRadius: '20px', 
                  fontWeight: '700', 
                  fontSize: '0.8rem', 
                  cursor: 'pointer', 
                  transition: 'all 0.3s ease',
                  boxShadow: liveMode ? '0 0 15px var(--accent-emerald-glow)' : 'none'
                }}
              >
                {liveMode ? '✓ PRODUCTION ACTIVATED' : 'ACTIVATE LIVE PRODUCTION'}
              </button>
            </div>

            {!liveMode && (
              <div style={{ background: 'rgba(255,191,0,0.04)', border: '1px dashed rgba(255,191,0,0.2)', padding: '12px 16px', borderRadius: '8px', fontSize: '0.75rem', color: 'var(--primary)', display: 'flex', gap: '10px', alignItems: 'flex-start' }}>
                <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
                <div>
                  <strong>Running in Simulated Sandbox Mode</strong>: All actions (company research, Notion sync, Outlook drafts, Zoom scheduling) are simulated locally. Enter webhook endpoints below and toggle "Activate Live Production" to broadcast real webhooks!
                </div>
              </div>
            )}
          </div>

          {/* Webhook Form Card */}
          <div className="glass-card">
            <h3 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Settings size={18} color="var(--primary)" /> Make.com Webhook Configurations
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <label style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Cpu size={14} color="var(--primary)" /> 1. Full Run Automation Webhook URL
                </label>
                <input 
                  type="text" 
                  className="console-input" 
                  style={{ paddingLeft: '14px' }}
                  placeholder="https://hook.us1.make.com/your-custom-webhook-hash"
                  value={webhooks.fullRun}
                  onChange={(e) => setWebhooks({...webhooks, fullRun: e.target.value})}
                />
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                  Triggered during <strong>"Execute Full Run"</strong>. Transmits complete lead details, AI research report, staging outreach draft, and zoom schedule simultaneously.
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', borderTop: '1px solid rgba(255,255,255,0.03)', paddingTop: '16px' }}>
                <label style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Mail size={14} color="var(--accent-blue)" /> 2. Outlook Outreach Draft Approved Webhook
                </label>
                <input 
                  type="text" 
                  className="console-input" 
                  style={{ paddingLeft: '14px' }}
                  placeholder="https://hook.us1.make.com/your-email-approved-webhook-hash"
                  value={webhooks.outlookDraft}
                  onChange={(e) => setWebhooks({...webhooks, outlookDraft: e.target.value})}
                />
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                  Triggered when clicking <strong>"Approve & Send Email"</strong> inside your Outlook Staging drafts. Feeds the customized fluff-free body directly to your real Outlook.
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', borderTop: '1px solid rgba(255,255,255,0.03)', paddingTop: '16px' }}>
                <label style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Database size={14} color="var(--accent-emerald)" /> 3. Notion CRM Logger Webhook (Optional override)
                </label>
                <input 
                  type="text" 
                  className="console-input" 
                  style={{ paddingLeft: '14px' }}
                  placeholder="https://hook.us1.make.com/your-notion-logger-webhook-hash"
                  value={webhooks.leadExport}
                  onChange={(e) => setWebhooks({...webhooks, leadExport: e.target.value})}
                />
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                  Triggered to log a single lead or status change into your actual Notion database board immediately.
                </span>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', borderTop: '1px solid rgba(255,255,255,0.03)', paddingTop: '16px' }}>
                <label style={{ fontSize: '0.8rem', fontWeight: '600', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Calendar size={14} color="var(--accent-blue)" /> 4. Zoom Scheduler Webhook
                </label>
                <input
                  type="text"
                  className="console-input"
                  style={{ paddingLeft: '14px' }}
                  placeholder="https://hook.us1.make.com/your-zoom-scheduler-webhook-hash"
                  value={webhooks.zoomScheduler}
                  onChange={(e) => setWebhooks({ ...webhooks, zoomScheduler: e.target.value })}
                />
                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                  Triggered when a discovery call is <strong>scheduled</strong> or <strong>completed</strong> in the Zoom Calendar tab.
                </span>
              </div>
            </div>

            <button 
              className="btn-card primary"
              style={{ width: '100%', marginTop: '24px', padding: '12px' }}
              onClick={handleSave}
            >
              🔒 Lock & Deploy Webhook Integrations
            </button>
          </div>
        </div>

        {/* Right side: Guides & Sample Payload */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Make Setup Guide */}
          <div className="glass-card glow-gold" style={{ padding: '20px' }}>
            <h3 style={{ fontSize: '0.9rem', fontWeight: '700', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <HelpCircle size={16} /> Make.com Setup Guide
            </h3>
            <ol style={{ fontSize: '0.75rem', color: 'var(--text-muted)', paddingLeft: '16px', display: 'flex', flexDirection: 'column', gap: '8px', lineHeight: '1.4' }}>
              <li>
                Go to <a href="https://www.make.com" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--primary)', fontWeight: '600', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '2px' }}>Make.com <ExternalLink size={10} /></a> and sign up for a free account.
              </li>
              <li>
                Create a new **Scenario** and add the **Webhooks** module. Select **Custom Webhook** as the trigger.
              </li>
              <li>
                Click **Create a Webhook**, copy the generated unique URL, and paste it into our **Full Run Webhook URL** field on the left.
              </li>
              <li>
                Copy our **Sample JSON Payload** (below) and click **Redetermine Data Structure** in Make, sending the sample payload to teach Make the lead structure automatically!
              </li>
              <li>
                Add follow-up modules in Make: **Notion** (Add/Update Page), **Microsoft 365 / Outlook** (Create Draft), and **Zoom** (Create Meeting).
              </li>
            </ol>
          </div>

          {/* Sample Payload Copy Box */}
          {samplePayloads.map((payload, index) => (
            <div key={index} className="glass-card" style={{ padding: '16px', background: 'rgba(0,0,0,0.2)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ fontSize: '0.7rem', fontWeight: '700', textTransform: 'uppercase', color: 'var(--primary)' }}>
                  {payload.title}
                </span>
                <button 
                  onClick={() => handleCopySample(index, payload.data)}
                  style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.65rem' }}
                >
                  <Copy size={10} />
                  <span>{copiedIndex === index ? 'Copied!' : 'Copy Sample'}</span>
                </button>
              </div>
              <pre style={{ fontSize: '0.6rem', fontFamily: 'var(--font-mono)', overflowX: 'auto', background: 'rgba(0,0,0,0.3)', padding: '10px', borderRadius: '4px', color: 'var(--text-muted)', maxHeight: '180px' }}>
                {JSON.stringify(payload.data, null, 2)}
              </pre>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
