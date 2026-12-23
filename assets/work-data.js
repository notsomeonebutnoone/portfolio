// One source for everything on the page. Content carried over from the
// old track pages (track.js); nothing here is new or estimated.
export const FILTERS = [
  ['all', 'All'],
  ['software', 'Software'],
  ['hardware', 'Hardware'],
  ['gtm', 'GTM & growth'],
  ['research', 'Research'],
  ['content', 'Content']
];

export const WORK = [
  { title: 'Tenteron', kind: 'Company', tags: ['gtm', 'software'], desc: 'AI automation studio I founded. Business workflows, agent systems and lead pipelines, from customer discovery and scoping through implementation.', tech: 'n8n · APIs · AI agents · Technical GTM', url: 'https://tenteron.com' },
  { title: 'Readimentary', kind: 'Product', tags: ['software'], desc: 'RSVP speed reader with browser PDF parsing, adjustable speed, chapter navigation, progress tracking and a local library.', tech: 'React · Vite · PDF.js · IndexedDB', url: 'https://readimentary.vercel.app' },
  { title: 'bonk-cli', kind: 'Tool', tags: ['software', 'content'], desc: 'Terminal media downloader with quality selection, playlists and conversion to Premiere-ready H.264/AAC. Built for editing workflows.', tech: 'TypeScript · Ink · yt-dlp · FFmpeg', url: 'https://github.com/notsomeonebutnoone/bonk-cli' },
  { title: 'Sentinel', kind: 'Agent', tags: ['software'], desc: 'Incident commander that gathers evidence across Slack, Vercel, GitHub and Linear, applies rollback rules and verifies recovery on a disposable checkout.', tech: 'TypeScript · AI agents · Incident workflows', url: 'https://github.com/notsomeonebutnoone/lemma_test' },
  { title: 'Gigacatalyst', kind: 'Workflow', tags: ['gtm', 'software', 'content'], desc: 'n8n system for Reddit demand research, content planning, drafting, engagement and tracking, with human approval before anything is posted.', tech: 'n8n · PostgreSQL · LLMs · Slack', url: 'https://github.com/notsomeonebutnoone/gigagtm' },
  { title: 'Sneaki', kind: 'Tool', tags: ['software'], desc: 'Captures app and window activity, categorises it with LLMs and turns it into calendar events and time allocation metrics.', tech: 'Python · LLMs · Webhooks · Google Calendar', url: 'https://github.com/notsomeonebutnoone/sneaki' },
  { title: 'Reachout', kind: 'Product', tags: ['software', 'gtm'], desc: 'Public social profile leaderboard where bids set ranked placement. Hosted checkout and webhook verification around paid visibility.', tech: 'Payment checkout · Webhooks · Monetisation', url: '' },
  { title: 'FPGA order book & trading simulator', kind: 'FPGA build', tags: ['hardware'], desc: 'Configurable Verilog order book with a Python simulation spanning market feeds, strategy, execution, market making and fills.', tech: 'Verilog · Python · FPGA architecture', url: 'https://github.com/notsomeonebutnoone/basic_hftsim_using_fpga' },
  { title: 'Statistical arboreal system', kind: 'Vision and control', tags: ['hardware'], desc: 'Bird classification and control pipeline using image descriptors, density estimation and probability models to drive ultrasonic actuation.', tech: 'Computer vision · Feature descriptors · Control', url: 'https://github.com/notsomeonebutnoone/sift_bird_classification' },
  { title: 'Real-time robotic hand control', kind: 'Robotics', tags: ['hardware'], desc: 'Robotic hand control combining physical coordinate mapping, Python signal filtering and MQTT across distributed endpoints.', tech: 'Python · MQTT · Embedded control', url: 'https://github.com/notsomeonebutnoone/mirror-hand' },
  { title: 'Wholesale Dollars', kind: 'Report · DefiLlama', tags: ['research'], desc: 'A funding-structure theory of stablecoin moats: judging defensibility through holder composition and liquidity-graph depth, not market cap alone.', tech: 'Stablecoins · DeFi · Market structure', url: '/defillama-report.pdf', download: true },
  { title: 'KleePay × Developer Marketing', kind: 'Report · KleePay', tags: ['research', 'gtm'], desc: 'Product and market assessment of programmable Visa infrastructure for AI agents, competitive positioning and developer-first growth.', tech: 'Agentic payments · GTM · Product', url: '/kleepay-analysis.pdf', download: true },
  { title: '3one4 Capital × Investment Analysis', kind: 'Report · 3one4 Capital', tags: ['research'], desc: 'Sector-by-sector review of portfolio concentration, capital allocation and opportunities across SaaS, deep tech and industrial digitisation.', tech: 'Venture capital · Deep tech · Strategy', url: '/3one4-capital-report.pdf', download: true },
  { title: 'Instagram reel, 2.8M views', kind: 'Reel', tags: ['content'], desc: 'My best-performing reel on @creyn1um, part of a creator account that reached about 10K followers.', tech: 'Scripting · Editing · Hooks', url: 'https://www.instagram.com/creyn1um/reel/DQ6oQb8kp49/' },
  { title: 'YouTube · @creyn1um', kind: 'Channel', tags: ['content'], desc: 'My channel for shorts, long-form videos and livestreams.', tech: 'Video · Livestreams', url: 'https://www.youtube.com/@creyn1um' }
];

export const EXPERIENCE = [
  { role: 'Founder, Automation & Growth', company: 'Tenteron', date: '2026 — Present', tags: ['gtm', 'software'], points: ['Built tenteron.com, an AI automation studio developing workflow and agent systems for businesses.', 'Architected n8n workflows connecting APIs, LLMs, webhooks, databases, lead pipelines and internal tools.', 'Own positioning, outbound, customer discovery, technical sales, scoping and implementation.'] },
  { role: 'GTM & Growth', company: 'Pump GTM (YC-backed)', date: '2026 — Present', tags: ['gtm', 'content'], points: ['Run prospect research, contextual outreach, community content and founder-led distribution.', 'Helped Supermemory acquire customers by finding relevant buyers, qualifying needs and tailoring outreach to public conversations.', 'Published a startup feedback post that drew 381 comments from founders.'] },
  { role: 'Infrastructure & Systems Engineer', company: 'Rector Infrastructure', date: '2025 — 2026', tags: ['hardware'], points: ['System validation, deployment, technical operations, and hardware and software integration.', 'Built Python utilities for diagnostic analysis and validation.', 'Coordinated hardware, software and operations teams to resolve integration issues.'] },
  { role: 'Hardware Systems Operations Analyst', company: 'External Consultant', date: 'Dec 2024 — Aug 2025', tags: ['hardware'], points: ['Analysed diagnostic logs, timing constraints and validation reports for performance and reliability.', 'Built Python and TCL automation for report parsing and engineering analysis.', 'Supported manufacturing validation.'] },
  { role: 'Software Engineer, Operations & Infrastructure', company: 'Bharat Earth Movers Ltd. (BEML)', date: 'Aug — Nov 2024', tags: ['software', 'hardware'], points: ['Worked on Train Control and Monitoring Systems integrating distributed onboard railway subsystems.', 'Engineered and validated CAN signalling modules.', 'Supported integration, debugging and fault tolerance testing.'] },
  { role: 'B.Tech, Electronics & Communication (CS minor)', company: 'PES University, Bengaluru', date: '2024', tags: ['hardware', 'software'], points: [] }
];

export const SKILLS = [
  ['Build', ['Python', 'TypeScript', 'React', 'C', 'SQL', 'Verilog', 'MATLAB']],
  ['Automate', ['n8n', 'LLM workflows', 'AI agents', 'APIs', 'Webhooks', 'Data pipelines']],
  ['Systems', ['FPGA', 'Embedded', 'CAN', 'MQTT', 'Validation', 'Linux']],
  ['Grow', ['Prospect research', 'Outbound', 'Technical sales', 'Positioning', 'Reddit & X', 'Video']]
];

export const LINKS = [
  ['github', 'GitHub', 'https://github.com/notsomeonebutnoone'],
  ['x', 'X', 'https://x.com/wo0tz0'],
  ['youtube', 'YouTube', 'https://www.youtube.com/@creyn1um'],
  ['instagram', 'Instagram', 'https://www.instagram.com/creyn1um/'],
  ['twitch', 'Twitch', 'https://www.twitch.tv/wootz0sayshi'],
  ['linkedin', 'LinkedIn', 'https://linkedin.com/in/chiragvenkatesh']
];
