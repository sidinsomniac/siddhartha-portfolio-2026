import {
  BuiltFor,
  Contact,
  Credentials,
  Experience,
  Hero,
  HowIWork,
  parseContent,
  Reviews,
  Skills,
  Stats,
  Work,
} from "./schema.ts";

// Home page copy. Source: design/pages/Main.dc.html (26 Nov redesign), with the copy changes
// Siddhartha approved on 2 Dec 2026 after the Impeccable critique (F2, F5, F14, F17, F18, F35), and the
// 3 Dec 2026 copy pass (F6: each claim at most twice; F7: tools in chips, outcomes in sentences).
// Every number comes from the claims ledger in docs/portfolio-plan.md §2.

export const hero = parseContent("hero", Hero, {
  kicker: "Senior full-stack engineer · 9+ years · Remote",
  title: { lines: ["Design, build", "and AI under", "one roof."], accent: "AI" },
  lede: "One person, one point of contact. I design the interface, build it in React and Next.js, and wire in the AI, with nothing lost in a hand-off.",
  audiences: [
    { label: "For founders", text: "I take your product from a Figma file to production, AI features included." },
    { label: "For teams", text: "I lead engineering on a large US retail platform: its architecture, its quality bar and the team that ships it." },
  ],
  ctas: {
    primary: { label: "See the work", href: "#work" },
    secondary: { label: "Let's talk", href: "#contact" },
    resume: { label: "Résumé (PDF)", href: "/Siddhartha_Chatterjee_Resume.pdf" },
  },
  reel: {
    poster: {
      kind: "image",
      src: "/media/hero-reel-poster.webp",
      alt: "Opening of my intro video: “Sound familiar?” over a stalled project chat",
      ratio: "16 / 9",
    },
    sources: [
      { src: "/media/hero-reel.webm", type: "video/webm" },
      { src: "/media/hero-reel.mp4", type: "video/mp4" },
    ],
    barLabel: "intro · preview",
    caption: "From my 2-minute intro. The full video is one click away.",
    pause: "Pause the clip",
    play: "Play the clip",
  },
  intro: {
    url: "https://www.youtube.com/watch?v=qL6Ux7qhCzc",
    button: "Watch the intro",
    ariaLabel: "Watch the 2-minute intro video",
    close: "Close the video",
  },
});

export const stats = parseContent("stats", Stats, {
  label: "Track record",
  items: [
    { value: "9+", label: "years shipping production software, since 2017" },
    { value: "20+", label: "engineers led across 4 pods" },
    { value: "100k+", label: "users on the GST, KSRTC and NPCI chatbots I built" },
    { value: "100%", label: "accessibility score on a large retail platform" },
    { value: "4.9", star: true, label: "from 30 client reviews, 2017–2019" },
  ],
});

export const builtFor = parseContent("builtFor", BuiltFor, {
  label: "Where I've worked and what shipped",
  groups: [
    { label: "Worked at", items: ["Publicis Sapient", "Connect Global One", "CoRover"] },
    { label: "Shipped", items: ["IRCTC AskDisha", "Tarmika", "GST, KSRTC and NPCI chatbots"] },
  ],
});

export const work = parseContent("work", Work, {
  header: {
    id: "work",
    number: "01",
    kicker: "Selected work",
    title: { text: "Things I've designed, built and shipped", accent: "shipped" },
    lede: "Client apps, AI agents and enterprise platforms. Client names stay private; the screens and numbers are real.",
  },
  featured: [
    {
      slug: "medha",
      size: "narrow",
      meta: "AI Expo 2026 · Team lead",
      barLabel: "medha / candidate",
      visual: {
        kind: "image",
        src: "/media/medha-score.jpg",
        alt: "Medha's candidate report: an 85% confidence score, strengths and gaps to probe",
        ratio: "16 / 11",
        position: "center 20%",
      },
      title: "Medha",
      summary: "AI agents that screen candidates, score them and book interviews on their own, then run the first round and send the recap.",
      chips: ["LLM agents", "Graph API", "Microsoft Teams"],
    },
    {
      slug: "pestiary",
      size: "narrow",
      meta: "Client work · Pest management",
      barLabel: "pestiary / diagnosis",
      visual: {
        kind: "pair",
        layout: "phones",
        items: [
          {
            kind: "image",
            src: "/media/pestiary-phone.jpg",
            alt: "Pestiary diagnosis: house rat at 83% confidence, with the evidence and reasoning",
            ratio: "336 / 720",
          },
          {
            kind: "image",
            src: "/media/pestiary-reply-phone.jpg",
            alt: "Pestiary evidence view: a radar chart of match factors and the suggested treatment",
            ratio: "336 / 720",
          },
        ],
      },
      title: "Pestiary",
      summary: "An AI pest-diagnosis assistant. It weighs the likely culprits with confidence scores, then drafts the reply to the customer.",
      chips: [],
      note: "Built for a pest-management company",
    },
    {
      slug: "retail-platform",
      size: "full",
      meta: "Publicis Sapient · Dec 2021 – present",
      title: "Modernizing a large US retail platform",
      summary:
        "Leading the move from one monolith to separately released apps that share one accessible design system.",
      chips: ["Next.js", "React", "TypeScript", "Micro-frontends", "Nx", "GraphQL", "Docker"],
      metrics: [
        { value: "−20%", label: "release cycle time" },
        { value: "−22%", label: "API payloads" },
        { value: "−30%", label: "deployment errors" },
        { value: "+40%", label: "test coverage" },
        { value: "+15%", label: "user engagement" },
      ],
      note: "Client confidential: words and numbers only",
    },
    {
      slug: "askdisha",
      size: "wide",
      meta: "CoRover · 2019",
      barLabel: "askdisha / chat",
      visual: {
        kind: "image",
        src: "/media/askdisha.webp",
        alt: "AskDisha answering two IRCTC questions, with links for group bookings and station details",
        ratio: "16 / 9",
      },
      caption: "Disha as it runs today · I built its 2019 frontend",
      title: "IRCTC AskDisha",
      summary: "The frontend for Disha, IRCTC's NLP-powered AI chatbot and India's largest.",
      chips: ["Conversational AI", "Angular", "TypeScript", "jQuery"],
    },
    {
      slug: "tarmika",
      size: "narrow",
      meta: "Connect Global One · 2019 – 2021",
      barLabel: "tarmika / agent portal",
      visual: {
        kind: "image",
        src: "/media/tarmika-portal.webp",
        alt: "Tarmika's agent portal sign-in page, describing single-entry quoting from multiple insurance carriers",
        ratio: "9 / 5",
        position: "left center",
      },
      title: "Tarmika",
      summary: "A US commercial insurance quoting platform for independent agents. I led its development as it grew from 1k to 10k+ users.",
      chips: ["Angular 11", "Shared ES6 libraries", "Auth", "CSP"],
    },
    {
      slug: "python-trainer",
      size: "third",
      meta: "My own project · 2026",
      barLabel: "python-trainer / replay",
      visual: {
        kind: "image",
        src: "/media/game-python-replay.webp",
        alt: "A step-by-step replay of a short Python loop, with its variables beside the code",
        ratio: "728 / 473",
        position: "left top",
      },
      title: "Python trainer",
      summary: "Learn Python from zero in the browser. Real Python runs in the page, tests check every exercise, and the help asks questions instead of giving answers.",
      chips: ["Pyodide", "Web Workers", "React"],
      play: { label: "Play it", href: "https://sidinsomniac.github.io/python-learner/" },
    },
    {
      slug: "dsa-trainer",
      size: "third",
      meta: "My own project · 2026",
      barLabel: "dsa-trainer / replay",
      visual: {
        kind: "image",
        src: "/media/game-dsa-replay.webp",
        alt: "A TypeScript solution beside a replay of it running on a sample input",
        ratio: "1248 / 560",
        position: "left top",
      },
      title: "DSA trainer",
      summary: "Whiteboard rounds for algorithm interviews: plan the pattern and the cost, then code, and watch your own code run step by step.",
      chips: ["TypeScript", "Sandboxed iframe", "SVG"],
      play: { label: "Play it", href: "https://sidinsomniac.github.io/red-pill/" },
    },
    {
      slug: "system-design-trainer",
      size: "third",
      meta: "My own project · 2026",
      barLabel: "system-design / canvas",
      visual: {
        kind: "image",
        src: "/media/game-design-canvas.webp",
        alt: "A design canvas: clients wired to an overloaded service and a key-value store",
        ratio: "888 / 659",
        position: "center",
      },
      title: "System-design trainer",
      summary: "Machine coding in real React against hidden tests, and system design on a canvas that simulates traffic and failures.",
      chips: ["React Flow", "axe-core", "Simulation"],
      play: { label: "Play it", href: "https://sidinsomniac.github.io/built-in-a-cave/" },
    },
    {
      slug: "tinyfold",
      size: "full",
      meta: "My own product · 2026",
      status: { kind: "progress", label: "In progress" },
      barLabel: "tinyfold / overview",
      visual: {
        kind: "pair",
        layout: "overlay",
        items: [
          {
            kind: "image",
            src: "/media/ops-analytics.jpg",
            alt: "Tinyfold Ops analytics: sales, orders, the channel breakdown and the order fulfilment funnel",
            ratio: "16 / 10",
            position: "left top",
          },
          {
            kind: "image",
            src: "/media/ops-overview.jpg",
            alt: "Tinyfold Ops overview with the weekly sales trend",
            ratio: "16 / 10",
            position: "left top",
          },
        ],
      },
      title: "Tinyfold Ops",
      summary:
        "An open-source operations dashboard for a made-up apparel maker, on synthetic data: KPIs, a 25,000-row orders grid, inventory and live order updates. Ask it a question in plain English and it answers with a chart.",
      chips: ["Next.js", "TypeScript", "Postgres", "Drizzle", "Tailwind", "TanStack", "AI SDK"],
    },
  ],
  read: "Read the case study",
  newTab: "(opens in a new tab)",
  more: {
    title: "More builds",
    lede: "AI tools, client prototypes and the side projects I learn with.",
    items: [
      {
        slug: "ai-spire",
        title: "AI Spire",
        meta: "Aspire Hackathon 2024",
        summary: "A visual AI workflow builder: chain files, prompts and LLM calls on a canvas. Demoed as a screenshot-to-code agent.",
        visual: {
          kind: "image",
          src: "/media/aispire.webp",
          alt: "AI Spire canvas: a file picker, a prompt factory and an LLM conversation chained into a render step",
          ratio: "16 / 10",
        },
      },
      {
        title: "Field technician app",
        meta: "Client prototype · 2026",
        summary: "A tablet app for pest-control technicians: sign in by photo, work station by station and log what they find, even offline.",
        visual: {
          kind: "image",
          src: "/media/field-app.jpg",
          alt: "Field technician app: a technician picks their photo and enters a four-digit code, with a Working offline badge",
          ratio: "16 / 10",
          position: "center top",
        },
        badge: "Designed prototype",
        note: "Client and site names blurred",
      },
    ],
  },
});

export const howIWork = parseContent("howIWork", HowIWork, {
  header: {
    id: "how",
    number: "02",
    kicker: "How I work",
    title: { text: "Built so release day is boring", accent: "boring" },
    lede: "The same pipeline I run on an enterprise platform, sized to fit your project.",
  },
  fixMoment: "The build broke. Your developer went quiet.",
  steps: [
    {
      glyph: "✎",
      title: "Spec first",
      text: "Every feature starts as a written spec you can read and approve before a line of code exists.",
      chips: ["spec-kit"],
    },
    {
      glyph: "✓",
      title: "Tested as it's built",
      text: "Unit, component and visual tests run on every change, so regressions get caught in minutes.",
      chips: ["Jest", "RTL", "Storybook"],
    },
    {
      glyph: "</>",
      title: "Quality gates",
      text: "Code that fails a quality or security scan doesn't merge. Every change is typed and reviewed first.",
      chips: ["SonarQube", "Veracode", "TypeScript"],
    },
    {
      glyph: "⟶",
      title: "Safe releases",
      text: "Canary releases with automatic rollback: a bad deploy undoes itself before users notice.",
      chips: ["CI/CD", "Docker", "GitHub Actions"],
    },
  ],
  promises: {
    label: "What you can count on",
    items: ["Daily progress updates", "Clean, documented code", "You own all the IP", "No ghosting, ever"],
  },
  proof: "It's the pipeline behind the retail platform's numbers in Selected work: fewer failed deploys, more code under test.",
});

export const reviews = parseContent("reviews", Reviews, {
  header: {
    id: "reviews",
    number: "03",
    kicker: "What clients said",
    title: { text: "What clients said" },
  },
  rating: "4.9",
  ratingLabel: "4.9 out of 5 stars",
  summary: "30 reviews from past freelance clients",
  period: "2017–2019 · United States, Canada and more",
  quotes: [
    { text: "Communication is beyond great, he puts heart into his work.", by: "Client, United States", stars: 5 },
    { text: "…gave me exactly what I asked for. Great communication.", by: "Client, United States", stars: 5 },
    { text: "Very easy to work with. Communication was consistent.", by: "Client, Canada", stars: 5 },
    { text: "…delivered on time and with what I needed.", by: "Client, United States", stars: 5 },
  ],
});

export const experience = parseContent("experience", Experience, {
  header: {
    id: "experience",
    number: "04",
    kicker: "Experience",
    title: { text: "From freelance builds to leading enterprise pods", accent: "enterprise" },
  },
  tabsLabel: "Employers",
  roles: [
    {
      id: "publicis-sapient",
      company: "Publicis Sapient",
      companyFull: "Publicis Sapient",
      title: "Senior Experience Engineer",
      dates: "Dec 2021 – present",
      place: "Remote",
      summary: "I lead engineering on a large US retail platform: setting architecture, raising the quality bar and growing the team that ships it.",
      bullets: [
        { text: "**Led 4 engineering pods (20+ engineers)**, screened and onboarded **40+ developers**, and wrote the team's engineering playbook." },
        { text: "Split a monolith into separately released apps, cutting release cycle time by **20%**." },
        { text: "Built a GraphQL gateway that cut API payloads by **22%**, and used caching so pages start loading sooner." },
        { text: "Built release pipelines that ship to a few users first and undo a bad deploy on their own, cutting deployment errors by **30%**." },
        { text: "Built a design system with a **100% accessibility score**, and raised test coverage by **40%** with quality and security checks no change can skip." },
        { text: "Designed an event-driven personalization engine that lifted engagement by **15%**, and the rebrand rollout framework that became the standard." },
      ],
      chips: ["Next.js", "React", "Redux", "TypeScript", "Nx", "Fastify", "GraphQL", "Redis", "Docker", "GitHub Actions", "AWS", "Jest", "Storybook", "SonarQube", "Veracode"],
    },
    {
      id: "connect-global-one",
      company: "Connect Global One",
      companyFull: "Connect Global One (mondCloud)",
      title: "Full Stack Engineer",
      dates: "Jun 2019 – Dec 2021",
      place: "Bangalore",
      summary: "I owned product engineering end to end, from secure platform foundations to shared libraries other teams built on.",
      bullets: [
        { text: "**Led development of Tarmika**, a US commercial insurance quoting platform for independent agents, through growth from **1k to 10k+ users**." },
        { text: "Secured the platform with authentication, CORS, CSP and encryption." },
        { text: "Published shared ES6 libraries reused across apps, cutting code redundancy by **50%**." },
        { text: "Shipped **5+** standalone B2C applications on MERN and NestJS." },
      ],
      chips: ["Angular", "React", "Node.js", "NestJS", "RxJS", "NgRx", "MongoDB", "Jenkins"],
    },
    {
      id: "corover",
      company: "CoRover",
      companyFull: "CoRover Pvt. Ltd.",
      title: "Frontend Developer",
      dates: "Feb 2019 – Jun 2019",
      place: "Bangalore",
      summary: "I built conversational AI interfaces before chatbots were mainstream.",
      bullets: [
        { text: "**Built the frontend for Disha (IRCTC AskDisha)**, IRCTC's NLP-powered AI chatbot and India's largest." },
        { text: "Delivered multilingual and video chatbots for GST, KSRTC and NPCI, serving **100k+ users**." },
      ],
      chips: [],
    },
    {
      id: "freelance",
      company: "Freelance",
      companyFull: "Self-employed",
      title: "Freelance Web Developer",
      dates: "May 2017 – Jan 2019",
      place: "Remote",
      summary: "Where it started: shipping for real clients from day one.",
      bullets: [
        { text: "Delivered web apps, dashboards, UI design and illustration for small-business clients." },
        { text: "Worked for clients in the United States, Canada and beyond; their reviews are above." },
      ],
      chips: [],
    },
  ],
  education:
    "B.Tech, Electrical & Electronics Engineering, ADAMAS Institute of Technology (2012–2016) · GATE 2017: 97.2 percentile",
});

export const credentials = parseContent("credentials", Credentials, {
  label: "Credentials",
  items: [
    { issuer: "Microsoft", year: "2026", title: "Azure AI Fundamentals (AI-900)" },
    { issuer: "Publicis Sapient", year: "2024", title: "Web eXcelerator: Full Cycle Developer" },
    { issuer: "University of Helsinki", year: "2021", title: "Full Stack Open" },
    { issuer: "Udacity × Google", year: "2018", title: "Frontend Web Developer Nanodegree (Google India Scholarship)" },
  ],
  all: { label: "All certificates on GitHub", href: "https://github.com/sidinsomniac/certificates" },
});

export const skills = parseContent("skills", Skills, {
  header: {
    id: "skills",
    number: "06",
    kicker: "Capabilities",
    title: { text: "The stack, and what I do with it", accent: "with it" },
  },
  buckets: [
    {
      title: "Core architecture",
      lead: "Frontends that many teams can ship into safely.",
      items: ["Micro-frontends", "Nx monorepos", "Design systems", "Redux, NgRx", "Performance", "WCAG"],
    },
    {
      title: "Frameworks and languages",
      lead: "My daily tools, at production depth.",
      items: ["React", "Next.js", "TypeScript", "JavaScript (ES6+)", "Angular", "RxJS", "HTML5", "CSS3"],
    },
    {
      title: "Backend and API",
      lead: "Enough backend to own the whole feature, not just the UI.",
      items: ["Node.js", "NestJS", "Fastify", "Express", "GraphQL (Apollo)", "REST", "MongoDB", "Prisma", "Redis"],
    },
    {
      title: "Testing, CI/CD and ops",
      lead: "Quality enforced by pipelines, not by memory.",
      items: ["Jest", "React Testing Library", "Playwright", "Storybook", "Docker", "GitHub Actions", "AWS", "SonarQube", "Veracode", "Grafana"],
    },
    {
      title: "AI engineering",
      lead: "Shipping conversational AI since 2019, LLM agents today.",
      items: ["LLM integration", "AI agents", "Conversational AI", "Amazon Lex", "React Flow", "AI-assisted development"],
    },
    {
      title: "Design",
      lead: "I design what I build, so nothing is lost in hand-off.",
      items: ["Figma", "Adobe XD", "Zeplin", "Wireframing", "Prototyping"],
    },
  ],
  shown: 4,
  more: "+{count} more",
});

export const contact = parseContent("contact", Contact, {
  header: {
    id: "contact",
    number: "07",
    kicker: "Contact",
    title: { text: "Tell me what you're building.", accent: "building." },
  },
  body: "Have a product to take from Figma to production, or a feature that needs AI? Send me the details. Hiring for a senior role? Pick “I'm hiring” and tell me about the team. I reply within 2 working days.",
  person: {
    name: "Siddhartha Chatterjee",
    location: "Kolkata, IN · UTC+5:30 · EU/UK overlap",
    portrait: { kind: "image", src: "/media/portrait.webp", alt: "Siddhartha Chatterjee", ratio: "1 / 1" },
  },
  links: [
    { label: "chatterjeesid1993@gmail.com", hint: "Email ↗", href: "mailto:chatterjeesid1993@gmail.com" },
    { label: "linkedin.com/in/chatterjeesid", hint: "LinkedIn ↗", href: "https://www.linkedin.com/in/chatterjeesid/" },
    { label: "github.com/sidinsomniac", hint: "GitHub ↗", href: "https://github.com/sidinsomniac" },
    { label: "Résumé (PDF)", hint: "Download ↓", href: "/Siddhartha_Chatterjee_Resume.pdf" },
    { label: "Book a 20-minute call", hint: "Cal.com ↗", href: "https://cal.com/20-minute-intro-call-kfus" },
  ],
  form: {
    label: "Contact form",
    legend: "What brings you here?",
    intents: [
      { value: "project", label: "I have a project", placeholder: "What you're building, timeline and budget range…" },
      { value: "hiring", label: "I'm hiring", placeholder: "Role, team size and stack…" },
    ],
    name: { label: "Name", placeholder: "Your name" },
    email: { label: "Email", placeholder: "you@company.com" },
    message: { label: "Message", placeholder: "Tell me a little about what you need…" },
    defaultPlaceholder: "Tell me a little about what you need…",
    optional: "(optional)",
    requiredNote: "Name, email and message are required.",
    submit: "Send message",
    sending: "Sending…",
    success: "Thanks, {name}. Your message is in my inbox, and I'll reply within 2 working days.",
    error: "That didn't send. Your message is still here: try again, or email me directly.",
    fieldErrors: {
      name: "Add your name, so I know who I'm replying to.",
      email: "Add an email address I can reply to, like name@company.com.",
      message: "Add a few words about what you need.",
    },
    honeypot: "Leave this field empty",
    privacy: { label: "How I handle your message", href: "/privacy" },
  },
});
