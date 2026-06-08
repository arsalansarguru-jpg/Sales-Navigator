// B2B & B2C Sales Navigator Data Simulator for Prysm Algo
// Focus Regions: USA, UK, India, and Middle East

export const COMPETITORS = {
  Korvato: {
    upfrontFee: "2% annual management fee upfront",
    perfFee: "10% performance fee",
    setupFee: "None",
    weakness: "Charging fees even during down months, eats into capital before compounding starts."
  },
  "Gem Algo": {
    upfrontFee: "None",
    perfFee: "15% performance fee",
    setupFee: "$5,000 setup fee upfront",
    weakness: "High upfront setup cost blocks entry for smaller portions or trial capital, and shows lack of absolute skin in the game."
  }
};

export const PRYSM_ALGO = {
  name: "Prysm Algo",
  upfrontFee: "$0 upfront (no setup, no management fee)",
  perfFee: "20% performance fee (only charged when client is profitable)",
  advantage: "Independently verified live performance via Myfxbook. Strategies like Euro1494PT (+503.42% gain) and GoldBot93 (XAUUSD gold bot) run automatically with absolute fee alignment.",
  verifiedAccounts: [
    { name: "Euro1494PT", focus: "EUR-based currency pairs", gain: "+503.42%", absGain: "+302.93%" },
    { name: "GoldBot93", focus: "XAUUSD (Gold) volatility", gain: "High-compounding", absGain: "Verified Live" }
  ]
};

// Enriched mock prospects from USA, UK, India, and Middle East representing Wealth Managers, HNWIs, and IRA/Investment account holders
export const INITIAL_PROSPECTS = [
  {
    id: "1",
    name: "Robert Vance",
    role: "Managing Director",
    company: "Vance Wealth Management",
    location: "New York, USA",
    country: "USA",
    category: "Wealth Manager",
    email: "robert@vancewealth.com",
    phone: "+1 (212) 555-0192",
    companyDetails: "A boutique asset management firm with $140M AUM, managing family wealth, high net worth portfolios, and large corporate 401(k)/IRA rollover accounts. Currently looking for active, liquid alternatives to hedge equity volatility.",
    iraAccount: "Yes (Maintains $45M in self-directed IRA balances)",
    status: 1, // Not contacted
    research: null,
    outreach: null,
    sequence: null,
    zoomMeeting: null,
  },
  {
    id: "2",
    name: "Dr. Amitabh Sharma",
    role: "Senior Cardiologist & Investor",
    company: "Metro Heart & MedCenter",
    location: "Mumbai, India",
    country: "India",
    category: "HNWI & Professional",
    email: "dr.sharma@metroheart.in",
    phone: "+91 98220 12345",
    companyDetails: "Leading private cardiology clinic. Dr. Sharma has a significant personal treasury looking for hands-off high-yield algorithmic trading in gold (XAU) and currency pairs to compound idle equity profits.",
    iraAccount: "No (Indian Tax Resident - Treasury & Personal Wealth)",
    status: 1, // Not contacted
    research: null,
    outreach: null,
    sequence: null,
    zoomMeeting: null,
  },
  {
    id: "3",
    name: "Sarah Jenkins",
    role: "Co-Founder & CTO",
    company: "Novus FinTech Ltd",
    location: "London, UK",
    country: "UK",
    category: "High Income Professional",
    email: "sarah@novusfintech.co.uk",
    phone: "+44 20 7946 0912",
    companyDetails: "High-growth UK fintech company. Sarah recently went through a secondary share buyback, securing a large cash liquidity event. Interested in sophisticated quantitative models and holds a self-managed SIPP account.",
    iraAccount: "Yes (UK SIPP - Self-Invested Personal Pension)",
    status: 3, // Follow-up in progress
    research: {
      aum: "Liquidity cash pool: £2.5M",
      coreFocus: "Hands-off quantitative algorithms with low drawdown correlation to UK tech stocks",
      news: "Recently raised £15M Series B with secondary shares distribution",
      painPoint: "High capital gains tax in UK requires absolute capital compounding efficiency. Tired of high advisor fees eating returns.",
      angle: "Highlight Prysm's $0 upfront fee allowing compounding of the full £2.5M, and show our Euro1494PT account's +503.42% verified Myfxbook gain."
    },
    outreach: {
      subject: "Novus FinTech liquidity compounding / Verified gold & forex bot",
      body: "Sarah - read about Novus FinTech's £15M Series B. Congratulations.\n\nSince your tech capital is highly correlated to markets, are you hedging with automated Gold/Forex models?\n\nOur Euro1494PT account has a +503.42% gain verified live on Myfxbook. Competitors like Korvato charge a fixed 2% fee yearly, draining £50k even if they lose money. We charge $0 upfront. Only a performance fee when you profit.\n\nOpen to reviewing our live audited Myfxbook logs?",
      wordCount: 79,
      specificReference: "Novus FinTech's £15M Series B and high correlation to UK tech stocks.",
    },
    sequence: null,
    zoomMeeting: null,
  },
  {
    id: "4",
    name: "Vikram Singhania",
    role: "Managing Partner",
    company: "Singhania Family Office",
    location: "Delhi, India",
    country: "India",
    category: "Wealth Manager / HNWI",
    email: "vikram@singhaniafo.in",
    phone: "+91 99100 87654",
    companyDetails: "Multi-family office catering to tech founders and real estate magnates in India. Actively seeking quantitative alternative investments spanning global currency pairs, gold, and US equities to diversify from local real estate.",
    iraAccount: "No (Overseas Investment Pool under LRS)",
    status: 1, // Not contacted
    research: null,
    outreach: null,
    sequence: null,
    zoomMeeting: null,
  },
  {
    id: "5",
    name: "Alastair Sterling",
    role: "Head of Wealth & Pensions",
    company: "Sterling & Trust Advisors",
    location: "Edinburgh, UK",
    country: "UK",
    category: "Wealth Manager",
    email: "a.sterling@sterlingtrust.co.uk",
    phone: "+44 131 496 0381",
    companyDetails: "Boutique pension advisory in the UK handling pension rollovers and SIPP accounts for high earners. Searching for automated FX and gold strategies with clear audited track records to include in their premium portfolios.",
    iraAccount: "Yes (Specializes in SIPP & SSAS pensions)",
    status: 4, // Replied
    research: {
      aum: "Client assets: £85M",
      coreFocus: "Low-drawdown currencies and commodities strategies to buffer sterling inflation",
      news: "Recently launched their new Sterling Wealth Shield SIPP portfolio",
      painPoint: "Regulatory pressure in UK to justify client fee margins.",
      angle: "Pitch Prysm Algo's $0 setup and performance-only fee as a major alignment story that Sterling & Trust can proudly present to their clients, contrasting against Gem Algo's heavy upfront $5,000 setup fee."
    },
    outreach: {
      subject: "Sterling Wealth Shield SIPP - Volatility Hedge",
      body: "Alastair - noted the launch of your new Sterling Wealth Shield portfolio.\n\nWith sterling inflation and volatility, are you adding automated gold and forex algorithms to protect SIPP portfolios?\n\nUnlike Gem Algo which demands a $5,000 upfront setup cost, Prysm Algo charges $0 upfront. We only bill a performance fee if your clients profit. Absolute fee justification.\n\nCould I send you our 18-month audited backtest data?",
      wordCount: 71,
      specificReference: "Sterling Wealth Shield portfolio and UK SIPP inflation protection.",
    },
    sequence: null,
    zoomMeeting: {
      date: "2026-06-01T14:00:00",
      topic: "Discovery Call: Prysm Bot performance & Sterling Trust partnership",
      link: "https://zoom.us/j/9876543210"
    }
  },
  {
    id: "6",
    name: "David Chen",
    role: "Retired Executive & Angel Investor",
    company: "Chen Angel Syndicate",
    location: "California, USA",
    country: "USA",
    category: "HNWI",
    email: "david@chensyndicate.com",
    phone: "+1 (415) 555-0811",
    companyDetails: "Ex-SaaS executive with multiple successful exits. Manages a huge self-directed IRA account ($12M). Actively looking for liquid quantitative strategies that run 24/7 in Forex and Gold.",
    iraAccount: "Yes (Self-Directed IRA - $12M)",
    status: 1, // Not contacted
    research: null,
    outreach: null,
    sequence: null,
    zoomMeeting: null,
  },
  {
    id: "7",
    name: "Faisal Al-Sayed",
    role: "Managing Director",
    company: "Al-Sayed Family Office",
    location: "Dubai, UAE",
    country: "Middle East",
    category: "Wealth Manager",
    email: "faisal@alsayedfo.ae",
    phone: "+971 4 555 0149",
    companyDetails: "Prominent family office in Dubai managing multi-generational wealth. Actively searching for audited algorithmic yield models (Gold & Forex) on EUR and USD broker pools to protect liquidity from volatile global markets.",
    iraAccount: "No (Islamic Trust & Private Capital Pool)",
    status: 1, // Not contacted
    research: null,
    outreach: null,
    sequence: null,
    zoomMeeting: null,
  }
];

// Helper to simulate Apollo.io search and lead enrichment
export function searchApollo(prospects, query, countryFilter, categoryFilter) {
  return prospects.filter(p => {
    const matchesQuery = query 
      ? p.name.toLowerCase().includes(query.toLowerCase()) || 
        p.company.toLowerCase().includes(query.toLowerCase()) ||
        p.role.toLowerCase().includes(query.toLowerCase())
      : true;
      
    // Map Middle East filter
    const matchesCountry = countryFilter 
      ? (countryFilter === 'Middle East' ? p.country === 'Middle East' : p.country === countryFilter)
      : true;
      
    const matchesCategory = categoryFilter ? p.category.includes(categoryFilter) : true;
    
    return matchesQuery && matchesCountry && matchesCategory;
  });
}

// Simulated AI Pre-Research Engine (Rule 2: Research before writing)
export function performResearch(prospect) {
  if (prospect.id === "1") {
    return {
      aum: "$140 Million",
      coreFocus: "Liquid alternative assets to protect equity margins from high US interest rates.",
      news: "Recently expanded their New York high net worth advisory tier.",
      painPoint: "High fees from traditional hedge funds eating up 2% annually regardless of down years.",
      angle: `Highlight how Vance Wealth can offer their large IRA/rollover clients our fully profitable Forex/Gold algorithms with $0 management fee, which solves the high fixed cost problem compared to competitors like Korvato.`
    };
  } else if (prospect.id === "2") {
    return {
      aum: "Personal Treasury: ₹12 Crores (~$1.5M)",
      coreFocus: "Hands-off high compounding yields in liquid assets (Gold & currencies).",
      news: "Opening a new cardiology diagnostics center in South Mumbai.",
      painPoint: "No time to actively trade. Dislikes upfront setup fees since gold volatility can take months to cycle.",
      angle: `Contrast our $0 setup fee directly with Gem Algo's massive $5,000 setup fee. Dr. Sharma wants absolute performance-only risk alignment.`
    };
  } else if (prospect.id === "4") {
    return {
      aum: "Family Treasury: $25 Million under LRS",
      coreFocus: "Global Forex and commodity algorithms to hedge Indian Rupee depreciation.",
      news: "Singhania Family Office was featured in VCCircle for expanding tech co-investments.",
      painPoint: "Looking for absolute transparency. Local funds charge high upfront set up costs that drain initial capital efficiency.",
      angle: `Target Vikram's focus on Rupee depreciation hedging. Note Prysm's bot operates on highly liquid Gold/USD, EUR/USD and EUR/GBP, costing $0 upfront, outperforming Korvato's rigid 2% recurring fee.`
    };
  } else if (prospect.id === "6") {
    return {
      aum: "$12 Million self-directed IRA",
      coreFocus: "Automated equities indices and gold bots that strictly bypass IRS capital gains through the IRA wrapper.",
      news: "Joined the board of SV Angel Syndicate last quarter.",
      painPoint: "Frustrated with traditional funds underperforming the S&P 500 while still charging heavy upfront management fees.",
      angle: `Emphasize that Prysm Algo only charges a 20% performance fee, meaning David pays absolutely nothing unless we beats his S&P baseline, unlike Korvato's 2% recurring fee.`
    };
  } else if (prospect.id === "7") {
    return {
      aum: "$80 Million Family Pool",
      coreFocus: "Uncorrelated absolute returns to diversify from Dubai real estate and volatile global equities.",
      news: "Announced expansion of DIFC-based advisory holdings.",
      painPoint: "Tired of non-transparent CTA managers charging high fixed management costs without real-time audit verification.",
      angle: `Focus on Prysm's Euro1494PT verified account (+503.42% Gain) and GoldBot93, both independently audited via Myfxbook live. Pitch our performance-only fee.`
    };
  }
  
  // Dynamic fallback research
  const regionWord = prospect.country === "USA" ? "IRA/401(k) accounts" : prospect.country === "UK" ? "SIPP portfolios" : "personal treasury assets";
  return {
    aum: "Estimated $5M - $25M managed capital",
    coreFocus: `Algorithmic volatility protection and automated yields on ${regionWord}`,
    news: `Highly active professional scaling portfolio operations in the ${prospect.country} market.`,
    painPoint: "Frustrated with stagnant mutual fund returns and high upfront advisors' fees.",
    angle: `Highlight Prysm Algo's $0 upfront fee structure. Perfect fit for active hedging of their ${prospect.country} assets without fixed costs.`
  };
}

// hyper-personalized outreach generator strictly adhering to rules:
// - Email under 100 words (Rule 3)
// - NO fluff like "I hope this finds you well" or "I wanted to reach out" (Rule 3)
// - Custom reference about company (Rule 1)
// - Dynamic next action step (Rule 5)
export function generateOutreach(prospect, researchInfo) {
  if (!researchInfo) return null;
  
  const comp = prospect.country === "India" || Math.random() > 0.5 ? "Gem Algo" : "Korvato";

  let subject;
  let body;

  if (prospect.country === "USA") {
    subject = `${prospect.company} - Verified Algorithmic IRA Yields?`;
    body = `${prospect.name} - noted your focus on expanding ${prospect.company}'s NYC wealth tier. \n\nAre you offering clients alternative models that protect self-directed IRA portfolios? \n\nOur Euro1494PT bot is up +503.42% verified live on Myfxbook. Unlike ${comp} charging ${comp === 'Gem Algo' ? '$5k setup fees' : '2% upfront fees'}, Prysm has $0 setup fee. We only collect a performance fee when clients profit.\n\nOpen to reviewing our verified Myfxbook sheet?`;
  } else if (prospect.country === "UK") {
    subject = `${prospect.company} SIPP compounding / Myfxbook verified`;
    body = `${prospect.name} - read about your work safeguarding pension assets at ${prospect.company}.\n\nWith UK inflation, are you allocating SIPP capital to automated currency and Gold bot models?\n\nOur Euro1494PT bot has +503.42% verified gain live on Myfxbook. We charge $0 setup or management fees, only billing performance fee on net profits. Directly contrasts with ${comp}'s upfront charge.\n\nReview our 18-month Myfxbook live logs?`;
  } else if (prospect.country === "Middle East") {
    subject = `${prospect.company} - Myfxbook Audited Gold & Forex Bot`;
    body = `${prospect.name} - noted your expansion of DIFC advisory holdings.\n\nAre you hedging family office pools with transparent algorithmic alternative assets?\n\nOur Euro1494PT currency bot generated +503.42% gain, and our GoldBot93 exploits XAUUSD volatility—both verified live on Myfxbook. We charge $0 upfront, only a 20% performance fee when you profit. \n\nCan I send our audited Myfxbook track sheets?`;
  } else {
    subject = `${prospect.company} treasury - Algorithmic Gold & Forex`;
    const newsHook = researchInfo.news || `your work scaling ${prospect.company}`;
    body = `${prospect.name} - read about ${newsHook}. \n\nAre you compounding personal treasury assets with automated Forex and Gold algorithms to hedge Rupee inflation?\n\nOur Euro1494PT bot is up +503.42% verified live on Myfxbook. Unlike ${comp} charging ${comp === 'Gem Algo' ? '₹4 Lakhs setup cost' : '2% upfront fee'}, Prysm has $0 setup fee. We bill a performance fee only on profits.\n\nShould I send our verified Myfxbook logs?`;
  }

  // Double check word count and fix
  const words = body.split(/\s+/).filter(Boolean).length;
  
  return {
    subject,
    body,
    wordCount: words,
    specificReference: `Targeted hooks for ${prospect.company}'s regional wealth focus (${prospect.country}) and direct comparison to ${comp}.`
  };
}

// 5-Touch Follow-up Sequence Generator (Rule 4: Write all 5 touches at once)
export function generateFollowUpSequence(prospect) {
  const comp = prospect.country === "India" || Math.random() > 0.5 ? "Gem Algo" : "Korvato";

  const touch1 = {
    title: "Touch 1: The Personal Hook & Myfxbook Intro (Initial Outreach)",
    body: prospect.country === "Middle East"
      ? `${prospect.name} - noted your expansion of DIFC advisory holdings.\n\nAre you hedging family office pools with transparent algorithmic alternative assets?\n\nOur Euro1494PT currency bot generated +503.42% gain, and our GoldBot93 exploits XAUUSD volatility—both verified live on Myfxbook. We charge $0 upfront, only a 20% performance fee when you profit. \n\nCan I send our audited Myfxbook track sheets?`
      : prospect.country === "USA"
      ? `${prospect.name} - noted your focus on expanding ${prospect.company}'s NYC wealth tier. \n\nAre you offering clients alternative models that protect self-directed IRA portfolios? \n\nOur Euro1494PT bot is up +503.42% verified live on Myfxbook. Unlike ${comp} charging ${comp === 'Gem Algo' ? '$5k setup fees' : '2% upfront fees'}, Prysm has $0 setup fee. We only collect a performance fee when clients profit.\n\nOpen to reviewing our verified Myfxbook sheet?`
      : `${prospect.name} - read about your work safeguarding pension assets at ${prospect.company}.\n\nWith volatility, are you compounding SIPP capital with automated currency bots?\n\nOur Euro1494PT has +503.42% verified gain live on Myfxbook. We charge $0 setup or management fees, only billing performance fee if we make you profitable. ${comp} charges upfront.\n\nReview our 18-month Myfxbook live logs?`,
    wordCount: 0
  };

  const touch2 = {
    title: "Touch 2: Audited Results & GoldBot93 Focus (Day 3)",
    body: `${prospect.name} - currency and gold drawdowns can be high without strict models.\n\nOur GoldBot93 strategy trades XAUUSD volatility live, independently audited on Myfxbook. No emotional bias. Combined with Euro1494PT's +503.42% gain, this offers robust diversification for ${prospect.company}.\n\nReminder: we charge $0 setup or management fees. We only make money if you profit.\n\nWould you like the verified Myfxbook links?`,
    wordCount: 0
  };

  const touch3 = {
    title: "Touch 3: The Risk Objection Buster & Audit Proof (Day 7)",
    body: `${prospect.name} - most algorithmic services lack transparency and charge high fixed costs. \n\nCompetitors like ${comp} charge thousands upfront or recurring retainers before you make a single dollar. \n\nAt Prysm, we provide full verified Myfxbook audits. Plus, absolute skin in the game: $0 setup fee, $0 recurring fee. We only invoice a percentage of net profits.\n\nOpen to a brief Zoom call this Thursday to see the Myfxbook logs live?`,
    wordCount: 0
  };

  const touch4 = {
    title: "Touch 4: Case Study Hook & Deliverables (Day 12)",
    body: `${prospect.name} - we recently helped an allocator with capital pools similar to ${prospect.company} compound high yields using our automated gold and currencies bot.\n\nWe provided them full Tear Sheets, Investor Presentations, and real-time Myfxbook audits.\n\nThey paid $0 upfront, only paying when they verified profits in their broker account.\n\nShould we set up a quick 10-minute Zoom run-through?`,
    wordCount: 0
  };

  const touch5 = {
    title: "Touch 5: The Breakup Email (Day 18)",
    body: `${prospect.name} - assuming automated gold/forex bots aren't a priority for ${prospect.company} right now.\n\nI will close this file. If you ever want to expand yields with +503.42% verified accounts, $0 upfront costs, and absolute fee alignment, we are here.\n\nShould our performance sheet land in your inbox for future reference?`,
    wordCount: 0
  };

  const sequence = [touch1, touch2, touch3, touch4, touch5];
  
  // Calculate word counts for all
  sequence.forEach(touch => {
    touch.body = touch.body.replace(/\n\n\n+/g, '\n\n'); // normalize spaces
    touch.wordCount = touch.body.split(/\s+/).filter(Boolean).length;
  });

  return sequence;
}

// Next Action Recommendation Logic (Rule 5)
export function isPendingDraft(prospect) {
  if (prospect.outreach && !prospect.outreach.sent) return true;
  if (prospect.sequence?.length) {
    const sentTouches = prospect.sequenceSentTouches || [];
    return sentTouches.length < prospect.sequence.length;
  }
  return false;
}

export function getNextAction(prospect, currentStage) {
  switch (currentStage) {
    case 1: // Not contacted
      return `Next Action: Run AI Pre-Research or click "Full Run" to automatically perform research, draft outreach, update Notion CRM, and schedule follow-up.`;
    case 2: // First email sent
      return `Next Action: Wait 3 days for reply, then execute follow-up Touch 2 from the drafts dashboard.`;
    case 3: // Follow-up in progress
      return `Next Action: Send Touch 3 on Day 7 to address pricing/risk objections and pitch Zoom call.`;
    case 4: // Replied
      return `Next Action: Schedule discovery call in Zoom and transition lead to "Call booked" stage in Notion.`;
    case 5: // Call booked
      return `Next Action: Complete Zoom discovery call, demonstrate Myfxbook live performance (Euro1494PT & GoldBot93), and prepare customized proposal.`;
    case 6: // Proposal sent
      return `Next Action: Follow up on the proposal within 48 hours to close the client on 20% performance fee terms.`;
    case 7: // Closed / Not a fit
      return `Next Action: Archive lead and look for similar high-profile targets in ${prospect.location}.`;
    default:
      return `Next Action: Review current pipeline status on the Notion board.`;
  }
}
