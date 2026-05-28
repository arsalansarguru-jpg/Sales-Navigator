import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import ChatConsole from './components/ChatConsole';
import Prospector from './components/Prospector';
import PipelineNotion from './components/PipelineNotion';
import OutlookDrafts from './components/OutlookDrafts';
import ZoomScheduler from './components/ZoomScheduler';
import IntegrationsSettings from './components/IntegrationsSettings';

import { 
  INITIAL_PROSPECTS, 
  performResearch, 
  generateOutreach, 
  getNextAction,
  COMPETITORS,
  PRYSM_ALGO
} from './data';

import { 
  Cpu, 
  Play, 
  Sparkles, 
  CheckCircle, 
  TrendingUp, 
  DollarSign, 
  ShieldAlert 
} from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [prospects, setProspects] = useState(INITIAL_PROSPECTS);
  
  // "Full Run" Automation Overlay State
  const [activeFullRunProspect, setActiveFullRunProspect] = useState(null);
  const [fullRunStep, setFullRunStep] = useState(0); // 0 to 4
  const [fullRunLogs, setFullRunLogs] = useState([]);

  // Calculate dynamic stats
  const stats = {
    totalLeads: prospects.length,
    draftsCount: prospects.filter(p => p.outreach || p.sequence).length,
    meetingsCount: prospects.filter(p => p.zoomMeeting).length
  };

  // Run the Full Run Automation Timer sequence
  useEffect(() => {
    if (!activeFullRunProspect) return;

    let timer;
    if (fullRunStep === 0) {
      setFullRunLogs(["[Apollo.io] Initiating search for " + activeFullRunProspect.name + "..."]);
      timer = setTimeout(() => {
        setFullRunLogs(prev => [...prev, "[Apollo.io] Contact enriched: Email: " + activeFullRunProspect.email]);
        setFullRunStep(1);
      }, 1500);
    } else if (fullRunStep === 1) {
      setFullRunLogs(prev => [...prev, "[AI Research] Fetching company filings and active strategies for " + activeFullRunProspect.company + "..."]);
      timer = setTimeout(() => {
        const research = performResearch(activeFullRunProspect);
        setProspects(prev => prev.map(p => p.id === activeFullRunProspect.id ? { ...p, research } : p));
        setFullRunLogs(prev => [...prev, "[AI Research] Success! Target has: " + research.aum + " capital under management."]);
        setFullRunStep(2);
      }, 1500);
    } else if (fullRunStep === 2) {
      setFullRunLogs(prev => [...prev, "[Outlook Engine] Generating fluff-free <100 word draft utilizing performance-fee hook..."]);
      timer = setTimeout(() => {
        setProspects(prev => prev.map(p => {
          if (p.id === activeFullRunProspect.id) {
            const research = p.research || performResearch(p);
            const outreach = generateOutreach(p, research);
            return { ...p, outreach };
          }
          return p;
        }));
        setFullRunLogs(prev => [...prev, "[Outlook Engine] Draft completed and staged under review folder."]);
        setFullRunStep(3);
      }, 1500);
    } else if (fullRunStep === 3) {
      setFullRunLogs(prev => [...prev, "[Notion Sync] Updating sales pipeline stage..."]);
      timer = setTimeout(() => {
        setProspects(prev => prev.map(p => p.id === activeFullRunProspect.id ? { ...p, status: 2 } : p)); // Stage 2: First email sent
        setFullRunLogs(prev => [...prev, "[Notion Sync] Pipeline moved to Stage 2: First Email Sent."]);
        setFullRunStep(4);
      }, 1500);
    } else if (fullRunStep === 4) {
      setFullRunLogs(prev => [...prev, "[Zoom & Calendar] Scheduling discovery calendar slot & follow-up task trigger..."]);
      timer = setTimeout(() => {
        setProspects(prev => prev.map(p => {
          if (p.id === activeFullRunProspect.id) {
            return {
              ...p,
              zoomMeeting: {
                date: "2026-06-03T10:00:00",
                topic: `Prysm Bot Demo & Onboarding: ${p.name}`,
                link: "https://zoom.us/j/1234567890"
              }
            };
          }
          return p;
        }));
        setFullRunLogs(prev => [...prev, "[Zoom & Calendar] Successfully locked discovery call. Task alerts live."]);

        // --- PRODUCTION WEBHOOK TRIGGER ---
        const isLive = localStorage.getItem('prysm_live_mode') === 'true';
        const savedWebhooks = localStorage.getItem('prysm_webhooks');
        const webhooksObj = savedWebhooks ? JSON.parse(savedWebhooks) : null;
        
        if (isLive && webhooksObj && webhooksObj.fullRun) {
          setFullRunLogs(prev => [...prev, "[Production Webhook] Dispatching live CRM payload to Make.com..."]);
          const resDetail = performResearch(activeFullRunProspect);
          const outDetail = generateOutreach(activeFullRunProspect, resDetail);
          
          const payload = {
            id: activeFullRunProspect.id,
            name: activeFullRunProspect.name,
            email: activeFullRunProspect.email,
            company: activeFullRunProspect.company,
            role: activeFullRunProspect.role,
            location: activeFullRunProspect.location,
            country: activeFullRunProspect.country,
            category: activeFullRunProspect.category,
            companyDetails: activeFullRunProspect.companyDetails,
            iraAccount: activeFullRunProspect.iraAccount,
            research: resDetail,
            outreach: outDetail,
            zoomMeeting: {
              date: "2026-06-03T10:00:00",
              topic: `Prysm Bot Demo & Onboarding: ${activeFullRunProspect.name}`,
              link: "https://zoom.us/j/1234567890"
            }
          };

          fetch(webhooksObj.fullRun, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              event: "full_run_completed",
              data: payload
            })
          })
          .then(res => {
            if (res.ok) {
              setFullRunLogs(prev => [...prev, "[Production Webhook] SUCCESS! Make.com webhook received and logged the data."]);
            } else {
              setFullRunLogs(prev => [...prev, "[Production Webhook] WARNING: Make.com returned HTTP Status: " + res.status]);
            }
          })
          .catch(err => {
            setFullRunLogs(prev => [...prev, "[Production Webhook] ERROR: Failed to dispatch data payload: " + err.message]);
          });
        }
        // ----------------------------------

        setFullRunStep(5); // Finished
      }, 1500);
    }

    return () => clearTimeout(timer);
  }, [activeFullRunProspect, fullRunStep]);

  const triggerFullRun = (prospect) => {
    // Start automation sequence
    setActiveFullRunProspect(prospect);
    setFullRunStep(0);
  };

  const closeFullRunOverlay = () => {
    setActiveFullRunProspect(null);
    setFullRunStep(0);
    setFullRunLogs([]);
    setActiveTab('outlook'); // Direct them to see the new email draft!
  };

  const renderActiveView = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <div className="dashboard-view">
            {/* KPI Cards row */}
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

            {/* Dashboard interactive panels split */}
            <div className="dashboard-grid-two-col">
              <ChatConsole 
                prospects={prospects} 
                setProspects={setProspects} 
                triggerFullRun={triggerFullRun} 
              />

              <div className="shortcuts-panel">
                {/* Prysm Bot Status */}
                <div className="glass-card glow-gold">
                  <h3 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: '14px', borderBottom: '1px solid var(--border-color)', paddingBottom: '8px' }}>
                    🤖 Prysm Bot Registry
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.85rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span style={{ color: 'var(--text-muted)' }}>Supported Assests:</span>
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

                {/* Competitor weaknesses */}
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
      {/* Sidebar Navigation */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} stats={stats} />

      {/* Main Container */}
      <main className="main-content">
        {/* Universal Top Header */}
        <header className="dashboard-header">
          <div className="header-title-sec">
            <h1>
              Prysm Sales Navigator
            </h1>
            <p>AI B2B and B2C Outreach Engine • Target Regions: USA, UK, India</p>
          </div>

          <div className="header-status-badge">
            <span className="status-dot"></span>
            <span>Sales Assistant Online</span>
          </div>
        </header>

        {/* Dynamic Tab Rendering */}
        {renderActiveView()}

        {/* automated "Full Run" modal overlay (Rule 6) */}
        {activeFullRunProspect && (
          <div className="full-run-overlay">
            <div className="full-run-modal">
              <div className="run-modal-header">
                <h2>Lightning Prospect Automation</h2>
                <p>Executing Steps 2 to 5 automatically for <strong>{activeFullRunProspect.name}</strong></p>
              </div>

              {/* Progress visual */}
              <div className="run-progress-bar-wrap">
                <div 
                  className="run-progress-fill" 
                  style={{ width: `${Math.min(fullRunStep * 25, 100)}%` }}
                ></div>
              </div>

              <div className="run-steps-list">
                {/* Step 1: Pre-Research */}
                <div className={`run-step-item ${fullRunStep > 0 ? 'done' : fullRunStep === 0 ? 'active' : 'pending'}`}>
                  <div className="step-label-sec">
                    <div className="step-icon-status">
                      {fullRunStep > 0 ? "✓" : "⚡"}
                    </div>
                    <span className="step-name">Perform AI Company Pre-Research</span>
                  </div>
                  <span className={`step-meta-status ${fullRunStep > 0 ? 'done' : fullRunStep === 0 ? 'active' : 'pending'}`}>
                    {fullRunStep > 0 ? "Completed" : fullRunStep === 0 ? "Running" : "Pending"}
                  </span>
                </div>

                {/* Step 2: Draft Outreach */}
                <div className={`run-step-item ${fullRunStep > 1 ? 'done' : fullRunStep === 1 ? 'active' : 'pending'}`}>
                  <div className="step-label-sec">
                    <div className="step-icon-status">
                      {fullRunStep > 1 ? "✓" : "✉️"}
                    </div>
                    <span className="step-name">Draft Personalized Fluff-Free Email</span>
                  </div>
                  <span className={`step-meta-status ${fullRunStep > 1 ? 'done' : fullRunStep === 1 ? 'active' : 'pending'}`}>
                    {fullRunStep > 1 ? "Completed" : fullRunStep === 1 ? "Running" : "Pending"}
                  </span>
                </div>

                {/* Step 3: Notion CRM Sync */}
                <div className={`run-step-item ${fullRunStep > 2 ? 'done' : fullRunStep === 2 ? 'active' : 'pending'}`}>
                  <div className="step-label-sec">
                    <div className="step-icon-status">
                      {fullRunStep > 2 ? "✓" : "📁"}
                    </div>
                    <span className="step-name">Log Lead & Status update in Notion CRM</span>
                  </div>
                  <span className={`step-meta-status ${fullRunStep > 2 ? 'done' : fullRunStep === 2 ? 'active' : 'pending'}`}>
                    {fullRunStep > 2 ? "Completed" : fullRunStep === 2 ? "Running" : "Pending"}
                  </span>
                </div>

                {/* Step 4: Zoom schedule */}
                <div className={`run-step-item ${fullRunStep > 3 ? 'done' : fullRunStep === 3 ? 'active' : 'pending'}`}>
                  <div className="step-label-sec">
                    <div className="step-icon-status">
                      {fullRunStep > 3 ? "✓" : "📅"}
                    </div>
                    <span className="step-name">Schedule Zoom Demo Calendar Reminder</span>
                  </div>
                  <span className={`step-meta-status ${fullRunStep > 3 ? 'done' : fullRunStep === 3 ? 'active' : 'pending'}`}>
                    {fullRunStep > 3 ? "Completed" : fullRunStep === 3 ? "Running" : "Pending"}
                  </span>
                </div>
              </div>

              {/* Final Next Action Display Panel (Rule 5) */}
              {fullRunStep === 5 && (
                <div className="run-final-action">
                  <h4>Next Suggested Action (Rule 5)</h4>
                  <p>
                    {getNextAction(activeFullRunProspect, 2)}
                  </p>
                </div>
              )}

              <div className="run-modal-footer">
                <button 
                  className="btn-card primary"
                  disabled={fullRunStep < 5}
                  onClick={closeFullRunOverlay}
                >
                  {fullRunStep < 5 ? "Executing Automation..." : "Review Outlook Draft"}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
