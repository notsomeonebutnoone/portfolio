// Shared portfolio content: the track pages and the homepage catalogue both read from here.
// Experience and education: resume1.pdf. Project details: public GitHub READMEs.
// Creator metrics are a resume snapshot, not a live social feed.
export const tracks = {
  "hardware": {
    "label": "Hardware & Systems Engineering",
    "title": "Engineer working across system validation, embedded control, and FPGA architecture.",
    "summary": "My work connects electronics, software, and technical operations: diagnosing integration issues, automating validation, and building systems with measurable timing behavior.",
    "resume": "resume.pdf",
    "profile": "profile-hardware.jpg",
    "profileAlt": "Chirag working at an electronics hardware bench",
    "badges": [
      "System integration & validation",
      "Python / TCL automation",
      "FPGA & embedded control"
    ],
    "metrics": [
      [
        "Verilog",
        "Order book architecture"
      ],
      [
        "CAN / MQTT",
        "Distributed communication"
      ],
      [
        "2024",
        "ECE graduation"
      ]
    ],
    "skills": [
      [
        "Hardware & control",
        [
          "Verilog",
          "FPGA Architecture",
          "Embedded Systems",
          "CAN",
          "MQTT",
          "Coordinate Mapping"
        ]
      ],
      [
        "Validation & analysis",
        [
          "System Validation",
          "Diagnostic Analysis",
          "Timing Constraints",
          "Report Parsing",
          "Manufacturing Validation",
          "Fault Tolerance"
        ]
      ],
      [
        "Programming",
        [
          "Python",
          "TCL",
          "C",
          "MATLAB",
          "Signal Filtering"
        ]
      ],
      [
        "Engineering workflows",
        [
          "Linux",
          "Git",
          "Deployment",
          "System Integration",
          "Technical Operations"
        ]
      ]
    ],
    "experience": [
      {
        "role": "Founder, Automation & Growth",
        "company": "Tenteron",
        "date": "2026 — Present",
        "bullets": [
          "Built tenteron.com, an AI automation studio developing workflow and agent systems for businesses.",
          "Architected n8n workflows connecting APIs, LLMs, webhooks, databases, lead pipelines, and internal tools.",
          "Own positioning, outbound GTM, customer discovery, technical sales, solution scoping, and implementation."
        ]
      },
      {
        "role": "Infrastructure & Systems Engineer",
        "company": "Rector Infrastructure",
        "date": "2025 — 2026",
        "bullets": [
          "Worked across system validation, deployment, technical operations, and hardware and software integration.",
          "Built Python utilities for diagnostic analysis and validation.",
          "Coordinated hardware, software, and operations teams to resolve integration issues."
        ]
      },
      {
        "role": "Hardware Systems Operations Analyst",
        "company": "External Consultant",
        "date": "Dec 2024 — Aug 2025",
        "bullets": [
          "Analyzed diagnostic logs, timing constraints, and validation reports to investigate performance and reliability.",
          "Built Python and TCL automation for report parsing and engineering analysis.",
          "Supported manufacturing validation."
        ]
      },
      {
        "role": "Software Engineer, Operations & Infrastructure",
        "company": "Bharat Earth Movers Ltd. (BEML)",
        "date": "Aug — Nov 2024",
        "bullets": [
          "Worked on Train Control and Monitoring Systems integrating distributed onboard railway subsystems.",
          "Engineered and validated CAN signalling modules.",
          "Supported integration, debugging, and fault tolerance testing."
        ]
      }
    ],
    "projects": [
      [
        "FPGA order book & trading simulator",
        "Designed a configurable Verilog order book and a Python simulation spanning market feeds, strategy, execution, market making, and fills. An educational pipeline for exploring latency.",
        "Verilog · Python · FPGA architecture",
        "https://github.com/notsomeonebutnoone/basic_hftsim_using_fpga"
      ],
      [
        "Statistical arboreal system",
        "A bird classification and control pipeline using mathematical image descriptors, density estimation, and probability models to drive ultrasonic actuation.",
        "Computer vision · Feature descriptors · Automated control",
        "https://github.com/notsomeonebutnoone/sift_bird_classification"
      ],
      [
        "Real-time control infrastructure",
        "A robotic hand control system combining physical coordinate mapping, Python signal filtering, and MQTT communication across distributed physical endpoints.",
        "Python · MQTT · Embedded control",
        "https://github.com/notsomeonebutnoone/mirror-hand"
      ]
    ]
  },
  "software": {
    "label": "Software & AI Automation",
    "title": "I build software products, developer tools, and AI automation workflows.",
    "summary": "At Tenteron, I turn business workflows into API and agent systems. My projects range from a browser PDF reader and a terminal media tool to productivity intelligence and incident investigation.",
    "resume": "resume.pdf",
    "profile": "profile-software.png",
    "profileAlt": "Chirag developing software at a dual-monitor workstation",
    "badges": [
      "React & product engineering",
      "Python & TypeScript",
      "n8n, APIs & AI agents"
    ],
    "metrics": [
      [
        "React",
        "Browser applications"
      ],
      [
        "n8n",
        "Business automation"
      ],
      [
        "Python",
        "Systems & data pipelines"
      ]
    ],
    "skills": [
      [
        "Programming",
        [
          "Python",
          "JavaScript",
          "TypeScript",
          "C",
          "MATLAB",
          "SQL"
        ]
      ],
      [
        "Web & developer tools",
        [
          "React",
          "Vite",
          "Tailwind CSS",
          "PDF.js",
          "IndexedDB",
          "Ink"
        ]
      ],
      [
        "Automation & AI",
        [
          "n8n",
          "LLM Workflows",
          "AI Agents",
          "APIs",
          "Webhooks",
          "Data Pipelines"
        ]
      ],
      [
        "Systems",
        [
          "Linux",
          "Git",
          "MQTT",
          "CAN",
          "System Integration",
          "Validation"
        ]
      ]
    ],
    "experience": [
      {
        "role": "Founder, Automation & Growth",
        "company": "Tenteron",
        "date": "2026 — Present",
        "bullets": [
          "Built tenteron.com, an AI automation studio developing workflow and agent systems for businesses.",
          "Architected n8n workflows connecting APIs, LLMs, webhooks, databases, lead pipelines, and internal tools.",
          "Own positioning, outbound GTM, customer discovery, technical sales, solution scoping, and implementation."
        ]
      },
      {
        "role": "GTM & Growth",
        "company": "Pump GTM (YC-backed)",
        "date": "2026 — Present",
        "bullets": [
          "Run prospect research, contextual outreach, community content, and founder-led distribution.",
          "Helped Supermemory acquire customers by identifying relevant buyers, qualifying needs, and tailoring outreach to public conversations.",
          "Develop Reddit posts, AMAs, and outbound guides; coordinate publishing and responses with the team.",
          "Published a startup feedback post that received 381 comments and engaged founders in discussions about their businesses."
        ]
      },
      {
        "role": "Infrastructure & Systems Engineer",
        "company": "Rector Infrastructure",
        "date": "2025 — 2026",
        "bullets": [
          "Worked across system validation, deployment, technical operations, and hardware and software integration.",
          "Built Python utilities for diagnostic analysis and validation.",
          "Coordinated hardware, software, and operations teams to resolve integration issues."
        ]
      },
      {
        "role": "Hardware Systems Operations Analyst",
        "company": "External Consultant",
        "date": "Dec 2024 — Aug 2025",
        "bullets": [
          "Analyzed diagnostic logs, timing constraints, and validation reports to investigate performance and reliability.",
          "Built Python and TCL automation for report parsing and engineering analysis.",
          "Supported manufacturing validation."
        ]
      },
      {
        "role": "Software Engineer, Operations & Infrastructure",
        "company": "Bharat Earth Movers Ltd. (BEML)",
        "date": "Aug — Nov 2024",
        "bullets": [
          "Worked on Train Control and Monitoring Systems integrating distributed onboard railway subsystems.",
          "Engineered and validated CAN signalling modules.",
          "Supported integration, debugging, and fault tolerance testing."
        ]
      }
    ],
    "projects": [
      [
        "Sentinel · Incident commander",
        "An incident investigation demo that gathers evidence across Slack, Vercel, GitHub, and Linear, applies rollback rules, and verifies recovery against a disposable checkout.",
        "TypeScript · AI agents · Incident workflows",
        "https://github.com/notsomeonebutnoone/lemma_test"
      ],
      [
        "Readimentary",
        "An RSVP speed reader with browser PDF parsing, adjustable reading speed, chapter navigation, progress tracking, and a persistent local library.",
        "React · Vite · PDF.js · IndexedDB",
        "https://readimentary.vercel.app"
      ],
      [
        "bonk-cli",
        "A terminal media downloader with quality selection, playlist support, and conversion to Premiere compatible H.264/AAC files. Built for creator and editing workflows.",
        "TypeScript · Ink · yt-dlp · FFmpeg",
        "https://github.com/notsomeonebutnoone/bonk-cli"
      ],
      [
        "Gigacatalyst · Reddit content workflows",
        "An n8n workflow system for demand research, content planning, drafting, engagement, and performance tracking, with human approval before posts and replies are published.",
        "n8n · PostgreSQL · LLMs · Slack",
        "https://github.com/notsomeonebutnoone/gigagtm"
      ],
      [
        "Reachout",
        "A public social profile leaderboard where bids determine ranked placement. Built hosted payment checkout and webhook transaction verification around paid profile visibility.",
        "Payment checkout · Webhooks · Product monetization",
        ""
      ],
      [
        "Sneaki · Productivity intelligence",
        "Captures application and window activity, categorizes it with LLMs, and turns activity streams into calendar events and time allocation metrics.",
        "Python · LLMs · Webhooks · Google Calendar",
        "https://github.com/notsomeonebutnoone/sneaki"
      ],
      [
        "FPGA order book & trading simulator",
        "Designed a configurable Verilog order book and a Python simulation spanning market feeds, strategy, execution, market making, and fills. An educational pipeline for exploring latency.",
        "Verilog · Python · FPGA architecture",
        "https://github.com/notsomeonebutnoone/basic_hftsim_using_fpga"
      ],
      [
        "Statistical arboreal system",
        "A bird classification and control pipeline using mathematical image descriptors, density estimation, and probability models to drive ultrasonic actuation.",
        "Computer vision · Feature descriptors · Automated control",
        "https://github.com/notsomeonebutnoone/sift_bird_classification"
      ],
      [
        "Real-time control infrastructure",
        "A robotic hand control system combining physical coordinate mapping, Python signal filtering, and MQTT communication across distributed physical endpoints.",
        "Python · MQTT · Embedded control",
        "https://github.com/notsomeonebutnoone/mirror-hand"
      ]
    ]
  },
  "analyst": {
    "label": "Growth · GTM · Automation",
    "title": "I connect technical products with the people who need them.",
    "summary": "At Pump GTM, I work on prospect research, contextual outreach, and community content. As the founder of Tenteron, I combine customer discovery and technical sales with hands-on AI automation.",
    "resume": "resume.pdf",
    "profile": "profile-analyst.png",
    "profileAlt": "Chirag analyzing growth charts and business performance",
    "badges": [
      "Prospect research & outbound",
      "Content & creator distribution",
      "AI automation & technical sales"
    ],
    "metrics": [
      [
        "381",
        "Comments on a startup feedback post"
      ],
      [
        "2.8M",
        "Views on one Instagram reel"
      ],
      [
        "~10K",
        "Instagram followers · résumé snapshot"
      ]
    ],
    "skills": [
      [
        "Growth & GTM",
        [
          "Prospect Research",
          "Lead Qualification",
          "Outbound",
          "Customer Discovery",
          "Technical Sales",
          "Product Positioning"
        ]
      ],
      [
        "Content & distribution",
        [
          "Reddit",
          "X",
          "Community Engagement",
          "Scriptwriting",
          "Video Editing",
          "Hooks & Storytelling"
        ]
      ],
      [
        "Automation & AI",
        [
          "n8n",
          "LLM Workflows",
          "AI Agents",
          "APIs",
          "Webhooks",
          "Data Pipelines"
        ]
      ],
      [
        "Analysis & operations",
        [
          "Python",
          "SQL",
          "Data Analysis",
          "Statistical Modeling",
          "System Validation",
          "Cross-functional Coordination"
        ]
      ]
    ],
    "experience": [
      {
        "role": "GTM & Growth",
        "company": "Pump GTM (YC-backed)",
        "date": "2026 — Present",
        "bullets": [
          "Run prospect research, contextual outreach, community content, and founder-led distribution.",
          "Helped Supermemory acquire customers by identifying relevant buyers, qualifying needs, and tailoring outreach to public conversations.",
          "Develop Reddit posts, AMAs, and outbound guides; coordinate publishing and responses with the team.",
          "Published a startup feedback post that received 381 comments and engaged founders in discussions about their businesses."
        ]
      },
      {
        "role": "Founder, Automation & Growth",
        "company": "Tenteron",
        "date": "2026 — Present",
        "bullets": [
          "Built tenteron.com, an AI automation studio developing workflow and agent systems for businesses.",
          "Architected n8n workflows connecting APIs, LLMs, webhooks, databases, lead pipelines, and internal tools.",
          "Own positioning, outbound GTM, customer discovery, technical sales, solution scoping, and implementation."
        ]
      },
      {
        "role": "Infrastructure & Systems Engineer",
        "company": "Rector Infrastructure",
        "date": "2025 — 2026",
        "bullets": [
          "Worked across system validation, deployment, technical operations, and hardware and software integration.",
          "Built Python utilities for diagnostic analysis and validation.",
          "Coordinated hardware, software, and operations teams to resolve integration issues."
        ]
      },
      {
        "role": "Hardware Systems Operations Analyst",
        "company": "External Consultant",
        "date": "Dec 2024 — Aug 2025",
        "bullets": [
          "Analyzed diagnostic logs, timing constraints, and validation reports to investigate performance and reliability.",
          "Built Python and TCL automation for report parsing and engineering analysis.",
          "Supported manufacturing validation."
        ]
      },
      {
        "role": "Software Engineer, Operations & Infrastructure",
        "company": "Bharat Earth Movers Ltd. (BEML)",
        "date": "Aug — Nov 2024",
        "bullets": [
          "Worked on Train Control and Monitoring Systems integrating distributed onboard railway subsystems.",
          "Engineered and validated CAN signalling modules.",
          "Supported integration, debugging, and fault tolerance testing."
        ]
      }
    ],
    "projects": [
      [
        "Tenteron · AI automation studio",
        "Founded an automation studio connecting business workflows, agent systems, and lead pipelines, from customer discovery and solution scoping through implementation.",
        "n8n · APIs · AI agents · Technical GTM",
        "https://tenteron.com"
      ],
      [
        "Gigacatalyst · Reddit content workflows",
        "An n8n workflow system for demand research, content planning, drafting, engagement, and performance tracking, with human approval before posts and replies are published.",
        "n8n · PostgreSQL · LLMs · Slack",
        "https://github.com/notsomeonebutnoone/gigagtm"
      ],
      [
        "Reachout",
        "A public social profile leaderboard where bids determine ranked placement. Built hosted payment checkout and webhook transaction verification around paid profile visibility.",
        "Payment checkout · Webhooks · Product monetization",
        ""
      ],
      [
        "Sneaki · Productivity intelligence",
        "Captures application and window activity, categorizes it with LLMs, and turns activity streams into calendar events and time allocation metrics.",
        "Python · LLMs · Webhooks · Google Calendar",
        "https://github.com/notsomeonebutnoone/sneaki"
      ]
    ]
  }
};
tracks.analyst.reports = [
      ['DefiLlama', 'Wholesale Dollars', 'A Funding-Structure Theory of Stablecoin Moats', 'A framework for judging stablecoin defensibility through holder composition and liquidity-graph depth—not market cap alone.', 'Stablecoins · DeFi · Market structure', 'defillama-report.pdf', 'defillama-logo.jpg'],
      ['KleePay', 'Product Intelligence & Candidate Impact Brief', 'KleePay × Developer Marketing', 'A product and market assessment of programmable Visa infrastructure for AI agents, competitive positioning, and developer-first growth.', 'Agentic payments · GTM · Product', 'kleepay-analysis.pdf', 'kleepay-logo.png'],
      ['3one4 Capital', 'Portfolio Intelligence & Candidate Impact Brief', '3one4 Capital × Investment Analysis', 'A sector-by-sector review of portfolio concentration, capital allocation, and opportunities across SaaS, deep tech, and industrial digitization.', 'Venture capital · Deep tech · Strategy', '3one4-capital-report.pdf', '3one4-capital-logo.png']
    ];
