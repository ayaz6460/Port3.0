import { Project, SkillCategory } from './types';

export const SKILLS: SkillCategory[] = [
  {
    title: 'Frontend',
    skills: ['HTML', 'CSS', 'JavaScript', 'React', 'Responsive UI/UX', 'Animations & Micro-interactions'],
  },
  {
    title: 'Backend',
    skills: ['Node.js', 'Express.js', 'REST APIs', 'Python', 'MySQL / PostgreSQL'],
  },
  {
    title: 'Integrations & Tools',
    skills: [
      'Payment Gateway Integration (Cashfree)',
      'Google Sheets Automation',
      'Vapi.ai Voice Agent',
      'PDF Generation with QR',
      'Bolt.new',
      'Git & GitHub',
    ],
  },
];

export const PROJECTS: Project[] = [
  {
    id: 1,
    title: 'AI Absence Notifier System',
    description:
      'A full-stack solution for colleges to automate absence calls to parents using Vapi.ai and Google Sheets. Supports multi-language parent detection.',
    tech: ['Node.js', 'Supabase', 'Vapi.ai', 'Google Sheets API', 'Webhooks'],
    image: '/work/voice.webp',
    githubLink: 'https://github.com/ayaz6460/Attendence-Voice-AI',
  },
  {
    id: 2,
    title: 'College Fee Payment System',
    description:
      'Complete fee-payment platform with Cashfree Gateway integration. Features dynamic PDF receipt generation with QR code verification.',
    tech: ['Node.js', 'Express', 'Supabase', 'Cashfree API', 'PDFKit'],
    image: '/work/fees.webp',
    githubLink: 'https://github.com/ayaz6460/Fee-',
  },
  {
    id: 11,
    title: 'QRollCall',
    description:
      'A fully automated QR based attendance tracking system with attendance notification to parents.',
    tech: ['React', 'PostgreSQL', 'Express'],
    image: '/work/roll.webp',
    githubLink: 'https://github.com/ayaz6460/QRollCall',
  },
  {
    id: 13,
    title: 'VigliNode',
    description:
      'A Website Health monitoring system which constantly checks if a website is working and notifies Admin and Subscribers about site downtime through email.',
    tech: ['HTML', 'Tailwind CSS', 'Typescript', 'NodeMailer', 'PostgreSQL'],
    image: '/work/monitor.webp',
    liveLink: 'https://health.iamayaz.me',
    githubLink: 'https://github.com/ayaz6460/health',
  },
  {
    id: 12,
    title: 'UniClash',
    description: 'A private social media platform only for students',
    tech: ['React', 'Supabase', 'TypeScript', 'PostgreSQL', 'Tailwind CSS'],
    image: '',
    liveLink: 'https://Uniclash.me',
    githubLink: 'https://github.com/ayaz6460/uniclashapp',
  },
  {
    id: 9,
    title: '3D Headphone Website',
    description:
      'Interactive 3D product showcase featuring immersive animations and high-fidelity 3D modeling.',
    tech: ['Three.js', 'React', 'WebGL', 'GSAP'],
    image: '',
    liveLink: 'https://3d.iamayaz.me',
    githubLink: 'https://github.com/ayaz6460/3D-Headphones',
  },
  {
    id: 10,
    title: 'URL Snake',
    description:
      'Play the classic snake game directly in the browser URL bar. A unique and interactive take on the classic game.',
    tech: ['HTML', 'CSS', 'JavaScript'],
    image: '/gameplay.gif',
    liveLink: '/snake',
    githubLink: 'https://github.com/ayaz6460/Portfoilio-Updated-/tree/main/public/snake',
  },
  {
    id: 3,
    title: 'Event Registration Website',
    description:
      'A modern animated website built for college fest registrations. High focus on UI/UX, fluid transitions, and preloading states.',
    tech: ['HTML', 'CSS', 'JavaScript', 'Bolt.new'],
    image: '',
  },
  {
    id: 4,
    title: 'Personal & Client Websites',
    description:
      'A collection of bespoke portfolio and business websites for startups, focusing on modern branding and responsive performance.',
    tech: ['HTML', 'CSS', 'JavaScript', 'UI/UX'],
    image: '',
  },
];

export const SOCIAL_LINKS = {
  github: 'https://github.com/ayaz6460',
  linkedin: 'https://www.linkedin.com/in/notayaz/',
  instagram: 'https://instagram.com/iam_ayaz.07',
  email: 'mailto:ayaz16318@gmail.com',
};
