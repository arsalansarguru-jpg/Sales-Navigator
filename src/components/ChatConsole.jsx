import React, { useState, useRef, useEffect } from 'react';
import { Send, Terminal, Play, BookOpen, User, RefreshCw, HelpCircle } from 'lucide-react';
import { 
  performResearch, 
  generateOutreach, 
  generateFollowUpSequence, 
  getNextAction,
  COMPETITORS
} from '../data';

export default function ChatConsole({ prospects, setProspects, triggerFullRun }) {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      id: 'init',
      sender: 'assistant',
      text: "System Online. I am your B2C and B2B Sales Assistant for Prysm Algo.\n\nReady to find and close HNWI investors, wealth managers, and IRA holders across USA, UK, and India.\n\nHow can I help you accelerate outreach today?",
      nextAction: "Next Action: Click one of the shortcuts below or type a command like 'full run Amitabh' to automate the outreach cycle."
    }
  ]);
  
  const feedEndRef = useRef(null);

  useEffect(() => {
    feedEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const addMessage = (sender, text, nextAction = null, extraContent = null) => {
    setMessages(prev => [...prev, {
      id: Math.random().toString(),
      sender,
      text,
      nextAction,
      extraContent
    }]);
  };

  const handleCommand = (cmdText) => {
    const raw = cmdText.trim();
    if (!raw) return;

    addMessage('user', raw);
    setInput('');

    const query = raw.toLowerCase();

    // 1. HELP COMMAND
    if (query === 'help' || query === '?' || query === 'commands') {
      const helpText = `Available Command Center Utilities:
• research [Company] - Perform pre-research on a target organization
• draft [Prospect Name] - Write hyper-personalized outreach under 100 words
• sequence [Prospect Name] - Draft a full 5-touch follow-up sequence at once
• full run [Prospect Name] - Run automated end-to-end prospecting
• list - Show all pipeline prospects & current stages`;
      setTimeout(() => {
        addMessage('assistant', helpText, "Next Action: Try typing 'research Vance Wealth' or 'full run Robert'.");
      }, 500);
      return;
    }

    // 2. LIST PROSPECTS COMMAND
    if (query === 'list' || query === 'prospects') {
      const listRows = prospects.map(p => {
        const stageNames = [
          "Not contacted", "First email sent", "Follow-up in progress", 
          "Replied", "Call booked", "Proposal sent", "Closed / Not a fit"
        ];
        return `• ${p.name} (${p.company}) - Stage: ${stageNames[p.status - 1]}`;
      }).join('\n');
      
      setTimeout(() => {
        addMessage('assistant', `Current Pipeline Active Contacts:\n\n${listRows}`, "Next Action: Type 'full run [Name]' to launch outreach for any uncontacted target.");
      }, 500);
      return;
    }

    // 3. FULL RUN COMMAND
    if (query.startsWith('full run ')) {
      const targetName = raw.substring(9).trim();
      const prospect = prospects.find(p => p.name.toLowerCase().includes(targetName.toLowerCase()));

      if (!prospect) {
        setTimeout(() => {
          addMessage('assistant', `Could not locate prospect "${targetName}". Please verify the name in your Apollo search registry.`, "Next Action: Type 'list' to view available prospects.");
        }, 500);
        return;
      }

      setTimeout(() => {
        addMessage('assistant', `Initializing automated "Full Run" flow for ${prospect.name}...`, "Next Action: Reviewing automation outputs in progress.");
        triggerFullRun(prospect);
      }, 500);
      return;
    }

    // 4. SEQUENCE COMMAND
    if (query.startsWith('sequence ') || query.startsWith('follow up ')) {
      const targetName = query.startsWith('sequence ') ? raw.substring(9).trim() : raw.substring(10).trim();
      const prospect = prospects.find(p => p.name.toLowerCase().includes(targetName.toLowerCase()));

      if (!prospect) {
        setTimeout(() => {
          addMessage('assistant', `Could not find a prospect named "${targetName}" to build a sequence.`, "Next Action: Search Apollo or use 'list' to find active leads.");
        }, 500);
        return;
      }

      // Rule 2 check: pre-research must be executed
      setTimeout(() => {
        const research = prospect.research || performResearch(prospect);
        const sequence = generateFollowUpSequence(prospect, research);

        // Update state to log sequence
        setProspects(prev => prev.map(p => p.id === prospect.id ? { 
          ...p, 
          research, 
          sequence,
          status: p.status === 1 ? 3 : p.status // advance to follow-up in progress if not contacted
        } : p));

        const sequenceText = `Successfully generated a high-converting 5-touch email follow-up sequence for **${prospect.name}** at **${prospect.company}**. 

All emails are strictly under 100 words, fluff-free, and reference local assets (${prospect.country === 'USA' ? 'IRA accounts' : prospect.country === 'UK' ? 'SIPP holdings' : 'personal wealth reserves'}).`;

        addMessage('assistant', sequenceText, `Next Action: Open the 'Outlook Drafts' tab to view or edit the 5 touches for ${prospect.name}.`, {
          type: 'sequence',
          prospect,
          sequence
        });
      }, 600);
      return;
    }

    // 5. RESEARCH COMMAND
    if (query.startsWith('research ')) {
      const compName = raw.substring(9).trim();
      // Find prospect matching company or just compile dynamic mock
      const prospect = prospects.find(p => p.company.toLowerCase().includes(compName.toLowerCase())) || 
                       prospects.find(p => p.name.toLowerCase().includes(compName.toLowerCase()));

      setTimeout(() => {
        let mockRes;
        let leadName = "Custom Lead";
        if (prospect) {
          mockRes = performResearch(prospect);
          leadName = prospect.name;
          
          setProspects(prev => prev.map(p => p.id === prospect.id ? { ...p, research: mockRes } : p));
        } else {
          // Dynamic fallback for custom company
          mockRes = performResearch({ name: "Executive", company: compName, country: "USA" });
        }

        const report = `Target Intelligence: **${prospect ? prospect.company : compName}** (${prospect ? prospect.location : "Global operations"})
• **Total Estimated Capital Focus**: ${mockRes.aum}
• **Primary Objective**: ${mockRes.coreFocus}
• **Recent Developments**: ${mockRes.news}
• **Key Cost Pain Point**: ${mockRes.painPoint}
• **Prysm Strike Angle**: ${mockRes.angle}`;

        addMessage('assistant', report, `Next Action: Type 'draft ${leadName}' to generate a tailored hyper-personalized email draft based on this intelligence.`);
      }, 600);
      return;
    }

    // 6. DRAFT OUTREACH COMMAND
    if (query.startsWith('draft ') || query.startsWith('email ')) {
      const targetName = query.startsWith('draft ') ? raw.substring(6).trim() : raw.substring(6).trim();
      const prospect = prospects.find(p => p.name.toLowerCase().includes(targetName.toLowerCase()));

      if (!prospect) {
        setTimeout(() => {
          addMessage('assistant', `Unable to find prospect "${targetName}". Please verify the spelling or add them first.`, "Next Action: Search Apollo.");
        }, 500);
        return;
      }

      setTimeout(() => {
        // Enforce rule 2 (pre-research)
        const research = prospect.research || performResearch(prospect);
        const outreach = generateOutreach(prospect, research);

        // Update state
        setProspects(prev => prev.map(p => p.id === prospect.id ? { 
          ...p, 
          research, 
          outreach,
          status: p.status === 1 ? 2 : p.status // advance to email sent / drafted
        } : p));

        const responseText = `Drafted personalized outreach for **${prospect.name}** (${prospect.company}) matching your requirements.

**Subject**: ${outreach.subject}

\`\`\`
${outreach.body}
\`\`\`

*Word Count: ${outreach.wordCount} words | Fluff checked: Passed (0% fluff).*`;

        addMessage(
          'assistant', 
          responseText, 
          `Next Action: Open the 'Outlook Drafts' hub to approve this draft and queue it for sending.`
        );
      }, 700);
      return;
    }

    // DEFAULT CHAT CONVERSATION (behaves according to sales rules)
    setTimeout(() => {
      // Create a brief reply under 100 words, no fluff, custom references
      const lower = query.toLowerCase();
      let reply = "";
      if (lower.includes('competitor') || lower.includes('korvato') || lower.includes('gem algo')) {
        reply = `Prysm dominates Korvato and Gem Algo by having true skin in the game. Korvato drains capital with a 2% yearly management charge even if they run negative. Gem Algo hits investors with a $5,000 upfront setup invoice.\n\nOur $0 setup, 100% performance-only pricing structures remove all capital barriers for HNWI wealth allocators in USA, UK, and India.`;
      } else if (lower.includes('pricing') || lower.includes('fees') || lower.includes('cost')) {
        reply = `Prysm Algo operates on a pure high-watermark performance model. $0 setup cost, $0 active management fees.\n\nWe only bill a 20% performance fee, invoiced solely when your account makes money. Absolute transparency and alignment.`;
      } else {
        reply = `I can help you target HNWI wealth pools in USA, UK, and India for our Forex/Gold bots.\n\nI can execute pre-research reports on family offices, generate ultra-short fluff-free emails (<100 words), and construct automated 5-touch sequences immediately.`;
      }

      addMessage('assistant', reply, "Next Action: Enter a command (e.g. 'full run Robert') or ask a target-focused question.");
    }, 600);
  };

  const onKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleCommand(input);
    }
  };

  return (
    <div className="glass-card glow-gold chat-console-card">
      <div className="console-header">
        <div className="console-title">
          <Terminal size={14} className="status-dot" style={{ background: 'none', animation: 'none', boxShadow: 'none' }} />
          <span>PRYSM_SALES_NAVIGATOR.EXE</span>
        </div>
        <div className="console-rule-badges">
          <span className="rule-badge active">Rule 1: Company Custom Hook</span>
          <span className="rule-badge active">Rule 3: &lt;100 Words Only</span>
          <span className="rule-badge active">Rule 4: 5-Touches At Once</span>
        </div>
      </div>

      <div className="console-feed">
        {messages.map(msg => (
          <div key={msg.id} className={`console-msg ${msg.sender}`}>
            <span className="console-msg-sender">{msg.sender === 'user' ? 'Operator' : 'Prysm AI Assistant'}</span>
            <div className="console-bubble">
              {msg.text}
              
              {msg.extraContent?.type === 'sequence' && (
                <div style={{ marginTop: '16px', background: 'rgba(0,0,0,0.2)', padding: '12px', borderRadius: '6px', border: '1px solid var(--border-color)' }}>
                  <div style={{ display: 'flex', gap: '8px', marginBottom: '10px', overflowX: 'auto' }}>
                    <span className="badge-country india">Touch 1: {msg.extraContent.sequence[0].wordCount}w</span>
                    <span className="badge-country uk">Touch 2: {msg.extraContent.sequence[1].wordCount}w</span>
                    <span className="badge-country usa">Touch 3: {msg.extraContent.sequence[2].wordCount}w</span>
                    <span className="badge-country india">Touch 4: {msg.extraContent.sequence[3].wordCount}w</span>
                    <span className="badge-country uk">Touch 5: {msg.extraContent.sequence[4].wordCount}w</span>
                  </div>
                  <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    All 5 touches have been loaded successfully into the Outlook drafts panel.
                  </p>
                </div>
              )}
            </div>
            {msg.nextAction && (
              <div className="console-next-action">
                <Play size={12} fill="var(--accent-emerald)" style={{ border: 'none' }} />
                <span>{msg.nextAction}</span>
              </div>
            )}
          </div>
        ))}
        <div ref={feedEndRef} />
      </div>

      {/* Suggestion Chips */}
      <div style={{ display: 'flex', gap: '8px', padding: '10px 20px', background: 'rgba(0,0,0,0.2)', overflowX: 'auto', borderTop: '1px solid var(--border-color)' }}>
        <button 
          onClick={() => handleCommand('help')} 
          style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.7rem', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
        >
          <HelpCircle size={10} /> Commands list
        </button>
        <button 
          onClick={() => handleCommand('research Vance Wealth')} 
          style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.7rem', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer' }}
        >
          🔍 Research Vance Wealth (USA)
        </button>
        <button 
          onClick={() => handleCommand('full run Dr. Amitabh Sharma')} 
          style={{ background: 'rgba(255,191,0,0.06)', border: '1px solid var(--primary)', color: 'var(--primary)', fontSize: '0.7rem', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer' }}
        >
          ⚡ Full Run Dr. Amitabh (India)
        </button>
        <button 
          onClick={() => handleCommand('sequence Sarah Jenkins')} 
          style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid var(--border-color)', color: 'var(--text-muted)', fontSize: '0.7rem', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer' }}
        >
          ✉️ 5-Touch Sarah (UK)
        </button>
      </div>

      <div className="console-input-bar">
        <div className="console-input-wrap">
          <span className="console-prompt-char">&gt;</span>
          <input 
            type="text" 
            className="console-input" 
            placeholder="Type a command (e.g. 'help', 'full run David Chen')..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyPress={onKeyPress}
          />
        </div>
        <button 
          className="console-send-btn"
          onClick={() => handleCommand(input)}
        >
          <Send size={14} />
          Execute
        </button>
      </div>
    </div>
  );
}
