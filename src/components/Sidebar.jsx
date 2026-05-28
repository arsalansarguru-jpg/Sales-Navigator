import React from 'react';
import { 
  Shield, 
  Terminal, 
  Search, 
  Database, 
  Mail, 
  Calendar, 
  TrendingUp,
  Link2
} from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab, stats }) {
  return (
    <aside className="sidebar">
      <div className="logo-section">
        <div className="logo-icon">
          <Shield size={20} color="var(--bg-base)" fill="var(--bg-base)" />
        </div>
        <div className="logo-text">
          <h2>PRYSM ALGO</h2>
          <span>Sales Assistant</span>
        </div>
      </div>

      <nav className="sidebar-menu">
        <button 
          className={`menu-item ${activeTab === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActiveTab('dashboard')}
        >
          <Terminal size={18} />
          Command Center
        </button>

        <button 
          className={`menu-item ${activeTab === 'apollo' ? 'active' : ''}`}
          onClick={() => setActiveTab('apollo')}
        >
          <Search size={18} />
          Apollo.io Prospector
        </button>

        <button 
          className={`menu-item ${activeTab === 'notion' ? 'active' : ''}`}
          onClick={() => setActiveTab('notion')}
        >
          <Database size={18} />
          Notion Pipeline CRM
        </button>

        <button 
          className={`menu-item ${activeTab === 'outlook' ? 'active' : ''}`}
          onClick={() => setActiveTab('outlook')}
        >
          <Mail size={18} />
          Outlook Drafts
          {stats.draftsCount > 0 && (
            <span className="pipeline-col-count" style={{ marginLeft: 'auto', background: 'var(--primary)', color: 'var(--bg-base)' }}>
              {stats.draftsCount}
            </span>
          )}
        </button>

        <button 
          className={`menu-item ${activeTab === 'zoom' ? 'active' : ''}`}
          onClick={() => setActiveTab('zoom')}
        >
          <Calendar size={18} />
          Zoom Calendar
          {stats.meetingsCount > 0 && (
            <span className="pipeline-col-count" style={{ marginLeft: 'auto', background: 'var(--accent-blue)', color: '#fff' }}>
              {stats.meetingsCount}
            </span>
          )}
        </button>

        <button 
          className={`menu-item ${activeTab === 'integrations' ? 'active' : ''}`}
          onClick={() => setActiveTab('integrations')}
          style={{ borderTop: '1px solid var(--border-color)', paddingTop: '12px', marginTop: '10px', borderRadius: '0' }}
        >
          <Link2 size={18} />
          API Integrations
        </button>
      </nav>

      <div className="sidebar-stats">
        <div className="sidebar-stats-title">Performance Hub</div>
        
        <div className="stat-row">
          <span className="stat-label">Total Leads</span>
          <span className="stat-value">{stats.totalLeads}</span>
        </div>
        
        <div className="stat-row">
          <span className="stat-label">Outlook Drafts</span>
          <span className="stat-value gold">{stats.draftsCount}</span>
        </div>

        <div className="stat-row">
          <span className="stat-label">Zoom Calls</span>
          <span className="stat-value green">{stats.meetingsCount}</span>
        </div>

        <div className="stat-row" style={{ marginTop: '10px', paddingTop: '10px', borderTop: '1px solid rgba(255,255,255,0.03)' }}>
          <span className="stat-label" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <TrendingUp size={12} color="var(--accent-emerald)" /> Conv. Rate
          </span>
          <span className="stat-value green">18.4%</span>
        </div>
      </div>
    </aside>
  );
}
