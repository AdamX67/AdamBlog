export interface IdentityAngle {
  id: string;
  label: string;
  statement: string;
  subline: string;
}

export interface ApproachItem {
  number: string;
  title: string;
  description: string;
}

export interface AppShowcaseItem {
  id: string;
  index: string;
  name: string;
  category: string;
  host: string;
  domain: string;
  url: string;
  summary: string;
  details: string;
  highlights: string[];
  imageSrc: string;
  imageAlt: string;
}

export const SITE_EMAIL = 'adamle11046@gmail.com';

export const HERO_IMAGE = {
  src: '/src/assets/images/hero_minimal_desk_1796993483021.jpg',
  alt: 'Minimal pale oak desk with a matte silver laptop, cobalt blue notebook, ceramic espresso cup, and morning window light',
};

export const IDENTITY_ANGLES: IdentityAngle[] = [
  {
    id: 'vibe-coder',
    label: 'Vibe coder',
    statement: "I'm a vibe coder.",
    subline:
      'I turn late-night sparks into clean, fast web apps—skipping the bloat and shipping straight to the browser.',
  },
  {
    id: 'app-maker',
    label: 'App maker',
    statement: 'I build small, sharp apps.',
    subline:
      'Focused single-purpose web experiences designed to load in an instant and feel effortless from the very first click.',
  },
  {
    id: 'web-tinkerer',
    label: 'Web tinkerer',
    statement: 'I ship ideas on the edge.',
    subline:
      'From playful interactive experiments to daily utilities, everything lives at a real link anyone can open right away.',
  },
];

export const APPROACH_ITEMS: ApproachItem[] = [
  {
    number: '01.',
    title: 'Follow the spark',
    description:
      'Build while the idea still feels electric. Keep momentum high so concepts turn into real interactive pages in hours, not months.',
  },
  {
    number: '02.',
    title: 'Keep it quiet',
    description:
      'Strip away clutter until only the essential interaction remains. Clean typography, generous space, and zero visual noise.',
  },
  {
    number: '03.',
    title: 'Ship real links',
    description:
      'Every project is deployed live on Cloudflare Workers so there is nothing to install—just click a link and jump straight in.',
  },
];

export const MY_APPS: AppShowcaseItem[] = [
  {
    id: 'castale',
    index: '01',
    name: 'Castale',
    category: 'Web App',
    host: 'Cloudflare Workers',
    domain: 'castale.adamle11046.workers.dev',
    url: 'https://castale.adamle11046.workers.dev',
    summary:
      'A clean, lightweight web experience built with calm minimal craft and served instantaneously from the edge.',
    details:
      'Castale is one of Adam’s flagship vibe-coded web builds—designed around direct browser access, fast edge delivery on Cloudflare Workers, and an uncluttered interface that stays memorable.',
    highlights: [
      'Instant browser launch with zero downloads',
      'Served globally via Cloudflare Workers',
      'Minimal, distraction-free interface design',
    ],
    imageSrc: '/src/assets/images/app_castale_preview_1796993483401.jpg',
    imageAlt: 'Minimalist Swiss architectural print representing the Castale web app',
  },
  {
    id: 'snakebyte',
    index: '02',
    name: 'Snakebyte',
    category: 'Arcade Web App',
    host: 'Cloudflare Workers',
    domain: 'snakebyte.adamle11046.workers.dev',
    url: 'https://snakebyte.adamle11046.workers.dev',
    summary:
      'Snappy, kinetic browser-native play inspired by classic grid movement—sharp, responsive, and ready in one click.',
    details:
      'Snakebyte brings crisp, responsive arcade energy directly to the browser. Built with tight feedback loops and hosted on Cloudflare Workers so you can open the link and play immediately.',
    highlights: [
      'Crisp grid-based interactive browser play',
      'Fast edge hosting on Cloudflare Workers',
      'Zero friction—open the URL and jump right in',
    ],
    imageSrc: '/src/assets/images/app_snakebyte_preview_1796993484767.jpg',
    imageAlt: 'Minimalist geometric ribbon print on a fine grid representing the Snakebyte web app',
  },
];
