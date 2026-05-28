import React, { useState } from 'react';
import { 
  Search, 
  MapPin, 
  Mail, 
  Phone, 
  CheckCircle, 
  Sparkles, 
  Cpu,
  FileText,
  Bookmark
} from 'lucide-react';
import { searchApollo, performResearch, generateOutreach } from '../data';

export default function Prospector({ prospects, setProspects, triggerFullRun, setActiveTab }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [countryFilter, setCountryFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');

  const filteredProspects = prospects.filter(p => {
    const matchesQuery = searchQuery 
      ? p.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
        p.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.role.toLowerCase().includes(searchQuery.toLowerCase())
      : true;
      
    const matchesCountry = countryFilter ? p.country === countryFilter : true;
    const matchesCategory = categoryFilter ? p.category.includes(categoryFilter) : true;
    
    return matchesQuery && matchesCountry && matchesCategory;
  });

  const handleResearch = (prospect) => {
    const research = performResearch(prospect);
    setProspects(prev => prev.map(p => p.id === prospect.id ? { ...p, research } : p));
  };

  const handleQuickDraft = (prospect) => {
    const research = prospect.research || performResearch(prospect);
    const outreach = generateOutreach(prospect, research);
    setProspects(prev => prev.map(p => p.id === prospect.id ? { 
      ...p, 
      research, 
      outreach,
      status: p.status === 1 ? 2 : p.status // Stage 2: First email sent/drafted
    } : p));
    setActiveTab('outlook');
  };

  return (
    <div className="dashboard-view">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: '700' }}>Apollo.io Prospect Finder</h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Search, enrich, and launch campaigns targeting qualified capital in the USA, UK, India, and Middle East.
          </p>
        </div>
        <div className="header-status-badge">
          <Sparkles size={12} fill="var(--primary)" style={{ border: 'none' }} />
          <span>Apollo Enrichment: Enabled</span>
        </div>
      </div>

      <div className="glass-card" style={{ marginBottom: '30px' }}>
        <div className="prospector-filters">
          <div className="search-input-wrap">
            <Search className="search-input-icon" size={18} />
            <input 
              type="text" 
              className="search-input" 
              placeholder="Search by name, company, role..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <select 
            className="filter-select"
            value={countryFilter}
            onChange={(e) => setCountryFilter(e.target.value)}
          >
            <option value="">All Regions (USA, UK, India, Middle East)</option>
            <option value="USA">USA Only</option>
            <option value="UK">UK Only</option>
            <option value="India">India Only</option>
            <option value="Middle East">Middle East Only</option>
          </select>

          <select 
            className="filter-select"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="">All Account Profiles</option>
            <option value="Wealth Manager">Wealth Managers</option>
            <option value="HNWI">HNWIs & Private Investors</option>
            <option value="High Income">High Income Professionals</option>
          </select>
        </div>

        <div className="prospects-grid">
          {filteredProspects.map(p => (
            <div key={p.id} className="glass-card prospect-card glow-gold">
              <div className="prospect-card-header">
                <div className="prospect-avatar-sec">
                  <div className="prospect-initial">
                    {p.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div className="prospect-name-role">
                    <h3>{p.name}</h3>
                    <p>{p.role} @ <strong>{p.company}</strong></p>
                  </div>
                </div>
                <span className={`badge-country ${p.country.toLowerCase().replace(' ', '-')}`}>
                  {p.location}
                </span>
              </div>

              <p className="prospect-details-text">{p.companyDetails}</p>

              <div className="prospect-contact-info">
                <div className="contact-row">
                  <Mail size={12} /> <span>{p.email}</span>
                </div>
                <div className="contact-row">
                  <Phone size={12} /> <span>{p.phone}</span>
                </div>
                <div className="contact-row" style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px', borderTop: '1px solid rgba(255,255,255,0.03)', paddingTop: '4px' }}>
                  <span style={{ color: 'var(--text-muted)' }}>SD-IRA/SIPP Portfolio:</span>
                  <span style={{ color: p.iraAccount === 'Yes' ? 'var(--accent-emerald)' : 'var(--text-muted)' }}>
                    {p.iraAccount === 'Yes' ? 'Available' : 'N/A'}
                  </span>
                </div>
              </div>

              {p.research && (
                <div style={{ background: 'rgba(255,191,0,0.03)', border: '1px solid rgba(255,191,0,0.15)', borderRadius: '8px', padding: '12px', marginBottom: '16px', fontSize: '0.75rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--primary)', fontWeight: '700', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    <Cpu size={12} /> AI Pre-Research Dossier
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <div><strong>AUM/Capital Pool:</strong> <span style={{ color: 'var(--text-main)' }}>{p.research.aum}</span></div>
                    <div><strong>News & Hooks:</strong> <span style={{ color: 'var(--text-muted)' }}>{p.research.news}</span></div>
                    <div><strong>Key Cost Pain Point:</strong> <span style={{ color: 'var(--text-muted)' }}>{p.research.painPoint}</span></div>
                    <div><strong>Tailored Angle:</strong> <span style={{ color: 'var(--text-main)', fontStyle: 'italic' }}>"{p.research.angle}"</span></div>
                  </div>
                </div>
              )}

              <div className="prospect-card-actions">
                {!p.research ? (
                  <button 
                    className="btn-card secondary"
                    onClick={() => handleResearch(p)}
                  >
                    🔍 Pre-Research Company
                  </button>
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '4px', fontSize: '0.75rem', color: 'var(--accent-emerald)', background: 'rgba(16,185,129,0.05)', border: '1px solid rgba(16,185,129,0.2)', padding: '8px', borderRadius: '6px' }}>
                    <CheckCircle size={12} /> Researched
                  </div>
                )}

                <button 
                  className="btn-card primary"
                  onClick={() => handleQuickDraft(p)}
                >
                  <FileText size={12} /> Personalized Draft
                </button>
              </div>

              <div className="prospect-card-actions full-run-grid">
                <button 
                  className="btn-card accent-run"
                  onClick={() => triggerFullRun(p)}
                >
                  ⚡ Execute Full Run Automation
                </button>
              </div>
            </div>
          ))}

          {filteredProspects.length === 0 && (
            <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: '50px 0', color: 'var(--text-muted)' }}>
              No prospects matching selected region or criteria. Try modifying your search.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
