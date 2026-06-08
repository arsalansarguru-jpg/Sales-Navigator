import {
  FolderMinus,
  Send,
  Clock,
  MessageSquare,
  Calendar,
  FileCheck,
  Archive,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import { getNextAction } from '../data';
import { dispatchWebhook } from '../webhooks';

const STAGES = [
  { id: 1, name: 'Not contacted', icon: FolderMinus, colorClass: 'col-1' },
  { id: 2, name: 'First email sent', icon: Send, colorClass: 'col-2' },
  { id: 3, name: 'Follow-up in progress', icon: Clock, colorClass: 'col-3' },
  { id: 4, name: 'Replied', icon: MessageSquare, colorClass: 'col-4' },
  { id: 5, name: 'Call booked', icon: Calendar, colorClass: 'col-5' },
  { id: 6, name: 'Proposal sent', icon: FileCheck, colorClass: 'col-6' },
  { id: 7, name: 'Closed / Not a fit', icon: Archive, colorClass: 'col-7' },
];

export default function PipelineNotion({ prospects, setProspects, setActiveTab }) {
  const moveProspect = async (id, nextStage) => {
    const prospect = prospects.find(p => p.id === id);
    if (!prospect) return;

    setProspects(prev => prev.map(p => p.id === id ? { ...p, status: nextStage } : p));

    const stageName = STAGES.find(s => s.id === nextStage)?.name || 'Unknown';
    await dispatchWebhook('leadExport', {
      event: 'pipeline_stage_update',
      data: {
        id: prospect.id,
        name: prospect.name,
        email: prospect.email,
        company: prospect.company,
        country: prospect.country,
        previousStatus: prospect.status,
        status: nextStage,
        stageName,
      },
    });
  };

  const getStageProspects = (stageId) => prospects.filter(p => p.status === stageId);

  const handleActionClick = (prospect) => {
    if (prospect.status === 1) {
      setActiveTab('apollo');
    } else if (prospect.status === 2 || prospect.status === 3) {
      setActiveTab('outlook');
    } else if (prospect.status === 4 || prospect.status === 5) {
      setActiveTab('zoom');
    }
  };

  return (
    <div className="dashboard-view">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: '700' }}>Notion Sales Pipeline</h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            Real-time synchronization of lead progression across the 7 pipeline funnel stages.
          </p>
        </div>
        <div className="header-status-badge" style={{ background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.15)', color: 'var(--accent-emerald)' }}>
          <TrendingUp size={12} color="var(--accent-emerald)" />
          <span>Notion CRM Sync: Active</span>
        </div>
      </div>

      <div className="pipeline-scroll-container">
        <div className="pipeline-board">
          {STAGES.map(stage => {
            const ColumnIcon = stage.icon;
            const stageLeads = getStageProspects(stage.id);

            return (
              <div key={stage.id} className="pipeline-column">
                <div className="pipeline-col-header">
                  <div className="pipeline-col-title">
                    <span className={`col-header-dot ${stage.colorClass}`}></span>
                    <ColumnIcon size={14} style={{ color: 'var(--text-muted)' }} />
                    <span style={{ fontSize: '0.75rem' }}>{stage.name}</span>
                  </div>
                  <span className="pipeline-col-count">{stageLeads.length}</span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', flex: 1, minHeight: '300px' }}>
                  {stageLeads.map(p => (
                    <div
                      key={p.id}
                      className={`pipeline-card ${p.zoomMeeting || p.outreach ? 'active-run-card' : ''}`}
                      onClick={() => handleActionClick(p)}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div className="pipeline-card-name">{p.name}</div>
                        <span className={`badge-country ${p.country.toLowerCase().replace(' ', '-')}`} style={{ fontSize: '0.55rem', padding: '1px 5px' }}>
                          {p.country}
                        </span>
                      </div>
                      <div className="pipeline-card-company">{p.company}</div>

                      <div style={{ background: 'rgba(0,0,0,0.15)', borderRadius: '4px', padding: '6px 8px', marginTop: '10px', fontSize: '0.65rem', color: 'var(--text-muted)', borderLeft: '2px solid var(--primary)' }}>
                        <span style={{ color: 'var(--primary)', fontWeight: '700' }}>NEXT:</span> {getNextAction(p, p.status).replace('Next Action: ', '')}
                      </div>

                      <div className="pipeline-card-meta">
                        <span className="pipeline-card-country">{p.role}</span>
                        {stage.id < 7 ? (
                          <button
                            className="pipeline-card-action-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              moveProspect(p.id, stage.id + 1);
                            }}
                            title="Move to next stage"
                          >
                            <span>Move</span>
                            <ArrowRight size={10} />
                          </button>
                        ) : (
                          <span style={{ color: 'var(--text-dark)' }}>Archived</span>
                        )}
                      </div>
                    </div>
                  ))}

                  {stageLeads.length === 0 && (
                    <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-dark)', fontSize: '0.75rem', border: '1px dashed rgba(255,255,255,0.02)', borderRadius: '8px', minHeight: '150px' }}>
                      Drag or sync here
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
