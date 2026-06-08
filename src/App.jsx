import { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import ChatConsole from './components/ChatConsole';
import Prospector from './components/Prospector';
import PipelineNotion from './components/PipelineNotion';
import OutlookDrafts from './components/OutlookDrafts';
import ZoomScheduler from './components/ZoomScheduler';
import IntegrationsSettings from './components/IntegrationsSettings';
import { performResearch, generateOutreach, getNextAction, isPendingDraft } from './data';
import { usePersistedProspects } from './usePersistedProspects';
import { dispatchWebhook } from './webhooks';
import { Sparkles, CheckCircle, TrendingUp, DollarSign, ShieldAlert } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const { prospects, setProspects, loading, error } = usePersistedProspects();

  const [activeFullRunProspect, setActiveFullRunProspect] = useState(null);
  const [fullRunStep, setFullRunStep] = useState(0);
  const [fullRunLogs, setFullRunLogs] = useState([]);

  const stats = {
    totalLeads: prospects.length,
    draftsCount: prospects.filter(isPendingDraft).length,
    meetingsCount: prospects.filter(p => p.zoomMeeting).length,
  };

  useEffect(() => {
    if (!activeFullRunProspect) return;

    let timer;
    const prospect = activeFullRunProspect;

    if (fullRunStep === 0) {
      timer = setTimeout(() => {
        setFullRunLogs(prev => [...prev, `[Apollo.io] Contact enriched: Email: ${prospect.email}`]);
        setFullRunStep(1);
      }, 1500);
    } else if (fullRunStep === 1) {
      timer = setTimeout(() => {
        const research = performResearch(prospect);
        setProspects(prev => prev.map(p => p.id === prospect.id ? { ...p, research } : p));
        setFullRunLogs(prev => [...prev, `[AI Research] Success! Target has: ${research.aum} capital under management.`]);
        setFullRunStep(2);
      }, 1500);
    } else if (fullRunStep === 2) {
      timer = setTimeout(() => {
        setProspects(prev => prev.map(p => {
          if (p.id === prospect.id) {
            const research = p.research || performResearch(p);
            const outreach = generateOutreach(p, research);
            return { ...p, outreach };
          }
          return p;
        }));
        setFullRunLogs(prev => [...prev, '[Outlook Engine] Draft completed and staged under review folder.']);
        setFullRunStep(3);
      }, 1500);
    } else if (fullRunStep === 3) {
      timer = setTimeout(async () => {
        setProspects(prev => prev.map(p => p.id === prospect.id ? { ...p, status: 2 } : p));
        setFullRunLogs(prev => [...prev, '[Notion Sync] Pipeline moved to Stage 2: First Email Sent.']);

        const notionResult = await dispatchWebhook('leadExport', {
          event: 'pipeline_stage_update',
          data: {
            id: prospect.id,
            name: prospect.name,
            company: prospect.company,
            status: 2,
            stageName: 'First email sent',
          },
        });

        if (!notionResult.skipped) {
          setFullRunLogs(prev => [...prev, notionResult.ok
            ? '[Production Webhook] Notion CRM sync dispatched successfully.'
            : `[Production Webhook] Notion CRM returned HTTP ${notionResult.status || 'error'}.`]);
        }

        setFullRunStep(4);
      }, 1500);
    } else if (fullRunStep === 4) {
      timer = setTimeout(async () => {
        const zoomMeeting = {
          date: '2026-06-03T10:00:00',
          topic: `Prysm Bot Demo & Onboarding: ${prospect.name}`,
          link: 'https://zoom.us/j/1234567890',
        };

        setProspects(prev => prev.map(p => {
          if (p.id === prospect.id) {
            return { ...p, zoomMeeting, status: 5 };
          }
          return p;
        }));

        setFullRunLogs(prev => [...prev, '[Zoom & Calendar] Successfully locked discovery call. Task alerts live.']);

        const resDetail = performResearch(prospect);
        const outDetail = generateOutreach(prospect, resDetail);

        const fullRunResult = await dispatchWebhook('fullRun', {
          event: 'full_run_completed',
          data: {
            id: prospect.id,
            name: prospect.name,
            email: prospect.email,
            company: prospect.company,
            role: prospect.role,
            location: prospect.location,
            country: prospect.country,
            category: prospect.category,
            companyDetails: prospect.companyDetails,
            iraAccount: prospect.iraAccount,
            research: resDetail,
            outreach: outDetail,
            zoomMeeting,
          },
        });

        if (!fullRunResult.skipped) {
          setFullRunLogs(prev => [...prev, fullRunResult.ok
            ? '[Production Webhook] Full Run payload dispatched to Make.com.'
            : `[Production Webhook] Full Run returned HTTP ${fullRunResult.status || 'error'}.`]);
        }

        const zoomResult = await dispatchWebhook('zoomScheduler', {
          event: 'zoom_meeting_scheduled',
          data: {
            id: prospect.id,
            name: prospect.name,
            email: prospect.email,
            company: prospect.company,
            zoomMeeting,
          },
        });

        if (!zoomResult.skipped) {
          setFullRunLogs(prev => [...prev, zoomResult.ok
            ? '[Production Webhook] Zoom scheduler webhook dispatched.'
            : `[Production Webhook] Zoom webhook returned HTTP ${zoomResult.status || 'error'}.`]);
        }

        setFullRunStep(5);
      }, 1500);
    }

    return () => clearTimeout(timer);
  }, [activeFullRunProspect, fullRunStep, setProspects]);

  const triggerFullRun = (prospect) => {
    setActiveFullRunProspect(prospect);
    setFullRunStep(0);
    setFullRunLogs([`[Apollo.io] Initiating search for ${prospect.name}...`]);
  };

  const closeFullRunOverlay = () => {
    setActiveFullRunProspect(null);
    setFullRunStep(0);
    setFullRunLogs([]);
    setActiveTab('outlook');
  };

  const renderActiveView = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <div className="dashboard-view">
            <div className="stats-grid">
              <div className="glass-card stat-card glow-gold">
                <div className="stat-card-icon gold">
                  <Sparkles size={24} />
                </div>
                <div className="stat-card-info">
                  <h3>{stats.totalLeads}</h3>
                  <p>Enriched Prospects</p>
                </div>
              </div>

              <div className="glass-card stat-card glow-gold">
                <div className="stat-card-icon green">
                  <TrendingUp size={24} />
                </div>
                <div className="stat-card-info">
                  <h3>$0 Upfront</h3>
                  <p>Client Initial Cost</p>
                </div>
              </div>

              <div className="glass-card stat-card glow-gold">
                <div className="stat-card-icon blue">
                  <CheckCircle size={24} />
                </div>
                <div className="stat-card-info">
                  <h3>{stats.draftsCount} Drafts</h3>
                  <p>Outlook Review Box</p>
                </div>
              </div>

              <div className="glass-card stat-card glow-gold">
                <div className="stat-card-icon crimson">
                  <DollarSign size={24} />
                </div>
                <div className="stat-card-info">
                  <h3>20% Net</h3>
                  <p>Prysm Perf-Fee Tier</p>
                </div>
              </div>
            </div>

            <div className="dashboard-grid-two-col">
              <ChatConsole
                prospects={prospects}
                setProspects={setProspects}
                triggerFullRun={triggerFullRun}
              />

              <div className="shortcuts-panel">
                <div className="glass-card glow-gold">
                  <h3 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: '14px', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
                    🤖 Prysm Bot Registry
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.85rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Supported Assets:</span>
                      <span style={{ color: 'var(--primary)', fontWeight: '600' }}>Forex, Gold, Equities</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Main Pairs:</span>
                      <span style={{ color: 'var(--text-main)', fontFamily: 'var(--font-mono)' }}>XAU/USD, EUR/USD, GBP/USD</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Target Clients:</span>
                      <span style={{ color: 'var(--text-main)' }}>HNWI, SIPPs, IRAs</span>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid rgba(255,255,255,0.03)', paddingTop: '8px', marginTop: '4px' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Pricing Model:</span>
                      <span style={{ color: 'var(--accent-emerald)', fontWeight: '700' }}>$0 Upfront / Performance Only</span>
                    </div>
                  </div>
                </div>

                <div className="glass-card glow-gold">
                  <h3 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: '12px', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <ShieldAlert size={16} color="var(--accent-crimson)" /> Competitor Weakness Index
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.8rem' }}>
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '700', color: 'var(--text-main)', marginBottom: '2px' }}>
                        <span>Korvato</span>
                        <span style={{ color: 'var(--accent-crimson)' }}>2% Upfront Fee</span>
                      </div>
                      <p style={{ color: 'var(--text-muted)', lineHeight: '1.3' }}>
                        Charges client 2% recurring management cost regardless of bot performance. Drains IRA/SIPP compounding.
                      </p>
                    </div>

                    <div style={{ borderTop: '1px solid rgba(255,255,255,0.03)', paddingTop: '10px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '700', color: 'var(--text-main)', marginBottom: '2px' }}>
                        <span>Gem Algo</span>
                        <span style={{ color: 'var(--accent-crimson)' }}>$5k Setup Fee</span>
                      </div>
                      <p style={{ color: 'var(--text-muted)', lineHeight: '1.3' }}>
                        Demands $5,000 upfront setup cost. Creates a heavy financial entry barrier and displays zero skin in the game.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      case 'apollo':
        return (
          <Prospector
            prospects={prospects}
            setProspects={setProspects}
            triggerFullRun={triggerFullRun}
            setActiveTab={setActiveTab}
          />
        );
      case 'notion':
        return (
          <PipelineNotion
            prospects={prospects}
            setProspects={setProspects}
            setActiveTab={setActiveTab}
          />
        );
      case 'outlook':
        return (
          <OutlookDrafts
            prospects={prospects}
            setProspects={setProspects}
          />
        );
      case 'zoom':
        return (
          <ZoomScheduler
            prospects={prospects}
            setProspects={setProspects}
          />
        );
      case 'integrations':
        return (
          <IntegrationsSettings />
        );
      default:
        return null;
    }
  };

  return (
    <div className="app-container">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} stats={stats} />

      <main className="main-content">
        <header className="dashboard-header">
          <div className="header-title-sec">
            <h1>Prysm Sales Navigator</h1>
            <p>AI B2B and B2C Outreach Engine • Target Regions: USA, UK, India, Middle East</p>
          </div>

          <div className="header-status-badge">
            <span className="status-dot"></span>
            <span>Sales Assistant Online</span>
          </div>
        </header>

        {error && (
          <div className="firestore-status-banner error">
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="firestore-loading-state">
            <span className="status-dot"></span>
            <span>Syncing leads from Firestore...</span>
          </div>
        ) : (
          renderActiveView()
        )}

        {activeFullRunProspect && (
          <div className="full-run-overlay">
            <div className="full-run-modal">
              <div className="run-modal-header">
                <h2>Lightning Prospect Automation</h2>
                <p>Executing Steps 2 to 5 automatically for <strong>{activeFullRunProspect.name}</strong></p>
              </div>

              <div className="run-progress-bar-wrap">
                <div
                  className="run-progress-fill"
                  style={{ width: `${Math.min(fullRunStep * 25, 100)}%` }}
                ></div>
              </div>

              <div className="run-steps-list">
                <div className={`run-step-item ${fullRunStep > 0 ? 'done' : fullRunStep === 0 ? 'active' : 'pending'}`}>
                  <div className="step-label-sec">
                    <div className="step-icon-status">{fullRunStep > 0 ? '✓' : '⚡'}</div>
                    <span className="step-name">Perform AI Company Pre-Research</span>
                  </div>
                  <span className={`step-meta-status ${fullRunStep > 0 ? 'done' : fullRunStep === 0 ? 'active' : 'pending'}`}>
                    {fullRunStep > 0 ? 'Completed' : fullRunStep === 0 ? 'Running' : 'Pending'}
                  </span>
                </div>

                <div className={`run-step-item ${fullRunStep > 1 ? 'done' : fullRunStep === 1 ? 'active' : 'pending'}`}>
                  <div className="step-label-sec">
                    <div className="step-icon-status">{fullRunStep > 1 ? '✓' : '✉️'}</div>
                    <span className="step-name">Draft Personalized Fluff-Free Email</span>
                  </div>
                  <span className={`step-meta-status ${fullRunStep > 1 ? 'done' : fullRunStep === 1 ? 'active' : 'pending'}`}>
                    {fullRunStep > 1 ? 'Completed' : fullRunStep === 1 ? 'Running' : 'Pending'}
                  </span>
                </div>

                <div className={`run-step-item ${fullRunStep > 2 ? 'done' : fullRunStep === 2 ? 'active' : 'pending'}`}>
                  <div className="step-label-sec">
                    <div className="step-icon-status">{fullRunStep > 2 ? '✓' : '📁'}</div>
                    <span className="step-name">Log Lead & Status update in Notion CRM</span>
                  </div>
                  <span className={`step-meta-status ${fullRunStep > 2 ? 'done' : fullRunStep === 2 ? 'active' : 'pending'}`}>
                    {fullRunStep > 2 ? 'Completed' : fullRunStep === 2 ? 'Running' : 'Pending'}
                  </span>
                </div>

                <div className={`run-step-item ${fullRunStep > 3 ? 'done' : fullRunStep === 3 ? 'active' : 'pending'}`}>
                  <div className="step-label-sec">
                    <div className="step-icon-status">{fullRunStep > 3 ? '✓' : '📅'}</div>
                    <span className="step-name">Schedule Zoom Demo Calendar Reminder</span>
                  </div>
                  <span className={`step-meta-status ${fullRunStep > 3 ? 'done' : fullRunStep === 3 ? 'active' : 'pending'}`}>
                    {fullRunStep > 3 ? 'Completed' : fullRunStep === 3 ? 'Running' : 'Pending'}
                  </span>
                </div>
              </div>

              {fullRunLogs.length > 0 && (
                <div className="run-logs-panel">
                  <h4>Automation Log</h4>
                  <div className="run-logs-feed">
                    {fullRunLogs.map((log, index) => (
                      <div key={index} className="run-log-line">{log}</div>
                    ))}
                  </div>
                </div>
              )}

              {fullRunStep === 5 && (
                <div className="run-final-action">
                  <h4>Next Suggested Action (Rule 5)</h4>
                  <p>{getNextAction(activeFullRunProspect, 5)}</p>
                </div>
              )}

              <div className="run-modal-footer">
                <button
                  className="btn-card primary"
                  disabled={fullRunStep < 5}
                  onClick={closeFullRunOverlay}
                >
                  {fullRunStep < 5 ? 'Executing Automation...' : 'Review Outlook Draft'}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
