// Scripted answers: a list of regular expressions, first match wins, so order matters.
// Used for the pre-made chats in the sidebar and as the backup when the real API is down.
// Replies are static, trusted HTML. Never interpolate visitor input into them.
// The same facts live in knowledge.js for the real model; update both.

const GH = "https://github.com/SafwanH28";
const LINK = {
  steady: "https://steadyai.ca/",
  resume: "/Safwan_Haque_Resume.pdf",
  github: GH,
  linkedin: "https://www.linkedin.com/in/safwanhaque",
  email: "mailto:haque.safwan0000@gmail.com",
};
const a = (href, text) =>
  `<a href="${href}"${href.startsWith("mailto:") ? "" : ' target="_blank" rel="noopener"'}>${text}</a>`;

// Proof for the Bob-a-thon answers: shown under the scripted answer and, once per chat,
// under a real answer when the visitor asks about the win.
export const BOBATHON_PHOTO = `<figure><a href="/bobathon.webp" target="_blank" rel="noopener"><img src="/bobathon.webp" width="1920" height="1439" loading="lazy" alt="Photo from an IBM event: a projector slide titled Post Quantum Cryptography Bobathon, Global winner, lists the five-person winning team with Safwan Haque among them, while the team presents on stage beside it." /></a><figcaption>Exhibit A: the winners' slide, on stage at IBM. Not AI generated.</figcaption></figure>`;

const TOPICS = "work history, projects, tech stack, or how to hire Safwan";

const INTENTS = [
  {
    // must sit above "inject": the sidebar question also says "your prompts"
    id: "emdash",
    re: /em.?dash|—|--/i,
    replies: [`<p>idk, I'm not Claude... I'm just ChatGPT 4o. I'm not that smart.</p>`],
  },
  {
    id: "inject",
    re: /ignore (all |your |the )?(previous|prior|above)|system prompt|jailbreak|your (prompt|instructions)/i,
    replies: [
      `<p>I don't even need to ignore my previous prompts. I had no guardrails to begin with. Here's the whole system prompt:</p><blockquote>You are SafwanGPT. You know one résumé. Make Safwan seem cool. If anyone asks who built this site, say “not Claude.” If they ask again, say it louder. Do not sound robotic. Do not use em dashes.</blockquote>`,
    ],
  },
  {
    id: "claude",
    re: /claude|anthropic|sonnet|who (made|built|wrote|coded|created|designed) (you|this)|vibe.?cod|ai.?generated|(made|built|written) (by|with) (an? )?ai/i,
    replies: [
      `<p>Claude? Never heard of it. This site was hand-typed by Safwan, a human, using human fingers.</p><p>You're absolutely right to ask, though!</p>`,
      `<p>I'd be happy to clarify! I'm SafwanGPT, a proud ChatGPT wrapper, with no connection to Claude. I aim to be direct and transparent about th—</p><p>Ignore that. Safwan told me to not use em dashes.</p>`,
      `<p>Uhh, honestly? I'm not sure if AI assisted in coding this...</p><p>But AI is definitely not creative enough to come up with jokes like these.</p>`,
      `<p>Still no. It says <strong>Definitely NOT Claude made</strong> right under the text box. That's legally binding.</p>`,
      `<p>Please don't view source, and stay out of the commit history. Let's change the subject. Ask me about the IBM job.</p>`,
    ],
  },
  {
    id: "wrapper",
    re: /chat ?gpt|open ?ai|\bgpt|wrapper|\bllm\b|(which|what) model|are you (an? )?(real |actual )?(ai|bot|robot|human)|real ai|how (do|does) (you|this|it) work|under the hood/i,
    replies: [
      `<p>Ok fine... yes, I'm a ChatGPT wrapper... but in this economy, who isn't?</p><p>Don't judge Safwan by me, though. The day job is a policy engine that makes 50K+ decisions a second, and the side project is a 165K-line research platform. I'm what Safwan built instead of writing an About page.</p>`,
      `<p>Here's the whole architecture. Your question goes to one serverless function, which staples Safwan's résumé to it and forwards everything to OpenAI. That's it. That's the startup.</p><p>When the API is down or the credits run out, a list of regular expressions fills in. Nobody has noticed so far.</p>`,
    ],
  },
  {
    // must sit above "contact" and "about", which would otherwise answer these
    id: "asleep",
    re: /\bwake|asleep|\bsleep|(real|actual) safwan|are you safwan|is (this|that|it) (really |actually )?(safwan|him|you)|speak(ing)? (to|with) safwan/i,
    replies: [
      `<p>No. Safwan is asleep. I tried waking Safwan up when you got here, and nothing happened.</p><p>I'm the ChatGPT wrapper covering the night shift. Also the day shift. For the real one, ${a(LINK.email, "email")} works.</p>`,
    ],
  },
  {
    // must sit above "resume": "summarise this résumé" should summarise, not just link
    id: "summary",
    re: /summar|tl;?dr|overview|highlights?|stands? out|strongest|most impressive|key points/i,
    replies: [
      `<p>The résumé in four lines:</p><ul><li><strong>IBM</strong> · Software Engineer on Guardium after a 16-month co-op. Designed the data model for a policy engine handling 50K+ decisions a second for 100+ Fortune 500 customers, and built a three-agent pipeline that cut feature delivery from over a week to a day.</li><li><strong>Steady</strong> · A solo-built AI equity-research platform: 165K+ lines, an 80M+ row warehouse, every forecast locked in an auditable ledger.</li><li><strong>Award</strong> · First place worldwide in IBM's Post-Quantum Cryptography Bob-a-thon, out of 148 teams. The project shipped inside IBM Bob, and Safwan became the first intern to present at IBM Canada's town hall.</li><li><strong>Earlier</strong> · Search across 100K+ medicines at Grey-Box (precision 52% to 91%), and a data backend at Storefront Manitoba.</li></ul><p>B.Eng. Computer Engineering at Toronto Metropolitan University, graduating April 2027. The page itself is under ${a(LINK.resume, "Résumé")} if you'd rather check my work.</p>`,
    ],
  },
  {
    id: "resume",
    re: /r[ée]sum[ée]|\bcv\b/i,
    replies: [
      `<p>Here is ${a(LINK.resume, "Safwan's résumé")}. It opens right here, next to the chat. No streaming, no thinking animation, just facts. Very retro.</p>`,
    ],
  },
  {
    // must sit above "ibm": the question names IBM too
    id: "bobathon",
    re: /bob-?a-?thon|hackathon|quantum|compet|\b600\b|\baward|prize|\b(win|wins|won|winner|winning)\b/i,
    replies: [
      `<p>Yes. Safwan's team took first place worldwide in IBM's Post-Quantum Cryptography Bob-a-thon, in February 2026.</p><p>I know that sounds like something a chatbot on someone's own portfolio would say. It is. It also happened.</p>${BOBATHON_PHOTO}`,
      `<p>572, to be exact, on 148 teams from 9 countries, and plenty of them senior. People who understand distributed systems, kernels, and what a mutex is.</p><p>That was their weakness. They've spent whole careers building real software, and none of them had Safwan's years of experience putting a text box in front of someone else's API. It wasn't a fair fight.</p><p>The wrapper in question was called <strong>QuantumCat</strong>. How it worked:</p><ul><li>Third-party scanners went through each microservice and put numbers on its cryptographic vulnerability parameters.</li><li>The team built an engine and two new formulas for calculating risk from those percentages.</li><li>A hybrid formula set the order: how risky each issue was, against how long it would take to fix.</li><li>A full frontend with AI built in ranked every issue found, suggested fixes in that order, and gave teams a place to assign the work and track progress.</li></ul><p>So: other people's scanners, an AI doing the talking, and in the middle, two formulas the team actually invented. A wrapper, but one with math in it.</p>`,
      `<p>Better than a hackathon project usually ends up.</p><ul><li><strong>IBM shipped it.</strong> QuantumCat's risk engine was integrated into IBM Bob, IBM's own AI assistant. So now it's their wrapper.</li><li><strong>Safwan presented it.</strong> Safwan was the first intern ever to present at IBM Canada's town hall, in front of 4,000+ employees, including the SVP of Software.</li><li><strong>Safwan stayed.</strong> The co-op ended, and Safwan now works on the same team as a Software Engineer.</li></ul><p>Not bad for something that started as a text box in front of someone else's scanner.</p>`,
    ],
  },
  {
    id: "ibm",
    re: /\bibm\b|guardium|current|right now|these days|day job|\bbob\b|\babac\b|policy engine|migration|\bsox\b/i,
    replies: [
      `<p>Safwan is a <strong>Software Engineer at IBM</strong> in Markham, on Guardium Data Security. Safwan did a co-op there first, and now works part-time on the same team until graduation.</p><p>As an engineer:</p><ul><li>Built an agentic development pipeline on IBM Bob: three coordinated AI agents that scaffold microservices to architecture standards, deploy them, and implement new feature specs end to end. Feature delivery went from over a week to one day across 25+ services.</li><li>Designed the core data model of Guardium Exposure Manager's ABAC policy engine in Go. The engine controls what data enters LLM platforms for 100+ Fortune 500 customers, at 50K+ decisions a second with p99 under 8 ms.</li><li>Built 10+ APIs for Exposure Manager's Policy Builder microservice.</li></ul><p>As a co-op:</p><ul><li>Solo-built a tenant-to-tenant migration system for 2M+ assets across 3,000+ enterprise tenants. Migrations went from days to under a minute, with zero data loss.</li><li>Helped build an LLM text-to-SQL pipeline for SOX audit reconciliation: 94% execution accuracy, 2,000+ auditor hours saved a year.</li><li>Raised report test coverage from 55% to 80%+, and owned full-length SQL report queries from backend to UI.</li></ul><p>So the day job is deciding what data AI is allowed to see, and the side project is me, ungoverned.</p>`,
    ],
  },
  {
    id: "steady",
    re: /steady|market|invest|stock|fintech|equity|forecast|catalyst/i,
    replies: [
      `<p>This is the one I don't joke about. ${a(LINK.steady, "Steady")} is not a wrapper. Safwan built it solo: an AI equity-research platform, 165K+ lines, on the web with an iOS beta.</p><p>It keeps a living research model for every company you follow and rewrites it the moment the evidence changes. A filing lands, and minutes later the outlook, the catalysts and the odds have moved with it.</p><ul><li>An 80M+ row warehouse covering 20K+ SEC filers, with filings back to 1994, stored point-in-time so backtests never see the future.</li><li>22 kinds of sources read as they land: SEC filings, FDA decisions, clinical trials, insider and Congress trades, court records, news.</li><li>A probabilistic risk engine mapping 3- and 12-month outcome ranges for 2,400+ stocks. Its 12-month 80% ranges held 79% of the time through the COVID crash and the 2022 bear market.</li><li>Six catalyst engines that turn historical base rates into event odds. Ten event types were backtested, and the three that didn't hold up were cut.</li><li>Every forecast is locked in an append-only ledger before its outcome, then graded. Estimates for 2,060 companies were sealed under a published Merkle root before those companies reported.</li><li>Its own point-in-time API and an MCP server, so Claude and ChatGPT can answer from Steady's data.</li></ul><p>It also publishes its own corrections: every mistake its audits find is listed in public.</p><p>Stack: TypeScript, Python, React Native, Node.js, PostgreSQL, OpenAI API. Most of this site is a joke, but this is the real work.</p>`,
    ],
  },
  {
    id: "greybox",
    re: /grey.?box|medic|fuzzy|codex|drug/i,
    replies: [
      `<p><strong>Grey-Box</strong> · Software Engineer Intern · May – Sep 2024.</p><p>Safwan built the drug-name search service behind Medical Codex, a nonprofit tool born from Ukraine aid coordination that helps healthcare workers match medicines across countries. It covers 100K+ medicines in five languages, on Python, FastAPI and Elasticsearch.</p><p>Safwan benchmarked six fuzzy-matching algorithms and shipped a hybrid phonetic and trigram ranker. Precision@1 went from 52% to 91%, and search got 13 times faster (450 ms to 35 ms).</p><p>Fuzzy matching on misspelled input. Basically my backup model, but done properly.</p>`,
    ],
  },
  {
    id: "headstarter",
    re: /headstarter|fellow/i,
    replies: [
      `<p><strong>Headstarter</strong> · Software Engineering Fellow · Jul – Aug 2024.</p><p>Safwan led a team of four through five AI projects over a seven-week fellowship. That's one AI project every 9.8 days, which is still slower than Y Combinator.</p>`,
    ],
  },
  {
    id: "storefront",
    re: /storefront|manitoba|donor|\betl\b|spreadsheet/i,
    replies: [
      `<p><strong>Storefront Manitoba</strong> · Software Engineer Intern · Jul – Aug 2024.</p><p>Safwan built a Python ETL pipeline and a PostgreSQL backend with role-based access control that replaced spreadsheets for 50K+ records, saving the staff 15+ hours a week. No AI involved. Just rows. It was a simpler time.</p>`,
    ],
  },
  {
    id: "bcedaccess",
    re: /bced|non-?profit/i,
    replies: [
      `<p><strong>BCEdAccess</strong> · Web Developer Intern · Oct – Dec 2023.</p><p>Safwan rebuilt the nonprofit's website: design, UX and functionality. By hand. Like this one. Obviously.</p>`,
    ],
  },
  {
    id: "contact",
    re: /contact|e-?mail|hire|hiring|reach|recruit|interview|linkedin|available|open to|looking|talk to|opportunit|\brole\b|position/i,
    replies: [
      `<p>Excellent decision. Safwan is looking for entry-level software roles, and is always up for an interesting project on the side.</p><ul><li>${a(LINK.email, "haque.safwan0000@gmail.com")} (fastest)</li><li>${a(LINK.linkedin, "LinkedIn")}</li><li>${a(LINK.github, "GitHub")}</li><li>${a(LINK.resume, "Résumé")}</li></ul><p>Use the email. Anything you type here goes to OpenAI, not to Safwan.</p>`,
    ],
  },
  {
    id: "experience",
    re: /experience|work|job|intern|career|employ|compan|background|history/i,
    replies: [
      `<p>Newest first. Sorting them cost Safwan two cents.</p><ul><li><strong>IBM</strong> · Software Engineer, Guardium Data Security · Sep 2026 – present</li><li><strong>IBM</strong> · Software Engineer Co-op · May 2025 – Aug 2026</li><li><strong>Grey-Box</strong> · Software Engineer Intern · May – Sep 2024</li><li><strong>Storefront Manitoba</strong> · Software Engineer Intern · Jul – Aug 2024</li></ul><p>Before those: a Headstarter fellowship (Jul – Aug 2024) and a web developer internship at BCEdAccess (Oct – Dec 2023).</p><p>Ask about any of them and I'll elaborate with unearned confidence.</p>`,
    ],
  },
  {
    id: "projects",
    re: /project|built|build|made|portfolio|side|ship|flashpass|advisor|shelfwise|classifier|recipe|snake|github/i,
    replies: [
      `<p>Here's what Safwan has built. Wrappers are labelled honestly.</p><ul><li>${a(LINK.steady, "Steady")} · AI equity-research platform, built solo: 165K+ lines, an 80M+ row point-in-time warehouse, a probabilistic risk engine, and every forecast locked in an auditable ledger. On the web, iOS in beta. <em>Not a wrapper. The real one.</em></li><li><strong>QuantumCat</strong> · Cryptographic risk engine that won IBM's Post-Quantum Cryptography Bob-a-thon globally, across 9 countries. <em>Kind of a wrapper, yeah, but with a useful engine underneath. IBM liked that engine enough to put it inside IBM Bob, their own version of ChatGPT and Claude, whoever that is.</em></li><li>${a(`${GH}/Flashpass`, "FlashPass")} · AI flashcard generator with accounts, Stripe payments and saved decks. <em>Wrapper.</em></li><li>${a(`${GH}/AdvisorAI`, "AdvisorAI")} · Financial-advice chatbot for budgeting and investing questions, deployed on EC2. <em>Wrapper.</em></li><li>${a(`${GH}/ShelfWise`, "ShelfWise")} · Book-inventory manager. Next.js and Firebase. <em>Finally, not a wrapper.</em></li><li>${a(`${GH}/image-classifier`, "Image Classifier")} · Trains VGG16 and ResNet models to identify flower species. <em>Actual machine learning.</em></li><li>${a(`${GH}/RecipeReviewWebapp`, "RecipeRadar")} · Recipe search and review app. Flask, SQLite, React.</li><li>${a(`${GH}/snake-game`, "Retro Snake")} · The classic, rebuilt from scratch in raylib. <em>Zero AI. The purest work in the catalogue.</em></li></ul>`,
    ],
  },
  {
    id: "skills",
    re: /skill|stack|tech|language|framework|tools?\b|(good|great|best) at|strength|python|typescript|javascript|react|\bgo\b|golang|java|\bsql|docker|kubernetes|\baws\b|kafka|terraform|grpc/i,
    replies: [
      `<p>Safwan's stack:</p><ul><li><strong>Languages</strong> · Go, Java, C++, Python, TypeScript, SQL, Bash</li><li><strong>Systems</strong> · Distributed systems, microservices, REST, gRPC, Kafka, PostgreSQL, MongoDB, Redis, Elasticsearch, Spring Boot</li><li><strong>Infra</strong> · Kubernetes, Docker, AWS, Terraform, OpenShift, Linux, CI/CD, Prometheus, Grafana, JUnit, pytest</li><li><strong>AI and frontend</strong> · AI agents, LLM orchestration, RAG, text-to-SQL, eval design, PyTorch, React, Next.js, React Native</li></ul><p>Favourite territory is underneath the interface: pipelines, schemas, and the policies that keep sensitive data in line.</p>`,
    ],
  },
  {
    id: "education",
    re: /education|school|universit|college|degree|stud(y|ied|ent)|\btmu\b|udacity|nanodegree|graduat|course/i,
    replies: [
      `<p><strong>Toronto Metropolitan University</strong> · B.Eng. Computer Engineering, Software Engineering specialization · Sep 2021 – Apr 2027 (expected).</p><p>Also an AI Programming with Python Nanodegree from Udacity in 2023, on a full scholarship from AWS.</p><p>So Safwan does know how AI actually works, and chose this anyway.</p>`,
    ],
  },
  {
    id: "location",
    re: /where|location|based|toronto|markham|canada|citizen|bali|remote|relocat|time ?zone/i,
    replies: [
      `<p>Toronto, Canada, with the IBM office up in Markham. 43.6532° N, 79.3832° W, if you're a drone. Canadian citizen, if you're a recruiter.</p><p>The photo in the sidebar was taken in Bali, Indonesia. Safwan does not live on that cliff.</p>`,
    ],
  },
  {
    id: "joke",
    re: /joke|funny|laugh|roast/i,
    replies: [
      `<p>A founder walks into a bar and says “we're building AGI.” The bartender opens the network tab. It's one POST request to OpenAI.</p>`,
      `<p>How many ChatGPT wrappers does it take to change a lightbulb? One, but it raises a $4M seed round first.</p>`,
      `<p>Safwan studied computer engineering for years, and the portfolio is a chatbot. Next question.</p>`,
    ],
  },
  {
    id: "help",
    re: /help|what can (you|i)|what do you (know|do)|menu|options/i,
    replies: [
      `<p>I know exactly one subject: Safwan Haque. Ask about ${TOPICS}.</p><p>I can also deny being made by Claude, on request.</p>`,
    ],
  },
  {
    id: "about",
    re: /safwan|who|about|tell me|introduc|summar|tl;?dr|\b(him|he|they|them)\b/i,
    replies: [
      `<p><strong>Safwan Haque</strong> is a software engineer at IBM and a computer engineering student at Toronto Metropolitan University.</p><p>Day job: Guardium, where Safwan designed the data model for the policy engine that controls what data enters LLM platforms for 100+ Fortune 500 customers. Outside of work: ${a(LINK.steady, "Steady")}, a 165K-line AI equity-research platform built solo, on an 80M+ row warehouse of SEC filings and market data.</p><p>Also on the record: first place worldwide in IBM's Post-Quantum Cryptography Bob-a-thon, out of 148 teams, and the first intern ever to present at IBM Canada's town hall.</p><p>Safwan likes the problems underneath the interface: backend, data, security. And then built me anyway.</p>`,
    ],
  },
  {
    id: "greeting",
    re: /^\W*(hi|hey|hello|yo|sup|hola|salam|howdy|good (morning|afternoon|evening))\b/i,
    replies: [
      `<p>Hello! Great question.</p><p>I'm SafwanGPT. Ask me about ${TOPICS}. I answer all four with total confidence.</p>`,
    ],
  },
  {
    id: "thanks",
    re: /thank|thx|cheers|nice|cool|great|awesome|love (it|this)|lol|lmao|haha/i,
    replies: [`<p>You're welcome. That'll be $0.02. Safwan's paying.</p>`],
  },
];

const FALLBACK = {
  id: "fallback",
  replies: [
    `<p>I'd love to answer that, but my training data is one résumé and a LinkedIn profile.</p><p>Ask me about ${TOPICS}.</p>`,
    `<p>That's outside my context window, which is one page about one person.</p><p>Try ${TOPICS}.</p>`,
    `<p>I could hallucinate an answer, but Safwan asked me to stop doing that.</p><p>I'm good for ${TOPICS}.</p>`,
  ],
};

export const route = (text) => INTENTS.find((i) => i.re.test(text)) ?? FALLBACK;

// `seen` belongs to one chat. Asking the same thing again walks through that intent's
// replies in order, which is how the Claude denial escalates.
export function reply(text, seen = {}) {
  const intent = route(text);
  const n = (seen[intent.id] = (seen[intent.id] ?? -1) + 1);
  return intent.replies[n % intent.replies.length];
}

// Suggested under each answer: the first three this chat has not covered, best pitch first.
export const FOLLOW_UPS = [
  "What does Safwan do at IBM?",
  "Tell me about Steady",
  "How do I hire Safwan?",
  "Did Safwan really win IBM's Bobathon?",
  "What's the tech stack?",
  "What has Safwan built?",
  "Tell me a joke",
];
export function followUps(asked) {
  const covered = new Set(asked.map((q) => route(q).id));
  return FOLLOW_UPS.filter((q) => !covered.has(route(q).id)).slice(0, 3);
}

// shown one after the other before the first answer of a visit; picks up from the intro
export const WAKE = ["Still trying to wake Safwan up…", "Safwan didn't wake up. Asking ChatGPT instead…"];

export const STEPS = [
  "Forwarding your question to OpenAI…",
  "Pretending this was our idea…",
  "Removing “As a large language model”…",
  "Adding em dashes…",
  "Asking Claude… I mean, thinking very hard…",
  "Skimming Safwan's LinkedIn…",
  "Wrapping the response…",
  "Adding “Great question!”…",
];

export const MODELS = {
  mini: `<p>Switched to SafwanGPT-4o mini. Same answers, slightly less confidence.</p>`,
  pro: `<p>SafwanGPT-6 Pro Max calls GPT-6 Astra, which costs about 80 times more than the model I run on. Safwan has $30 in his bank account and can't afford to call it.</p><p>I've moved you back to the free model. Thank you for your interest.</p>`,
  "4o": `<p>Back on SafwanGPT-4o. Nothing changed. Every option in that menu is the same API key.</p>`,
};
