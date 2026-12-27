import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowUpRight,
  BarChart3,
  Code2,
  Copy,
  Check,
  Globe,
  Layers,
  Linkedin,
  Mail,
  Megaphone,
  MessageCircle,
  Palette,
  Share2,
  Smartphone,
  Target,
  Zap,
} from 'lucide-react';

export interface PortfolioSiteData {
  name: string;
  surname: string;
  role: string;
  bio: string;
  about?: string;
  aboutImage?: string;
  contactImage?: string;
  profileImage: string;
  email: string;
  businessEmail?: string;
  whatsapp?: string;
  linkedin?: string;
  fiverr?: string;
  points?: string[];
  stats: {
    socialProjects: string;
    webApps: string;
    successRate: string;
  };
}

export function getFiverrUrl(raw?: string): string {
  const value = (raw || '').trim();
  if (!value) return 'https://www.fiverr.com/';
  if (/^https?:\/\//i.test(value)) return value;
  return `https://www.fiverr.com/${encodeURIComponent(value.replace(/^@/, ''))}`;
}

export function MediaImage({
  src,
  alt,
  className = '',
  fallbackIcon: FallbackIcon = Layers,
  fallbackLabel,
}: {
  src?: string;
  alt: string;
  className?: string;
  fallbackIcon?: React.ComponentType<{ className?: string }>;
  fallbackLabel?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#121624] via-[#0d1018] to-[#151828] text-[#9aa0ac] gap-2 p-4 text-center ${className}`}
      >
        <FallbackIcon className="w-8 h-8 text-[#b6f23a]/70" />
        {fallbackLabel && (
          <span className="text-xs font-medium text-[#f3f4f6]/80 truncate max-w-full">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

export function CounterValue({ value, className = '' }: { value: string; className?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);

  const numericTarget = parseInt((value || '').toString().replace(/[^0-9]/g, ''), 10) || 0;
  const suffix = (value || '').toString().replace(/[0-9]/g, '');

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !started.current) {
          started.current = true;
          const duration = 1500;
          const startTime = performance.now();
          const tick = (now: number) => {
            const p = Math.min((now - startTime) / duration, 1);
            const eased = 1 - Math.pow(1 - p, 4);
            setCount(Math.floor(numericTarget * eased));
            if (p < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [numericTarget]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {count}
      {suffix}
    </span>
  );
}

/* ---------------- HERO ---------------- */
export function HeroSection({
  siteData,
  onOpenContactModal,
}: {
  siteData: PortfolioSiteData;
  onOpenContactModal: () => void;
}) {
  const screenRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 6, ry: -8 });

  const handleMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (window.innerWidth < 900) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 10 + 2, ry: x * 12 - 2 });
  };

  const handleMouseLeave = () => {
    setTilt({ rx: 6, ry: -8 });
  };

  return (
    <header
      id="top"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative min-h-[92vh] flex items-center justify-center px-5 sm:px-8 lg:px-14 pt-28 pb-32 overflow-hidden"
      style={{ perspective: '1400px' }}
    >
      <div
        ref={screenRef}
        className="hero-screen relative z-10 w-full max-w-[1080px] grid grid-cols-1 md:grid-cols-[1.25fr_1fr] items-center gap-10 md:gap-12 p-7 sm:p-11 lg:p-14"
        style={{
          transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        }}
      >
        <div>
          <p className="text-sm sm:text-[15px] text-[#9aa0ac] mb-4 font-medium tracking-wide">
            {siteData.role}
          </p>
          <h1
            className="font-display font-extrabold tracking-[-0.03em] leading-[0.94] text-[#f3f4f6] mb-6"
            style={{ fontSize: 'clamp(3rem, 7.2vw, 6rem)', textWrap: 'balance' }}
          >
            {siteData.name}
            <br />
            <span className="text-outline">{siteData.surname}</span>
          </h1>
          <p className="text-[#9aa0ac] text-[15px] sm:text-base leading-relaxed max-w-[46ch] mb-8">
            {siteData.bio}
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href="#projects"
              className="px-6 py-3 rounded-full bg-[#b6f23a] text-[#0a0c10] font-semibold text-sm sm:text-[15px] hover:bg-[#c8fa58] transition-colors whitespace-nowrap shrink-0"
            >
              View my work
            </a>
            <a
              href={getFiverrUrl(siteData.fiverr)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#1dbf73] text-[#0a0c10] font-semibold text-sm sm:text-[15px] hover:bg-[#24d482] transition-colors whitespace-nowrap shrink-0"
            >
              <span className="font-display font-black leading-none text-base tracking-tight">fi</span>
              <span>Order on Fiverr</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
            <button
              type="button"
              onClick={onOpenContactModal}
              className="px-6 py-3 rounded-full border border-white/15 bg-white/[0.03] text-[#f3f4f6] font-semibold text-sm sm:text-[15px] hover:border-[#b6f23a]/70 hover:text-[#b6f23a] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Work with me
            </button>
          </div>
        </div>

        {/* Portrait stage with 2 orbiting 3D comet rings */}
        <div className="order-first md:order-none flex justify-center">
          <div className="relative w-[220px] sm:w-[270px] lg:w-[300px] aspect-[4/5]" style={{ perspective: '900px' }}>
            <div className="relative w-full h-full rounded-[24px] overflow-hidden border border-white/15 bg-[#0d1018] shadow-[0_24px_60px_rgba(0,0,0,0.65)] z-10">
              <MediaImage
                src={siteData.profileImage}
                alt={`${siteData.name} ${siteData.surname}`}
                className="w-full h-full object-cover object-top"
                fallbackLabel={`${siteData.name} ${siteData.surname}`}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#07080d]/55 via-transparent to-transparent pointer-events-none" />
            </div>
            <div aria-hidden="true" className="hero-orbit hero-orbit-a z-20">
              <i className="hero-ring">
                <b />
              </i>
            </div>
            <div aria-hidden="true" className="hero-orbit hero-orbit-b z-20">
              <i className="hero-ring">
                <b />
              </i>
            </div>
          </div>
        </div>
      </div>

      {/* Moving Perspective Grid Floor */}
      <div aria-hidden="true" className="hero-floor z-0" />
    </header>
  );
}

/* ---------------- TICKER ---------------- */
const TICKER_ITEMS = [
  'Graphic Design',
  'Social Media Marketing',
  'Full-Stack Web',
  'Social Media Management',
  'Brand Identity',
];

export function ServicesTicker() {
  const renderSet = (hidden?: boolean) => (
    <div aria-hidden={hidden} className="flex items-center gap-10 pr-10">
      {TICKER_ITEMS.map((item, i) => (
        <span
          key={`${item}-${i}`}
          className="inline-flex items-center gap-10 whitespace-nowrap font-display font-semibold tracking-tight text-[#9aa0ac]"
          style={{ fontSize: 'clamp(1.25rem, 2.8vw, 1.95rem)' }}
        >
          {item}
          <span aria-hidden="true" className="w-2 h-2 rounded-full bg-[#b6f23a] shrink-0" />
        </span>
      ))}
    </div>
  );

  return (
    <div aria-label="Core Services" className="marquee-wrap relative z-10 overflow-hidden border-y border-white/10 py-4 bg-white/[0.02]">
      <div className="marquee-track-left">
        {renderSet(false)}
        {renderSet(true)}
      </div>
    </div>
  );
}

/* ---------------- ABOUT ME ---------------- */
const TYPED_ROLES = [
  'full-stack developer',
  'graphic designer',
  'social media marketer',
];

export function AboutSection({
  siteData,
  onOpenAboutModal,
  onOpenContactModal,
}: {
  siteData: PortfolioSiteData;
  onOpenAboutModal: () => void;
  onOpenContactModal: () => void;
}) {
  const [roleIdx, setRoleIdx] = useState(0);
  const [subIdx, setSubIdx] = useState(TYPED_ROLES[0].length);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const current = TYPED_ROLES[roleIdx];
    const delay = deleting ? 45 : subIdx === current.length ? 1600 : 80;
    const timer = window.setTimeout(() => {
      if (!deleting && subIdx === current.length) {
        setDeleting(true);
      } else if (deleting && subIdx === 0) {
        setDeleting(false);
        setRoleIdx((i) => (i + 1) % TYPED_ROLES.length);
      } else {
        setSubIdx((s) => s + (deleting ? -1 : 1));
      }
    }, delay);
    return () => window.clearTimeout(timer);
  }, [subIdx, deleting, roleIdx]);

  const linkedinUrl = siteData.linkedin
    ? siteData.linkedin.startsWith('http')
      ? siteData.linkedin
      : `https://www.linkedin.com/in/${siteData.linkedin}/`
    : 'https://www.linkedin.com/in/mehedi-hasan-781014234/';

  const aboutCapabilities = [
    'Graphic design',
    'Social media marketing',
    'Web development',
    'Brand identity',
  ];

  return (
    <section id="about" className="relative z-10 max-w-[1160px] mx-auto px-5 sm:px-8 lg:px-14 py-20 lg:py-28">
      <div className="grid grid-cols-1 lg:grid-cols-[0.85fr_1.15fr] gap-14 lg:gap-20 items-center">
        {/* Left: Floating portrait + orbiting satellite icon ring */}
        <div className="relative flex items-center justify-center py-8" style={{ perspective: '1000px' }}>
          <div
            aria-hidden="true"
            className="absolute inset-8 rounded-full blur-[50px] pointer-events-none opacity-65"
            style={{
              background:
                'radial-gradient(circle, rgba(182,242,58,0.28), rgba(79,140,255,0.2) 55%, transparent 72%)',
            }}
          />
          <div
            className="relative w-full max-w-[340px] sm:max-w-[380px] aspect-[1/1.08]"
            style={{ ['--sat-d' as string]: 'clamp(300px, 38vw, 440px)' }}
          >
            <div className="about-float relative w-full h-full rounded-[24px] overflow-hidden border border-white/12 bg-[#0d1018]">
              <MediaImage
                src={siteData.aboutImage || siteData.profileImage}
                alt={`${siteData.name} ${siteData.surname}`}
                className="w-full h-full object-cover object-top"
                fallbackLabel={siteData.name}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#07080d]/85 via-transparent to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between gap-2 text-xs text-[#f3f4f6]">
                <span className="font-medium truncate">
                  {siteData.name} {siteData.surname}
                </span>
                <span className="text-[#b6f23a] whitespace-nowrap shrink-0">Creator & Builder</span>
              </div>
            </div>

            <div aria-hidden="true" className="sat-ring hidden sm:block">
              <div className="sat-pos" style={{ ['--a' as string]: '0deg' }}>
                <span className="sat-node">
                  <Code2 className="w-5 h-5" />
                </span>
              </div>
              <div className="sat-pos" style={{ ['--a' as string]: '120deg' }}>
                <span className="sat-node">
                  <Palette className="w-5 h-5" />
                </span>
              </div>
              <div className="sat-pos" style={{ ['--a' as string]: '240deg' }}>
                <span className="sat-node">
                  <Smartphone className="w-5 h-5" />
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Editorial intro + typed role + 3-step summary */}
        <div>
          <h2
            className="font-display font-extrabold tracking-[-0.03em] leading-none text-[#f3f4f6] mb-6"
            style={{ fontSize: 'clamp(2.25rem, 5vw, 3.75rem)', textWrap: 'balance' }}
          >
            About me
          </h2>
          <p className="text-lg sm:text-xl text-[#f3f4f6] leading-relaxed mb-5 max-w-[54ch]">
            I&apos;m {siteData.name} {siteData.surname}, a{' '}
            <span className="text-[#b6f23a] font-semibold">
              {TYPED_ROLES[roleIdx].slice(0, subIdx)}
            </span>
            <span className="typed-caret" />. I help brands and businesses grow with clean design, strategic marketing, and high-performance mobile and web apps.
          </p>
          <p className="text-[#9aa0ac] text-[15px] leading-relaxed max-w-[56ch] mb-6">
            From crafting visual identities and running high-converting campaigns to building Java &amp; XML Android apps like AddaSangi, I turn complex ideas into simple, reliable digital products.
          </p>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm text-[#f3f4f6]/85 mb-8">
            {aboutCapabilities.map((cap, idx) => (
              <React.Fragment key={cap}>
                <span>{cap}</span>
                {idx < aboutCapabilities.length - 1 && (
                  <span aria-hidden="true" className="text-[#b6f23a]">·</span>
                )}
              </React.Fragment>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-6 border-t border-white/10 mb-8">
            <div>
              <div className="font-mono text-xs text-[#b6f23a] mb-1 tabular-nums">01</div>
              <div className="font-semibold text-[#f3f4f6] mb-1">Listen</div>
              <p className="text-sm text-[#9aa0ac] leading-snug">Understand your goals, audience, and timeline.</p>
            </div>
            <div>
              <div className="font-mono text-xs text-[#4f8cff] mb-1 tabular-nums">02</div>
              <div className="font-semibold text-[#f3f4f6] mb-1">Build</div>
              <p className="text-sm text-[#9aa0ac] leading-snug">Design and develop with regular progress updates.</p>
            </div>
            <div>
              <div className="font-mono text-xs text-[#aa50ff] mb-1 tabular-nums">03</div>
              <div className="font-semibold text-[#f3f4f6] mb-1">Launch</div>
              <p className="text-sm text-[#9aa0ac] leading-snug">Test every detail carefully and go live smoothly.</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onOpenContactModal}
              className="px-6 py-3 rounded-full bg-[#b6f23a] text-[#0a0c10] font-semibold text-sm hover:bg-[#c8fa58] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Let&apos;s work together
            </button>
            <button
              type="button"
              onClick={onOpenAboutModal}
              className="px-6 py-3 rounded-full border border-white/15 bg-white/[0.03] text-[#f3f4f6] font-semibold text-sm hover:border-[#b6f23a]/70 hover:text-[#b6f23a] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Read full story
            </button>
            <a
              href={linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-white/15 bg-white/[0.03] text-[#f3f4f6] font-semibold text-sm hover:border-[#4f8cff]/70 hover:text-[#4f8cff] transition-colors whitespace-nowrap shrink-0"
            >
              <Linkedin className="w-4 h-4" />
              LinkedIn
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- SERVICES ---------------- */
const SERVICES = [
  {
    num: '01',
    title: 'Graphic Designing',
    desc: 'Logos, social media posts, banners, ads, and brand identity visuals built to stand out.',
    icon: Palette,
  },
  {
    num: '02',
    title: 'Social Media Marketing',
    desc: 'Data-driven social media strategies to expand brand awareness, reach audiences, and grow engagement.',
    icon: Megaphone,
  },
  {
    num: '03',
    title: 'Social Media Management',
    desc: 'Strategic content planning, post designing, captions, scheduling, and audience growth.',
    icon: Share2,
  },
  {
    num: '04',
    title: 'Web Development',
    desc: 'Fast, responsive business websites, portfolios, and web platforms designed to convert.',
    icon: Globe,
  },
];

export function ServicesSection({ whatsapp, fiverr }: { whatsapp?: string; fiverr?: string }) {
  const waBase = `https://wa.me/${(whatsapp || '+8801946406095').replace(/[^0-9]/g, '')}`;

  return (
    <section id="services" className="relative z-10 max-w-[1160px] mx-auto px-5 sm:px-8 lg:px-14 py-20 lg:py-28">
      <div className="mb-12">
        <h2
          className="font-display font-extrabold tracking-[-0.03em] leading-[1.02] text-[#f3f4f6] max-w-[16ch]"
          style={{ fontSize: 'clamp(2.25rem, 5vw, 3.75rem)', textWrap: 'balance' }}
        >
          What I can do for you
        </h2>
        <p className="text-[#9aa0ac] text-[15px] sm:text-base mt-4 max-w-[54ch] leading-relaxed">
          End-to-end creative, marketing, and development services tailored to help your brand grow online.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {SERVICES.map((svc, idx) => {
          const Icon = svc.icon;
          const waHref = `${waBase}?text=${encodeURIComponent(`Hi Mehedi, I would like to know more about ${svc.title}.`)}`;
          return (
            <motion.article
              key={svc.num}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.4, delay: idx * 0.04 }}
              className="svc-card p-6 flex flex-col h-full"
            >
              <div className="flex items-center justify-between mb-5">
                <span className="font-mono text-xs font-medium text-[#b6f23a] tabular-nums">{svc.num}</span>
                <Icon className="w-5 h-5 text-[#9aa0ac]" />
              </div>
              <h3 className="font-display font-bold text-lg text-[#f3f4f6] mb-2.5 leading-snug">
                {svc.title}
              </h3>
              <p className="text-sm text-[#9aa0ac] leading-relaxed mb-6 flex-grow">
                {svc.desc}
              </p>
              <a
                href={waHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#b6f23a] hover:text-[#d4ff73] transition-colors mt-auto w-fit"
              >
                Learn more
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </motion.article>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center gap-3 mt-10">
        <a
          href="#contact"
          className="px-6 py-3 rounded-full bg-[#b6f23a] text-[#0a0c10] font-semibold text-sm hover:bg-[#c8fa58] transition-colors whitespace-nowrap shrink-0"
        >
          Start a project
        </a>
        <a
          href={getFiverrUrl(fiverr)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-[#1dbf73]/60 bg-[#1dbf73]/10 text-[#1dbf73] font-semibold text-sm hover:bg-[#1dbf73] hover:text-[#0a0c10] transition-colors whitespace-nowrap shrink-0"
        >
          <span>Order on Fiverr</span>
          <ArrowUpRight className="w-4 h-4" />
        </a>
        <a
          href="#projects"
          className="px-6 py-3 rounded-full border border-white/15 bg-white/[0.03] text-[#f3f4f6] font-semibold text-sm hover:border-[#b6f23a]/70 hover:text-[#b6f23a] transition-colors whitespace-nowrap shrink-0"
        >
          See my work
        </a>
      </div>
    </section>
  );
}

/* ---------------- SKILLS & TOOLS ---------------- */
const SKILLS = [
  { name: 'Graphic Design', pct: 92, desc: 'Logos, posters, mockups, and brand identity systems.', color: '#b6f23a', stroke: 'lime' },
  { name: 'Social Media Marketing', pct: 90, desc: 'Audience growth, content strategy, and page engagement.', color: '#4f8cff', stroke: 'blue' },
  { name: 'Social Media Management', pct: 89, desc: 'Content calendars, creatives, scheduling, and community.', color: '#aa50ff', stroke: 'purple' },
  { name: 'Web Development', pct: 85, desc: 'Responsive React, Firebase, and full-stack web apps.', color: '#b6f23a', stroke: 'lime' },
];

const TOOLS_ROW_1 = ['Canva', 'Photoshop', 'Illustrator', 'Figma', 'Android Studio', 'Java & XML', 'CapCut'];
const TOOLS_ROW_2 = ['React', 'TypeScript', 'Tailwind CSS', 'Firebase', 'Meta Ads', 'Google Ads', 'HTML & CSS'];

function SkillRing({ pct, color }: { pct: number; color: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    obs.observe(node);
    return () => obs.disconnect();
  }, []);

  const r = 34;
  const circ = 2 * Math.PI * r;
  const offset = visible ? circ * (1 - pct / 100) : circ;

  return (
    <div ref={ref} className="relative w-20 h-20 shrink-0 flex items-center justify-center">
      <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
        <circle cx="40" cy="40" r={r} fill="none" stroke="rgba(255,255,255,0.09)" strokeWidth="6" />
        <circle
          cx="40"
          cy="40"
          r={r}
          fill="none"
          stroke={color}
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          style={{
            transition: 'stroke-dashoffset 1100ms cubic-bezier(0.16, 1, 0.3, 1)',
            filter: `drop-shadow(0 0 6px ${color}66)`,
          }}
        />
      </svg>
      <span className="absolute font-display font-bold text-base text-[#f3f4f6] tabular-nums">
        <CounterValue value={`${pct}%`} />
      </span>
    </div>
  );
}

export function SkillsSection() {
  return (
    <section id="skills" className="relative z-10 max-w-[1160px] mx-auto px-5 sm:px-8 lg:px-14 py-20 lg:py-28">
      <div className="mb-12">
        <h2
          className="font-display font-extrabold tracking-[-0.03em] leading-none text-[#f3f4f6]"
          style={{ fontSize: 'clamp(2.25rem, 5vw, 3.75rem)' }}
        >
          Skills &amp; tools
        </h2>
        <p className="text-[#9aa0ac] text-[15px] sm:text-base mt-4 max-w-[54ch] leading-relaxed">
          Core disciplines I bring to every project and the tools I rely on daily.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-14">
        {SKILLS.map((sk) => (
          <div
            key={sk.name}
            className="relative overflow-hidden rounded-[22px] border border-white/12 bg-gradient-to-br from-white/[0.06] to-white/[0.02] p-5 flex items-center gap-5 hover:border-white/25 transition-colors"
          >
            <div
              aria-hidden="true"
              className="absolute -right-12 -top-12 w-36 h-36 rounded-full opacity-20 pointer-events-none"
              style={{ background: `radial-gradient(circle, ${sk.color}, transparent 70%)` }}
            />
            <SkillRing pct={sk.pct} color={sk.color} />
            <div className="relative z-10 min-w-0">
              <h3 className="font-display font-bold text-lg text-[#f3f4f6] mb-1 truncate">{sk.name}</h3>
              <p className="text-sm text-[#9aa0ac] leading-snug">{sk.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <h3 className="font-display font-bold text-xl text-[#f3f4f6] mb-5">Tools I work with</h3>
      <div className="space-y-3 overflow-hidden">
        <div className="marquee-wrap overflow-hidden">
          <div className="marquee-track-left">
            {[...TOOLS_ROW_1, ...TOOLS_ROW_1].map((tool, i) => (
              <span key={`${tool}-1-${i}`} className="tool-item mr-3">
                <span
                  aria-hidden="true"
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{
                    background: ['#b6f23a', '#4f8cff', '#aa50ff'][i % 3],
                    boxShadow: `0 0 8px ${['#b6f23a', '#4f8cff', '#aa50ff'][i % 3]}`,
                  }}
                />
                {tool}
              </span>
            ))}
          </div>
        </div>
        <div className="marquee-wrap overflow-hidden">
          <div className="marquee-track-right">
            {[...TOOLS_ROW_2, ...TOOLS_ROW_2].map((tool, i) => (
              <span key={`${tool}-2-${i}`} className="tool-item mr-3">
                <span
                  aria-hidden="true"
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{
                    background: ['#4f8cff', '#aa50ff', '#b6f23a'][i % 3],
                    boxShadow: `0 0 8px ${['#4f8cff', '#aa50ff', '#b6f23a'][i % 3]}`,
                  }}
                />
                {tool}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- PROCESS ---------------- */
const STEPS = [
  { num: '01', title: 'Discovery', desc: 'We discuss your business, target audience, and clear goals.', stroke: 'text-outline-lime' },
  { num: '02', title: 'Plan', desc: 'I map out a clear roadmap, design direction, and delivery timeline.', stroke: 'text-outline-blue' },
  { num: '03', title: 'Design & Build', desc: 'I create the visuals, campaign, app, or website with your feedback.', stroke: 'text-outline-purple' },
  { num: '04', title: 'Launch & Support', desc: 'Everything goes live tested and polished, with ongoing support.', stroke: 'text-outline-lime' },
];

export function ProcessSection() {
  return (
    <section id="process" className="relative z-10 max-w-[1160px] mx-auto px-5 sm:px-8 lg:px-14 py-20 lg:py-24">
      <div className="mb-10">
        <h2
          className="font-display font-extrabold tracking-[-0.03em] leading-none text-[#f3f4f6]"
          style={{ fontSize: 'clamp(2.25rem, 5vw, 3.75rem)' }}
        >
          How I work
        </h2>
        <p className="text-[#9aa0ac] text-[15px] sm:text-base mt-4 max-w-[50ch] leading-relaxed">
          Four simple steps from initial idea to finished launch.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {STEPS.map((st) => (
          <div
            key={st.num}
            className="rounded-[22px] border border-white/12 bg-gradient-to-b from-white/[0.06] to-white/[0.02] p-6 hover:border-[#b6f23a]/60 hover:-translate-y-1.5 transition-all duration-200"
          >
            <span className={`font-display font-extrabold text-[40px] leading-none block mb-4 tabular-nums ${st.stroke}`}>
              {st.num}
            </span>
            <h3 className="font-display font-bold text-lg text-[#f3f4f6] mb-2">{st.title}</h3>
            <p className="text-sm text-[#9aa0ac] leading-relaxed">{st.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

/* ---------------- PARTNERSHIPS + 3D KNOT + STATS ---------------- */
export function PartnershipsSection({
  siteData,
  onOpenContactModal,
}: {
  siteData: PortfolioSiteData;
  onOpenContactModal: () => void;
}) {
  return (
    <section id="partnerships" className="relative z-10 max-w-[1160px] mx-auto px-5 sm:px-8 lg:px-14 py-14 lg:py-20">
      <div className="grid grid-cols-1 lg:grid-cols-[1.25fr_1fr] gap-10 items-center rounded-[24px] border border-white/12 bg-white/[0.03] backdrop-blur-md p-7 sm:p-11 lg:p-14">
        <div>
          <h2
            className="font-display font-extrabold tracking-[-0.03em] leading-[1.03] text-[#f3f4f6] max-w-[18ch]"
            style={{ fontSize: 'clamp(1.9rem, 4vw, 3rem)', textWrap: 'balance' }}
          >
            Open to brand and project collaborations
          </h2>
          <p className="text-[#9aa0ac] text-[15px] leading-relaxed mt-4 max-w-[48ch]">
            Available for freelance design, Android app builds, web platforms, and performance marketing partnerships.
          </p>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#f3f4f6]/80 my-6">
            <span>Remote Friendly</span>
            <span aria-hidden="true" className="text-[#b6f23a]">·</span>
            <span>AddaSangi Creator</span>
            <span aria-hidden="true" className="text-[#b6f23a]">·</span>
            <span>Narail, Dhaka, BD</span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onOpenContactModal}
              className="px-6 py-3 rounded-full bg-[#b6f23a] text-[#0a0c10] font-semibold text-sm hover:bg-[#c8fa58] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Discuss a project
            </button>
            <a
              href="#projects"
              className="px-6 py-3 rounded-full border border-white/15 bg-white/[0.03] text-[#f3f4f6] font-semibold text-sm hover:border-[#b6f23a]/70 hover:text-[#b6f23a] transition-colors whitespace-nowrap shrink-0"
            >
              See my work
            </a>
          </div>
        </div>

        <div>
          <div aria-hidden="true" className="knot">
            <i />
            <i />
            <i />
          </div>
          <div className="grid grid-cols-2 gap-x-8 gap-y-6">
            <div>
              <div className="font-display font-extrabold text-[clamp(2rem,4vw,3rem)] text-[#b6f23a] leading-none tracking-tight">
                <CounterValue value={siteData.stats.socialProjects} />
              </div>
              <div className="text-xs text-[#9aa0ac] mt-1.5">Social Projects</div>
            </div>
            <div>
              <div className="font-display font-extrabold text-[clamp(2rem,4vw,3rem)] text-[#b6f23a] leading-none tracking-tight">
                <CounterValue value={siteData.stats.webApps} />
              </div>
              <div className="text-xs text-[#9aa0ac] mt-1.5">Web &amp; Mobile Apps</div>
            </div>
            <div>
              <div className="font-display font-extrabold text-[clamp(2rem,4vw,3rem)] text-[#b6f23a] leading-none tracking-tight">
                <CounterValue value={siteData.stats.successRate} />
              </div>
              <div className="text-xs text-[#9aa0ac] mt-1.5">Success Rate</div>
            </div>
            <div>
              <div className="font-display font-extrabold text-[clamp(2rem,4vw,3rem)] text-[#b6f23a] leading-none tracking-tight">
                <CounterValue value="100%" />
              </div>
              <div className="text-xs text-[#9aa0ac] mt-1.5">Mobile Friendly</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- CONTACT FORM SECTION ---------------- */
export function ContactSection({
  siteData,
  copiedId,
  onCopy,
  onOpenContactModal,
}: {
  siteData: PortfolioSiteData;
  copiedId: string | null;
  onCopy: (e: React.MouseEvent, text: string) => void;
  onOpenContactModal: () => void;
}) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [business, setBusiness] = useState('');
  const [service, setService] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const waNumber = (siteData.whatsapp || '+8801946406095').replace(/[^0-9]/g, '');
  const composedText = [
    `Hello ${siteData.name},`,
    name ? `Name: ${name}` : '',
    email ? `Email: ${email}` : '',
    business ? `Business: ${business}` : '',
    service ? `Service: ${service}` : '',
    message ? `Details: ${message}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const waHref = `https://wa.me/${waNumber}?text=${encodeURIComponent(composedText || 'Hi Mehedi, I would like to discuss a project.')}`;
  const mailHref = `mailto:${siteData.businessEmail || siteData.email}?subject=${encodeURIComponent(
    service ? `Project Inquiry: ${service}` : 'Project Inquiry'
  )}&body=${encodeURIComponent(composedText)}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <section id="contact" className="relative z-10 max-w-[1160px] mx-auto px-5 sm:px-8 lg:px-14 pt-20 pb-16">
      <div className="grid grid-cols-1 lg:grid-cols-[0.9fr_1.1fr] gap-12 items-start">
        <div>
          <h2
            className="font-display font-extrabold tracking-[-0.03em] leading-[1.02] text-[#f3f4f6] mb-4"
            style={{ fontSize: 'clamp(2.25rem, 5vw, 3.75rem)', textWrap: 'balance' }}
          >
            Contact me
          </h2>
          <p className="text-[#9aa0ac] text-[15px] sm:text-base leading-relaxed max-w-[44ch] mb-8">
            Have a project in mind or want to collaborate? Send a message directly on WhatsApp or Email.
          </p>

          <div className="space-y-4 mb-8">
            {siteData.whatsapp && (
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-white/10">
                <div className="min-w-0">
                  <div className="text-xs text-[#9aa0ac] mb-0.5">WhatsApp</div>
                  <a
                    href={`https://wa.me/${waNumber}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm sm:text-base font-semibold text-[#f3f4f6] hover:text-[#b6f23a] transition-colors tabular-nums"
                  >
                    {siteData.whatsapp}
                  </a>
                </div>
                <button
                  type="button"
                  onClick={(e) => onCopy(e, siteData.whatsapp!)}
                  aria-label="Copy WhatsApp number"
                  className="p-2.5 rounded-xl border border-white/12 bg-white/[0.03] text-[#9aa0ac] hover:text-[#b6f23a] hover:border-[#b6f23a]/50 transition-colors shrink-0 cursor-pointer"
                >
                  {copiedId === siteData.whatsapp ? <Check className="w-4 h-4 text-[#b6f23a]" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            )}

            <div className="flex items-center justify-between gap-4 pb-4 border-b border-white/10">
              <div className="min-w-0">
                <div className="text-xs text-[#9aa0ac] mb-0.5">Personal Email</div>
                <a
                  href={`mailto:${siteData.email}`}
                  className="text-sm sm:text-base font-semibold text-[#f3f4f6] hover:text-[#b6f23a] transition-colors truncate block"
                >
                  {siteData.email}
                </a>
              </div>
              <button
                type="button"
                onClick={(e) => onCopy(e, siteData.email)}
                aria-label="Copy personal email"
                className="p-2.5 rounded-xl border border-white/12 bg-white/[0.03] text-[#9aa0ac] hover:text-[#b6f23a] hover:border-[#b6f23a]/50 transition-colors shrink-0 cursor-pointer"
              >
                {copiedId === siteData.email ? <Check className="w-4 h-4 text-[#b6f23a]" /> : <Copy className="w-4 h-4" />}
              </button>
            </div>

            {siteData.businessEmail && (
              <div className="flex items-center justify-between gap-4 pb-4 border-b border-white/10">
                <div className="min-w-0">
                  <div className="text-xs text-[#9aa0ac] mb-0.5">Business Email</div>
                  <a
                    href={`mailto:${siteData.businessEmail}`}
                    className="text-sm sm:text-base font-semibold text-[#f3f4f6] hover:text-[#b6f23a] transition-colors truncate block"
                  >
                    {siteData.businessEmail}
                  </a>
                </div>
                <button
                  type="button"
                  onClick={(e) => onCopy(e, siteData.businessEmail!)}
                  aria-label="Copy business email"
                  className="p-2.5 rounded-xl border border-white/12 bg-white/[0.03] text-[#9aa0ac] hover:text-[#b6f23a] hover:border-[#b6f23a]/50 transition-colors shrink-0 cursor-pointer"
                >
                  {copiedId === siteData.businessEmail ? <Check className="w-4 h-4 text-[#b6f23a]" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            )}

            <div className="flex items-center justify-between gap-4 pb-4 border-b border-white/10">
              <div className="min-w-0">
                <div className="text-xs text-[#9aa0ac] mb-0.5">Fiverr</div>
                <a
                  href={getFiverrUrl(siteData.fiverr)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm sm:text-base font-semibold text-[#1dbf73] hover:text-[#b6f23a] transition-colors truncate block"
                >
                  {siteData.fiverr?.trim() || 'Visit Fiverr profile'}
                </a>
              </div>
              {siteData.fiverr?.trim() ? (
                <button
                  type="button"
                  onClick={(e) => onCopy(e, siteData.fiverr!.trim())}
                  aria-label="Copy Fiverr profile"
                  className="p-2.5 rounded-xl border border-white/12 bg-white/[0.03] text-[#9aa0ac] hover:text-[#b6f23a] hover:border-[#b6f23a]/50 transition-colors shrink-0 cursor-pointer"
                >
                  {copiedId === siteData.fiverr.trim() ? <Check className="w-4 h-4 text-[#b6f23a]" /> : <Copy className="w-4 h-4" />}
                </button>
              ) : (
                <a
                  href="https://www.fiverr.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Open Fiverr"
                  className="p-2.5 rounded-xl border border-white/12 bg-white/[0.03] text-[#1dbf73] hover:border-[#1dbf73]/60 transition-colors shrink-0"
                >
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenContactModal}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-full border border-white/15 bg-white/[0.03] text-sm font-semibold text-[#f3f4f6] hover:border-[#b6f23a]/70 hover:text-[#b6f23a] transition-colors cursor-pointer"
          >
            <Mail className="w-4 h-4" />
            View all contact channels
          </button>
        </div>

        {/* Contact Form */}
        <form
          onSubmit={handleSubmit}
          className="rounded-[24px] border border-white/12 bg-white/[0.03] backdrop-blur-md p-6 sm:p-9 space-y-5"
        >
          <p className="text-xs text-[#9aa0ac]">Fields marked * are required.</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-2 text-xs font-medium text-[#f3f4f6]">
              <span>Full Name *</span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setSubmitted(false);
                }}
                placeholder="Your full name"
                className="w-full rounded-[14px] border border-white/15 bg-white/[0.05] px-4 py-3 text-sm text-[#f3f4f6] placeholder:text-[#9aa0ac]/60 focus:outline-none focus:border-[#b6f23a] transition-colors"
              />
            </label>
            <label className="block space-y-2 text-xs font-medium text-[#f3f4f6]">
              <span>Email Address *</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setSubmitted(false);
                }}
                placeholder="you@company.com"
                className="w-full rounded-[14px] border border-white/15 bg-white/[0.05] px-4 py-3 text-sm text-[#f3f4f6] placeholder:text-[#9aa0ac]/60 focus:outline-none focus:border-[#b6f23a] transition-colors"
              />
            </label>
            <label className="block space-y-2 text-xs font-medium text-[#f3f4f6]">
              <span>Business Name</span>
              <input
                type="text"
                value={business}
                onChange={(e) => {
                  setBusiness(e.target.value);
                  setSubmitted(false);
                }}
                placeholder="Your business"
                className="w-full rounded-[14px] border border-white/15 bg-white/[0.05] px-4 py-3 text-sm text-[#f3f4f6] placeholder:text-[#9aa0ac]/60 focus:outline-none focus:border-[#b6f23a] transition-colors"
              />
            </label>
            <label className="block space-y-2 text-xs font-medium text-[#f3f4f6]">
              <span>Service Required *</span>
              <select
                required
                value={service}
                onChange={(e) => {
                  setService(e.target.value);
                  setSubmitted(false);
                }}
                className="w-full rounded-[14px] border border-white/15 bg-[#0d1018] px-4 py-3 text-sm text-[#f3f4f6] focus:outline-none focus:border-[#b6f23a] transition-colors"
              >
                <option value="">Select a service</option>
                {SERVICES.map((s) => (
                  <option key={s.num} value={s.title}>
                    {s.title}
                  </option>
                ))}
                <option value="Multiple Services">Multiple Services</option>
              </select>
            </label>
          </div>

          <label className="block space-y-2 text-xs font-medium text-[#f3f4f6]">
            <span>Project Details *</span>
            <textarea
              required
              rows={4}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                setSubmitted(false);
              }}
              placeholder="Tell me about your goals, timeline, and project requirements..."
              className="w-full rounded-[14px] border border-white/15 bg-white/[0.05] px-4 py-3 text-sm text-[#f3f4f6] placeholder:text-[#9aa0ac]/60 focus:outline-none focus:border-[#b6f23a] transition-colors resize-y"
            />
          </label>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#b6f23a] text-[#0a0c10] font-semibold text-sm hover:bg-[#c8fa58] transition-colors whitespace-nowrap shrink-0"
            >
              <MessageCircle className="w-4 h-4" />
              Send on WhatsApp
            </a>
            <a
              href={mailHref}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-white/15 bg-white/[0.03] text-[#f3f4f6] font-semibold text-sm hover:border-[#b6f23a]/70 hover:text-[#b6f23a] transition-colors whitespace-nowrap shrink-0"
            >
              <Mail className="w-4 h-4" />
              Send by Email
            </a>
            <button
              type="submit"
              className="px-4 py-3 text-xs font-semibold text-[#9aa0ac] hover:text-[#f3f4f6] transition-colors cursor-pointer"
            >
              Preview message
            </button>
          </div>

          {submitted && (
            <div className="rounded-[14px] border border-[#b6f23a]/30 bg-[#b6f23a]/[0.06] p-4 text-xs text-[#f3f4f6] leading-relaxed">
              <div className="font-semibold text-[#b6f23a] mb-1">Message ready to send</div>
              <pre className="whitespace-pre-wrap font-sans text-[#f3f4f6]/85">{composedText}</pre>
            </div>
          )}
        </form>
      </div>
    </section>
  );
}
