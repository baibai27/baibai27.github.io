/* ==========================================================================
   content.js — everything personal lives here.
   Edit this file to update the site; every app (desktop windows, phone
   screens and the terminal) reads from it.
   ========================================================================== */

export const site = {
  osName: 'BaiOS',              // shown in the menu bar, boot screen and terminal
  version: '2026.12',
  user: 'nicole',               // terminal prompt: nicole@baios
  host: 'baios',

  name: 'Nicole Bai',
  firstName: 'Nicole',
  initials: 'NB',
  avatar: '',                   // '' = pixel-art avatar; or a photo path like 'assets/me.jpg'
  role: 'Software developer · Data & ML',
  tagline: 'I build software, data pipelines and ML models.',
  study: 'B.CompSc, Joint Major in Data Science — Concordia University',
  studyShort: 'CS + Data Science @ Concordia',
  location: 'Montréal, QC',

  bio: [
    "I'm a Computer Science student with a joint major in Data Science at Concordia University (cGPA 3.99, Dean's List) and an undergraduate TA. I like building things end to end — from React front ends to data pipelines and machine-learning models.",
    "I've interned as a quantitative strategy intern at Mackenzie Investments, an R&D software developer at Ericsson and a data engineering intern at National Bank, and I do NSERC-funded research on the issues developers hit in LLM-based agent frameworks.",
    "Outside of class I volunteer as a full-stack developer with ATTA and compete in hackathons like Morgan Stanley's Code to Give and ConUHacks. I speak English, French and Chinese.",
  ],

  roles: ['Software Engineering', 'Data Engineering', 'Machine Learning', 'Quantitative Research', 'Full-stack Web'],

  links: {
    github: 'https://github.com/baibai27',
    linkedin: 'https://www.linkedin.com/in/nicole-b-480618118/',
    resume: 'assets/Nicole-Bai-Resume.pdf', // leave empty to hide the résumé download
  },

  // Contact form: sent through Web3Forms (web3forms.com) to the inbox the access key was created with.
  // The access key is designed to be public; it only lets people send messages *to* you.
  mail: {
    web3formsKey: 'a2e90ae9-df8b-4ef8-b530-b8c4e2f5f496',
    fallbackEmail: 'nicoleyangyang1128@gmail.com', // used by the "open in your email app" link if sending fails
  },
};

/* Skills — the first three groups mirror the résumé's "lines of code" tiers. */
export const skills = [
  { id: 'daily', group: 'Daily drivers', note: '5,000+ lines', items: ['Python', 'Java', 'TypeScript', 'JavaScript', 'C++', 'React', 'Node.js'] },
  { id: 'solid', group: 'Comfortable', note: '1,000+ lines', items: ['SQL', 'PostgreSQL', 'MySQL', 'MongoDB', 'PHP', 'Django'] },
  { id: 'familiar', group: 'Familiar', items: ['C', 'Go', 'Bash', 'Clojure', 'Motoko'] },
  { id: 'web', group: 'Web', items: ['Next.js', 'Vue.js', 'Express', 'Tailwind CSS', 'Three.js', 'Redux Toolkit', 'React Flow'] },
  { id: 'data', group: 'Data & ML', items: ['NumPy', 'Pandas', 'scikit-learn', 'PyTorch', 'TensorFlow', 'OpenAI Gym', 'Topic modeling (LDA, KeyNMF)', 'R', 'Power BI', 'Excel'] },
  { id: 'cloud', group: 'Cloud & DevOps', items: ['Docker', 'Kubernetes', 'Linux', 'Git', 'Azure', 'AWS', 'GCP', 'Argo CD', 'Travis CI', 'OpenTofu'] },
  { id: 'tools', group: 'Tools', items: ['Figma', 'Jira', 'Wireshark', 'Bloomberg Terminal', 'Virtual machines'] },
  { id: 'spoken', group: 'Spoken languages', items: ['English', 'French', 'Chinese'] },
];
export const skill = (id) => skills.find((g) => g.id === id)?.items || [];

export const certifications = [
  { name: 'Microsoft Azure Fundamentals', code: 'AZ-900' },
  { name: 'Microsoft Security, Compliance & Identity Fundamentals', code: 'SC-900' },
  { name: 'Microsoft Azure AI Fundamentals', code: 'AI-900' },
  { name: 'AWS Certified Cloud Practitioner', code: 'AWS' },
  { name: 'Google Data Analytics Professional Certificate', code: 'Google' },
];

export const coursework = [
  {
    group: 'Computer science',
    items: ['Data Structures & Algorithms', 'Operating Systems', 'Object-Oriented Programming I & II', 'Advanced Program Design with C++',
      'Software Engineering', 'Principles of Programming Languages', 'System Hardware', 'Advanced ReactJS'],
  },
  {
    group: 'Data science & math',
    items: ['Statistical Programming with R', 'Applied Statistics', 'Applied Probability', 'Linear Algebra', 'Intro to Optimization',
      'Multivariable Calculus', 'Mathematics for Computer Science'],
  },
  {
    group: 'Fall 2026',
    items: ['Machine Learning', 'Intro to Deep Learning', 'Databases', 'Data Science Lab', 'Numerical Methods'],
  },
];

export const hackathons = ["Morgan Stanley — Code to Give", 'ConUHacks', 'Coveo Blitz'];

export const experience = [
  {
    slug: 'mackenzie',
    title: 'Quantitative Strategy Intern',
    org: 'Mackenzie Investments',
    orgShort: 'Mackenzie',
    date: 'May 2026 – Aug 2026',
    location: 'Toronto, ON',
    points: [
      'Engineered predictive features by adapting high-dimensional equity signals for systematic credit modeling.',
      'Automated end-to-end pipelines that clean and normalize disparate fixed-income datasets from Bloomberg and AWS.',
    ],
    stack: ['Python', 'NumPy', 'Pandas', 'scikit-learn', 'AWS', 'Bloomberg'],
  },
  {
    slug: 'ericsson',
    title: 'R&D Software Developer Intern',
    org: 'Ericsson',
    orgShort: 'Ericsson',
    date: 'Jan 2026 – Apr 2026',
    location: 'Montréal, QC',
    points: [
      'Researched and built proof-of-concept apps on IMS data channel infrastructure with real-time AI integration.',
      'Analyzed packet captures in Wireshark to validate protocol behavior and isolate latency, retransmissions and handshake failures across TCP/UDP flows.',
    ],
    stack: ['Java', 'JavaScript', 'IMS', 'Wireshark'],
  },
  {
    slug: 'national-bank',
    title: 'Data Engineering Intern',
    org: 'National Bank — Financial Markets & Treasury',
    orgShort: 'National Bank',
    date: 'Sep 2025 – Dec 2025',
    location: 'Montréal, QC',
    points: [
      'Developed and optimized Excel, SQL and Power BI data pipelines and dashboards for financial performance and liquidity monitoring.',
      'Automated recurring reporting with Python and Power Platform, improving efficiency and data accuracy.',
    ],
    stack: ['SQL', 'Python', 'Power BI', 'Power Platform', 'Excel'],
  },
  {
    slug: 'blue-marble',
    title: 'Software Engineering Contributor',
    org: 'The Blue Marble Academy',
    orgShort: 'Blue Marble',
    date: 'May 2025 – Aug 2025',
    location: 'King City, ON',
    points: [
      'Built the Mind-Map study tool for an AI-powered learning platform, with Python backend services.',
    ],
    stack: ['React', 'TypeScript', 'React Flow', 'Python'],
  },
  {
    slug: 'crmeb',
    title: 'Software Engineering Contributor',
    org: 'CRMEB E-commerce Platform (open source)',
    orgShort: 'CRMEB',
    date: 'Aug 2023 – Dec 2023',
    location: 'Remote · Gitee',
    points: [
      'Refined an open-source e-commerce platform, improving front-end responsiveness and back-end functionality for a better user experience.',
    ],
    stack: ['ThinkPHP', 'Vue.js', 'PHP'],
  },
  {
    slug: 'atta',
    title: 'Full-stack Developer (Volunteer)',
    org: 'Activism Through Technology and Art Society (ATTA)',
    orgShort: 'ATTA',
    date: 'Jul 2023 – Present',
    location: 'Vancouver, BC',
    points: [
      'Designed and deployed cloud-based applications that connect React front ends to Azure-hosted backend APIs.',
      'Built a React app that drives electronic origami hardware, which "breathes" to visualize air quality in cities around the world.',
    ],
    stack: ['React', 'Azure', 'Node.js'],
  },
];

export const education = [
  {
    slug: 'concordia',
    title: 'B.CompSc, Joint Major in Data Science',
    org: 'Concordia University',
    orgShort: 'Concordia',
    date: '2024 – 2027',
    location: 'Montréal, QC',
    points: [
      "cGPA 3.99 · Dean's List.",
      'Undergraduate Teaching Assistant.',
      'Member of the QUARCC club, learning quantitative research and trading.',
    ],
  },
  {
    slug: 'mcgill-fullstack',
    title: 'Full-stack JavaScript Development Certificate',
    org: 'McGill University',
    orgShort: 'McGill',
    date: 'Feb 2023 – Jul 2023',
    location: 'Montréal, QC',
    points: [
      'Built and maintained web applications with React.js and related technologies.',
      'Collaborated with teammates to ship a high-quality capstone project.',
      'Implemented responsive design with cross-browser compatibility.',
    ],
  },
];

/* Projects
   live:   URL of a working demo, or '' if there is none
   source: GitHub repository, or '' if the code isn't public
   badge:  label shown when there's neither (e.g. 'Research')
   cats:   used by the Projects app filters (AI, ML, Full-stack, Front-end);
           any other label only shows on the project page */
export const projects = [
  {
    slug: 'agent-framework-issues',
    name: 'LLM Agent Framework Issues',
    blurb: 'NSERC research on what breaks in AI agents',
    description: 'An empirical study of the issues developers report on LLM-based agentic frameworks. I built a reproducible Python pipeline for text cleaning, LDA and KeyNMF topic modeling, topic assignment and quarterly trend analysis, surfacing recurring concerns around agent workflows, token usage, model configuration and API integrations.',
    stack: ['Python', 'LDA', 'KeyNMF', 'LLMs'],
    cats: ['AI', 'ML'],
    image: 'assets/projects/agent-research.svg',
    live: '',
    source: '',
    badge: 'Research',
    note: 'This is ongoing research, so the code isn\'t public yet. Happy to walk you through it.',
  },
  {
    slug: 'dqn-trade-execution',
    name: 'DQN Trade Execution',
    blurb: 'Reinforcement learning for trade execution',
    description: 'A Deep Q-Network reinforcement-learning agent that learns how to execute trades with less market impact. In historical market simulations it cut market-impact costs by 12% compared with a time-weighted average price (TWAP) baseline.',
    stack: ['Python', 'OpenAI Gym', 'TensorFlow', 'PyTorch'],
    cats: ['AI', 'ML'],
    image: 'assets/projects/dqn-execution.svg',
    live: '',
    source: '',
    badge: 'ML project',
    note: 'The code isn\'t public. Happy to walk you through the approach and results.',
  },
  {
    slug: 'capybunny',
    name: 'CapyBunny Cursor',
    blurb: 'A capybara and a bunny that follow your cursor',
    description: 'A native cursor companion for macOS and Windows 11. Click for a kiss, right-click for some grooming, or shake the mouse until they get dizzy; leave it alone and they nap, then slip into a hot spring. It\'s a transparent, click-through overlay, built with Swift and AppKit on the Mac and C# and Win32 on Windows, so it stays out of the way, needs no special permissions and never goes online. The live demo recreates all ten interactions in the browser with Canvas and Web Audio. The character art is AI-generated; the hop animation and most sound effects are made with Python.',
    stack: ['Swift', 'C#', 'AppKit', 'Win32', 'Canvas', 'Web Audio', 'Python'],
    cats: ['Desktop', 'Front-end'],
    image: 'assets/projects/capybunny.jpg',
    live: 'https://baibai27.github.io/capybunny/', // served from this repo: capybunny/index.html
    source: '',
  },
  {
    slug: '3d-model',
    name: '3D Model',
    blurb: 'AI-assisted 3D T-shirt designer',
    description: 'A web-based 3D viewer for customizing a T-shirt model in real time. Users can generate logo ideas from an AI prompt and see them applied to the shirt instantly.',
    stack: ['React', 'Three.js', 'OpenAI'],
    cats: ['AI', 'Front-end'],
    image: 'assets/projects/3d-model.jpg',
    live: 'https://3d-model-five.vercel.app/',
    source: 'https://github.com/baibai27/threejs',
  },
  {
    slug: 'ai-summarizer',
    name: 'AI Summarizer',
    blurb: 'Summarize any article from its URL',
    description: 'Paste the URL of any article or web page and get a quick summary. Summaries are saved to the browser\'s local storage so you can come back to them later.',
    stack: ['React', 'REST API', 'Tailwind CSS'],
    cats: ['AI', 'Front-end'],
    image: 'assets/projects/ai-summarizer.jpg',
    live: 'https://ai-summarizer-mu.vercel.app/',
    source: 'https://github.com/baibai27/ai-summarizer',
  },
  {
    slug: 'ai-prompts',
    name: 'AI Prompt Sharing',
    blurb: 'Share and discover AI prompts',
    description: 'A full-stack platform where people share their AI prompts and stories, browse what others have written, and copy prompts with one click. Built with Next.js, Google sign-in and MongoDB.',
    stack: ['Next.js', 'Google Auth', 'MongoDB'],
    cats: ['AI', 'Full-stack'],
    image: 'assets/projects/ai-prompts.jpg',
    live: 'https://ai-prompts-one.vercel.app/',
    source: 'https://github.com/baibai27/ai-prompts',
  },
  {
    slug: 'imagify',
    name: 'Imagify',
    blurb: 'Transform images with AI',
    description: 'A MERN-stack app with AI features: upload an image and transform it into different styles, share results with the community, and download anything the community has shared.',
    stack: ['MERN', 'Stripe', 'Clerk', 'Cloudinary'],
    cats: ['AI', 'Full-stack'],
    image: 'assets/projects/imagify.jpg',
    live: '',
    source: 'https://github.com/baibai27/imagify',
  },
  {
    slug: 'dalle-clone',
    name: 'DALL·E Clone',
    blurb: 'Text-to-image with the OpenAI API',
    description: 'A DALL·E-style image generator built on the OpenAI API. Users generate images from a prompt, post them to a community feed, and download anything shared there.',
    stack: ['React', 'Express', 'MongoDB', 'OpenAI'],
    cats: ['AI', 'Full-stack'],
    image: 'assets/projects/dalle-clone.jpg',
    live: 'https://dalle-clone-hazel.vercel.app/',
    source: '', // repo is private: github.com/baibai27/dalle_clone
  },
  {
    slug: 'threads',
    name: 'Threads Clone',
    blurb: 'Social app with communities',
    description: 'A Threads-style social app: sign in, post, reply to threads, and join communities. Includes search across communities and posts.',
    stack: ['Next.js', 'Clerk', 'shadcn/ui'],
    cats: ['Full-stack'],
    image: 'assets/projects/threads.jpg',
    live: '',
    source: 'https://github.com/baibai27/threads',
  },
  {
    slug: 'pricewise',
    name: 'Pricewise',
    blurb: 'Track prices, get alerts on drops',
    description: 'A full-stack price tracker. Search for a product, follow its price history, and get an email the moment the price drops.',
    stack: ['Next.js', 'Bright Data', 'Headless UI'],
    cats: ['Full-stack'],
    image: 'assets/projects/pricewise.jpg',
    live: 'https://pricewise-steel.vercel.app/',
    source: 'https://github.com/baibai27/pricewise',
  },
  {
    slug: 'flexibble',
    name: 'Flexibble',
    blurb: 'Dribbble-style showcase for developers',
    description: 'A Dribbble-inspired showcase for developers: create an account, upload projects, like other people\'s work, and browse by category.',
    stack: ['Next.js', 'GraphQL', 'TypeScript'],
    cats: ['Full-stack'],
    image: 'assets/projects/flexibble.jpg',
    live: '',
    source: '', // repo is private: github.com/baibai27/flexibble
    badge: 'Private repo',
    note: 'The demo is offline and the repository is private. Happy to walk you through it.',
  },
  {
    slug: 'e-commerce',
    name: 'E-commerce Store',
    blurb: 'Storefront with Stripe checkout',
    description: 'A full-stack e-commerce site built with React and Strapi. Shoppers browse products, fill a cart and check out with Stripe; admins manage products and orders from a dashboard.',
    stack: ['React', 'Strapi', 'SQL', 'Stripe'],
    cats: ['Full-stack'],
    image: 'assets/projects/e-commerce.jpg',
    live: '',
    source: 'https://github.com/baibai27/e-commerce',
  },
  {
    slug: 'car-display',
    name: 'Car Showcase',
    blurb: 'Browse and search car models',
    description: 'A front-end catalogue for browsing cars and their specs, with search by manufacturer and model.',
    stack: ['Next.js', 'Tailwind CSS', 'RapidAPI'],
    cats: ['Front-end'],
    image: 'assets/projects/car-display.jpg',
    live: 'https://car-display-nine.vercel.app/',
    source: 'https://github.com/baibai27/car-display',
  },
  {
    slug: 'react-wiki',
    name: 'Rick & Morty Wiki',
    blurb: 'Characters, locations, episodes',
    description: 'A fan wiki for the Rick and Morty show: browse and search characters, locations and episodes.',
    stack: ['React', 'REST API', 'Bootstrap'],
    cats: ['Front-end'],
    image: 'assets/projects/react-wiki.jpg',
    live: 'https://react-wiki-three.vercel.app/',
    source: 'https://github.com/baibai27/react-wiki',
  },
  {
    slug: 'in-salon',
    name: 'IN-SALON',
    blurb: 'Website for a hair salon',
    description: 'A static website for a hair salon with a light, Japanese-inspired design. Visitors can browse services, prices and contact details.',
    stack: ['HTML', 'CSS', 'JavaScript'],
    cats: ['Front-end'],
    image: 'assets/projects/in-salon.jpg',
    live: 'https://salon-liart.vercel.app/',
    source: 'https://github.com/baibai27/in-salon',
  },
];

/* Small helpers used by several apps. */
export const projectStatus = (p) => (p.live ? 'Live demo' : p.source ? 'Source' : (p.badge || 'Private'));
export const mailtoHref = (subject = 'Hello from your portfolio', body = '') =>
  `mailto:${site.mail.fallbackEmail}?subject=${encodeURIComponent(subject)}${body ? `&body=${encodeURIComponent(body)}` : ''}`;
