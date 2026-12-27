import { motion, AnimatePresence } from 'motion/react';
import { 
  Github, 
  Linkedin, 
  Mail, 
  ExternalLink, 
  Code2, 
  Briefcase, 
  User, 
  Layers,
  ChevronRight,
  ArrowLeft,
  Globe,
  Smartphone,
  Plus,
  Trash2,
  Save,
  LogOut,
  X,
  Edit2,
  Lock,
  ShieldAlert,
  Image as ImageIcon,
  Zap,
  Copy,
  Check,
  Menu,
  MessageCircle
} from 'lucide-react';
import React, { useState, useEffect, useRef, Suspense, lazy } from 'react';
import { 
  auth, 
  db, 
  signIn, 
  logout, 
  handleFirestoreError, 
  OperationType,
  loginWithEmail
} from './lib/firebase';
import { onAuthStateChanged, User as FirebaseUser } from 'firebase/auth';
import { 
  collection, 
  onSnapshot, 
  query, 
  orderBy, 
  doc, 
  setDoc, 
  deleteDoc, 
  getDoc
} from 'firebase/firestore';

import { Logo } from './components/Logo';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import {
  HeroSection,
  ServicesTicker,
  AboutSection,
  ServicesSection,
  SkillsSection,
  ProcessSection,
  PartnershipsSection,
  ContactSection,
  MediaImage,
} from './components/PortfolioSections';

// Lazy load admin components to speed up initial site load
const AdminDashboard = lazy(() => import('./components/AdminComponents').then(module => ({ default: module.AdminDashboard })));

// --- Error Handling ---
// handleFirestoreError is imported from ./lib/firebase

// --- Types ---
interface SiteSettings {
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

interface Project {
  id: string;
  title: string;
  description: string;
  link?: string;
  github?: string;
  type: 'web' | 'app' | 'graphic' | 'digital' | 'cpa' | 'other';
  image: string;
  appLogo?: string;
  gallery?: string[];
  order: number;
  dateReceived?: string;
  completionTime?: string;
  downloadUrl?: string;
  downloadFileName?: string;
}

interface Blog {
  id: string;
  title: string;
  content: string;
  image: string;
  gallery?: string[];
  date: string;
  order: number;
}

interface Experience {
  id: string;
  company: string;
  role: string;
  period: string;
  description: string;
  order: number;
  logo?: string;
}

// --- Components ---

function Section({ title, id, children, icon: Icon }: { title: string; id: string; children: React.ReactNode; icon: any }) {
  return (
    <section id={id} className="py-24 border-t border-neutral-900">
      <div className="flex items-center gap-3 mb-12">
        <div className="p-2 rounded-lg bg-neutral-900 border border-neutral-800">
          <Icon className="w-5 h-5 text-neutral-400" />
        </div>
        <h2 className="text-xs font-black uppercase tracking-[0.4em] text-neutral-600">{title}</h2>
      </div>
      {children}
    </section>
  );
}

function Counter({ value }: { value: string }) {
  const [count, setCount] = useState(0);
  const nodeRef = useRef<HTMLDivElement>(null);
  const isInView = useRef(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !isInView.current) {
          isInView.current = true;
          startAnimation();
        }
      },
      { threshold: 0.1 }
    );

    if (nodeRef.current) observer.observe(nodeRef.current);
    return () => observer.disconnect();
  }, [value]);

  const startAnimation = () => {
    const target = parseInt(value) || 0;
    const duration = 2000; // 2 seconds
    const start = 0;
    const startTime = performance.now();

    const update = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4); // Quart ease out
      
      const current = Math.floor(start + (target - start) * eased);
      setCount(current);

      if (progress < 1) {
        requestAnimationFrame(update);
      }
    };

    requestAnimationFrame(update);
  };

  const suffix = (value || '').toString().replace(/[0-9]/g, '');

  return (
    <div ref={nodeRef} className="text-4xl lg:text-5xl font-black mb-1 italic text-indigo-500 tracking-tighter">
      {count}{suffix}
    </div>
  );
}

function GalleryModal({ images, onClose, title }: { images: string[]; onClose: () => void; title: string }) {
  const [active, setActive] = useState(0);
  
  return (
    <div className="fixed inset-0 z-[200] bg-[#07080d]/95 backdrop-blur-xl flex flex-col p-4 md:p-10 overflow-hidden">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h3 className="font-display text-xl md:text-2xl font-bold text-[#f3f4f6] tracking-tight">{title}</h3>
          <p className="text-xs text-[#9aa0ac] tabular-nums mt-0.5">{active + 1} / {images.length}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close gallery"
          className="p-3 bg-white/[0.05] border border-white/12 text-[#f3f4f6] rounded-full hover:border-[#b6f23a]/60 hover:text-[#b6f23a] transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>
      </div>
      
      <div className="flex-grow flex flex-col md:flex-row gap-6 items-center justify-center min-h-0">
        <div className="w-full md:w-3/4 h-full relative flex items-center justify-center min-h-0">
          <AnimatePresence mode="wait">
            <motion.img 
              key={active}
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.03 }}
              src={images[active]}
              referrerPolicy="no-referrer"
              alt={`${title} image ${active + 1}`}
              className="max-w-full max-h-full w-auto h-auto object-contain rounded-2xl border border-white/10 shadow-2xl"
            />
          </AnimatePresence>
          
          {images.length > 1 && (
            <div className="absolute inset-x-0 top-1/2 -translate-y-1/2 flex justify-between px-3 pointer-events-none">
              <button 
                type="button"
                aria-label="Previous image"
                onClick={() => setActive(prev => (prev > 0 ? prev - 1 : images.length - 1))}
                className="p-3.5 bg-[#0c0f18]/80 text-[#f3f4f6] rounded-full backdrop-blur-md pointer-events-auto hover:bg-[#b6f23a] hover:text-[#0a0c10] transition-colors border border-white/12 cursor-pointer"
              >
                <ChevronRight className="w-5 h-5 rotate-180" />
              </button>
              <button 
                type="button"
                aria-label="Next image"
                onClick={() => setActive(prev => (prev < images.length - 1 ? prev + 1 : 0))}
                className="p-3.5 bg-[#0c0f18]/80 text-[#f3f4f6] rounded-full backdrop-blur-md pointer-events-auto hover:bg-[#b6f23a] hover:text-[#0a0c10] transition-colors border border-white/12 cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
        
        <div className="w-full md:w-1/4 md:h-full overflow-x-auto md:overflow-y-auto md:pr-2 scrollbar-hide flex flex-row md:flex-col gap-3 shrink-0">
          {images.map((img, i) => (
            <button 
              type="button"
              key={i} 
              onClick={() => setActive(i)}
              className={`relative aspect-video w-28 md:w-full rounded-xl overflow-hidden flex-shrink-0 border-2 transition-all cursor-pointer ${active === i ? 'border-[#b6f23a] opacity-100' : 'border-white/10 opacity-45 hover:opacity-100'}`}
            >
              <img src={img} referrerPolicy="no-referrer" className="w-full h-full object-cover" alt="" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [showAdmin, setShowAdmin] = useState(false);
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(false);
  const [isPinModalOpen, setIsPinModalOpen] = useState(false);
  const [loginStep, setLoginStep] = useState<'pin' | 'login'>('pin');
  const [logoClicks, setLogoClicks] = useState(0);
  const [lastClickTime, setLastClickTime] = useState(0);
  const [activeTab, setActiveTab] = useState<'graphic' | 'digital' | 'web' | 'app'>('graphic');
  const [viewingGallery, setViewingGallery] = useState<{ images: string[], title: string } | null>(null);
  const [selectedPost, setSelectedPost] = useState<{ type: 'project' | 'blog' | 'experience', id: string } | null>(null);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [showAboutModal, setShowAboutModal] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeExpIdx, setActiveExpIdx] = useState(0);

  const handleCopy = (e: React.MouseEvent, text: string) => {
    e.preventDefault();
    e.stopPropagation();
    navigator.clipboard.writeText(text);
    setCopiedId(text);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const selectedPostData = selectedPost ? (
    selectedPost.type === 'project' 
      ? projects.find(p => p.id === selectedPost.id) 
      : selectedPost.type === 'blog'
      ? blogs.find(b => b.id === selectedPost.id)
      : experiences.find(e => e.id === selectedPost.id)
  ) : null;

  // Disable scrolling when PIN modal is open
  useEffect(() => {
    if (isPinModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isPinModalOpen]);

  // Handle Logo Clicks (Triple click to open PIN modal)
  const handleLogoClick = () => {
    const now = Date.now();
    if (now - lastClickTime < 500) {
      const newClicks = logoClicks + 1;
      setLogoClicks(newClicks);
      if (newClicks >= 3) {
        setLoginStep('pin');
        setIsPinModalOpen(true);
        setLogoClicks(0);
      }
    } else {
      setLogoClicks(1);
    }
    setLastClickTime(now);
  };

  useEffect(() => {
    // Check if previously authenticated via PIN in this session
    const isAuth = sessionStorage.getItem('admin_authenticated') === 'true';
    if (isAuth) setIsAdminAuthenticated(true);

    // Auth Listener
    const unsubscribeAuth = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
    });

    // Subscriptions
    const unsubscribeSettings = onSnapshot(doc(db, 'settings', 'global'), (docSnap) => {
      if (docSnap.exists()) {
        setSettings(docSnap.data() as SiteSettings);
      }
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'settings/global');
    });

    const projectsQuery = query(collection(db, 'projects'), orderBy('order', 'asc'));
    const unsubscribeProjects = onSnapshot(projectsQuery, (snapshot) => {
      const projectsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Project));
      setProjects(projectsData);
      setLoading(false); // Only stop loading after we have projects or settings
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'projects');
      setLoading(false);
    });

    const experienceQuery = query(collection(db, 'experience'), orderBy('order', 'asc'));
    const unsubscribeExperience = onSnapshot(experienceQuery, (snapshot) => {
      const expData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Experience));
      setExperiences(expData);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'experience');
    });

    const blogsQuery = query(collection(db, 'blogs'), orderBy('order', 'desc'));
    const unsubscribeBlogs = onSnapshot(blogsQuery, (snapshot) => {
      const blogData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Blog));
      setBlogs(blogData);
    }, (error) => {
      handleFirestoreError(error, OperationType.LIST, 'blogs');
    });

    return () => {
      unsubscribeAuth();
      unsubscribeSettings();
      unsubscribeProjects();
      unsubscribeExperience();
      unsubscribeBlogs();
    };
  }, []);

  // Removed blocking global loading screen for instant feel
  
  const defaults: SiteSettings = {
    name: 'Mehedi',
    surname: 'Hasan',
    role: 'Full-Stack Developer | Social Media Marketer | Creative Designer',
    bio: 'Building robust web architectures and scaling businesses through creative design and strategic social media marketing.',
    about: `With over a year of experience as a versatile Freelancer, I have successfully helped brands enhance their digital presence through data-driven Social Media Marketing and custom Graphic Design solutions. I specialize in building high-performance mobile applications using Java and XML, including the end-to-end development of the social connectivity app "AddaSangi". My expertise also includes full-stack mobile integration, where I have a proven track record of converting web-based platforms into functional Android applications. From managing complex hardware permissions to designing professional marketing mockups, I deliver comprehensive digital solutions that combine technical precision with creative flair.`,
    aboutImage: 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEhsH3QzxWYJ-ILrnEjlNRNRuiKnkL06aNaPkLjPOInRW1EKGt_3U6Ug8W9Cbmi7Tg9IA6fj47XHAVkjWFJJswRc1m2DhwwycS6f3ZK6-9YZylwfMDs8ea4uCJlDQ2iURDiOkumcsbxrKWOfpLpxdFay6t_yQ0GU38s3-GA4KBedaO3FKaDec_tHVxYvma30/s1332/Gemini_Generated_Image_cohv0rcohv0rcohv.png',
    contactImage: 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEhsH3QzxWYJ-ILrnEjlNRNRuiKnkL06aNaPkLjPOInRW1EKGt_3U6Ug8W9Cbmi7Tg9IA6fj47XHAVkjWFJJswRc1m2DhwwycS6f3ZK6-9YZylwfMDs8ea4uCJlDQ2iURDiOkumcsbxrKWOfpLpxdFay6t_yQ0GU38s3-GA4KBedaO3FKaDec_tHVxYvma30/s1332/Gemini_Generated_Image_cohv0rcohv0rcohv.png',
    profileImage: 'https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEhsH3QzxWYJ-ILrnEjlNRNRuiKnkL06aNaPkLjPOInRW1EKGt_3U6Ug8W9Cbmi7Tg9IA6fj47XHAVkjWFJJswRc1m2DhwwycS6f3ZK6-9YZylwfMDs8ea4uCJlDQ2iURDiOkumcsbxrKWOfpLpxdFay6t_yQ0GU38s3-GA4KBedaO3FKaDec_tHVxYvma30/s1332/Gemini_Generated_Image_cohv0rcohv0rcohv.png',
    email: 'mehedihasanajmir1000@gmail.com',
    businessEmail: 'mehedihasanajmir2@gmail.com',
    whatsapp: '+8801946406095',
    linkedin: 'mehedi-hasan-781014234',
    fiverr: '',
    points: [
      '🚀 Building robust web architectures and scaling businesses with Social Media Marketing.',
      '🎨 Crafting visual identities through Graphic Design.',
      '💻 Turning complex problems into elegant, market-ready digital solutions.'
    ],
    stats: { socialProjects: '50+', webApps: '25+', successRate: '100%' }
  };

  const cleanLegacyLabels = (text: string) =>
    text
      .replace(/\bCPA\s*&\s*Digital Marketing\b/gi, 'Social Media Marketing')
      .replace(/\bDigital\s*&\s*CPA Marketing\b/gi, 'Social Media Marketing')
      .replace(/\bDigital Marketing\b/gi, 'Social Media Marketing')
      .replace(/\bDigital Marketer\b/gi, 'Social Media Marketer')
      .replace(/\s*\|\s*CPA Marketer\b/gi, '')
      .replace(/\bCPA Marketer\s*\|\s*/gi, '')
      .replace(/\bCPA Marketing\b/gi, '')
      .replace(/\bCPA Marketer\b/gi, '')
      .replace(/\bAndroid App Development\b/gi, '')
      .replace(/\bWeb-to-App Conversion\b/gi, '')
      .replace(/\bAds\s*&\s*Campaign Scaling\b/gi, '')
      .replace(/\s*\|\s*\|\s*/g, ' | ')
      .replace(/^\s*\|\s*|\s*\|\s*$/g, '')
      .replace(/\s{2,}/g, ' ')
      .trim();

  const rawPoints = (settings?.points && settings.points.some(p => p.trim() !== '')) ? settings.points : defaults.points;

  const siteData: SiteSettings = settings ? {
    ...defaults,
    ...settings,
    role: cleanLegacyLabels(settings.role || defaults.role),
    stats: { ...defaults.stats, ...settings.stats },
    points: rawPoints?.map(cleanLegacyLabels)
  } : defaults;

  const filteredProjects = projects.filter(p => p.type === activeTab);

  if (showAdmin && isAdminAuthenticated) {
    return (
      <AdminDashboard 
        user={user || { email: 'Admin' } as any} 
        onClose={() => setShowAdmin(false)} 
        settings={siteData as any}
        projects={projects as any}
        experiences={experiences as any}
        blogs={blogs as any}
      />
    );
  }

  const getExperiencePriority = (exp: Experience) => {
    const label = `${exp.role} ${exp.company}`.toLowerCase();
    if (/graphic|grapich/.test(label)) return 0;
    if (/social\s*media|digital\s*marketing/.test(label)) return 1;
    return 2;
  };

  const orderedExperiences = [...experiences].sort(
    (a, b) => getExperiencePriority(a) - getExperiencePriority(b)
  );

  const activeExperience = orderedExperiences[activeExpIdx] || orderedExperiences[0];
  const waFloatNumber = (siteData.whatsapp || '+8801946406095').replace(/[^0-9]/g, '');

  return (
    <div className="min-h-screen bg-[#07080d] text-[#f3f4f6] font-sans relative overflow-x-clip">
      <AmbientBackdrop />

      {/* Top Navigation Bar (Clean 3-Zone Contract) */}
      <nav className="fixed top-0 left-0 right-0 z-50 px-5 sm:px-8 lg:px-14 h-[72px] flex items-center justify-between gap-6 bg-gradient-to-b from-[#07080d]/92 via-[#07080d]/70 to-transparent backdrop-blur-md border-b border-white/[0.06]">
        {/* Zone 1: Brand Wordmark (triple-click opens Admin PIN gate) */}
        <button
          type="button"
          onClick={handleLogoClick}
          className="font-display font-extrabold text-xl tracking-tight text-[#f3f4f6] whitespace-nowrap shrink-0 cursor-pointer select-none"
          aria-label={`${siteData.name} ${siteData.surname}`}
        >
          {siteData.name}
          {siteData.surname}
          <span className="text-[#b6f23a]">.</span>
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <div className="hidden md:flex items-center gap-7 text-sm font-medium text-[#9aa0ac]">
          {[
            { label: 'About', href: '#about' },
            { label: 'My work', href: '#projects' },
            { label: 'Services', href: '#services' },
            { label: 'Skills', href: '#skills' },
            { label: 'Contact', href: '#contact' },
          ].map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="hover:text-[#f3f4f6] transition-colors whitespace-nowrap shrink-0"
            >
              {item.label}
            </a>
          ))}
        </div>

        {/* Zone 3: Single Primary Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setShowEmailModal(true)}
            className="hidden sm:inline-flex items-center px-5 py-2 rounded-full bg-[#b6f23a] text-[#0a0c10] font-semibold text-sm hover:bg-[#c8fa58] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Work with me
          </button>
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label={isMobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden p-2.5 rounded-xl bg-white/[0.06] border border-white/12 text-[#f3f4f6] hover:border-[#b6f23a]/60 transition-colors cursor-pointer"
          >
            {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Menu Drawer */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2 }}
              className="absolute top-[72px] left-0 right-0 bg-[#07080d]/96 backdrop-blur-xl border-b border-white/12 px-6 py-6 md:hidden z-40"
            >
              <div className="flex flex-col gap-1">
                {[
                  { label: 'About', href: '#about' },
                  { label: 'My work', href: '#projects' },
                  { label: 'Services', href: '#services' },
                  { label: 'Experience', href: '#experience' },
                  { label: 'Skills', href: '#skills' },
                  { label: 'Blogs & Photos', href: '#blogs' },
                  { label: 'Contact', href: '#contact' },
                ].map((item) => (
                  <a
                    key={item.label}
                    href={item.href}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="py-3 text-lg font-display font-bold text-[#f3f4f6] hover:text-[#b6f23a] border-b border-white/[0.06] flex items-center justify-between transition-colors"
                  >
                    <span>{item.label}</span>
                    <ChevronRight className="w-4 h-4 text-[#9aa0ac]" />
                  </a>
                ))}
              </div>

              <div className="mt-6 flex flex-col gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowAboutModal(true);
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full py-3 rounded-full border border-white/15 bg-white/[0.04] text-[#f3f4f6] font-semibold text-sm hover:border-[#b6f23a]/60 transition-colors cursor-pointer"
                >
                  Read full bio
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowEmailModal(true);
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full py-3 rounded-full bg-[#b6f23a] text-[#0a0c10] font-semibold text-sm flex items-center justify-center gap-2 hover:bg-[#c8fa58] transition-colors cursor-pointer"
                >
                  <Mail className="w-4 h-4" />
                  Work with me
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Main Content */}
      <main className="relative z-10">
        {/* 1. 3D Perspective Tilted Hero with Orbiting Comet Rings & Grid Floor */}
        <HeroSection
          siteData={siteData}
          onOpenContactModal={() => setShowEmailModal(true)}
        />

        {/* 2. Infinite Scrolling Services Ticker */}
        <ServicesTicker />

        {/* 3. About Me with Orbiting Satellite Icons & Typed Role */}
        <AboutSection
          siteData={siteData}
          onOpenAboutModal={() => setShowAboutModal(true)}
          onOpenContactModal={() => setShowEmailModal(true)}
        />

        {/* 4. My Work Gallery (Placed directly below About me) */}
        <section id="projects" className="relative z-10 max-w-[1160px] mx-auto px-5 sm:px-8 lg:px-14 py-20 lg:py-28">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div>
              <h2
                className="font-display font-extrabold tracking-[-0.03em] leading-none text-[#f3f4f6]"
                style={{ fontSize: 'clamp(2.25rem, 5vw, 3.75rem)' }}
              >
                My work
              </h2>
              <p className="text-[#9aa0ac] text-[15px] mt-4 max-w-[50ch] leading-relaxed">
                Selected projects across design, marketing, web, and mobile apps. Click any card for full details.
              </p>
            </div>

            <div className="flex items-center gap-1.5 p-1 rounded-full border border-white/12 bg-white/[0.03] overflow-x-auto scrollbar-hide max-w-full">
              {(['graphic', 'digital', 'web', 'app'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2 rounded-full text-xs sm:text-[13px] font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    activeTab === tab
                      ? 'bg-[#b6f23a] text-[#0a0c10]'
                      : 'text-[#9aa0ac] hover:text-[#f3f4f6]'
                  }`}
                >
                  {tab === 'graphic' && 'Graphic Design'}
                  {tab === 'digital' && 'Social Media Marketing'}
                  {tab === 'web' && 'Web'}
                  {tab === 'app' && 'App'}
                </button>
              ))}
            </div>
          </div>

          {filteredProjects.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              <AnimatePresence mode="popLayout">
                {filteredProjects.map((project, idx) => (
                  <motion.article
                    layout
                    key={project.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.35, delay: Math.min(idx * 0.04, 0.25) }}
                    onClick={() => setSelectedPost({ type: 'project', id: project.id })}
                    className="work-card group overflow-hidden cursor-pointer flex flex-col"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden bg-[#0b0e16]">
                      <MediaImage
                        src={project.image}
                        alt={project.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        fallbackLabel={project.title}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#07080d] via-[#07080d]/25 to-transparent opacity-80 group-hover:opacity-95 transition-opacity" />
                      <div className="absolute top-3.5 right-3.5 flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                        {project.github && (
                          <a
                            href={project.github}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="GitHub source"
                            className="p-2 rounded-full bg-[#07080d]/75 border border-white/15 text-[#f3f4f6] hover:border-[#b6f23a] hover:text-[#b6f23a] backdrop-blur-md transition-colors"
                          >
                            <Github className="w-3.5 h-3.5" />
                          </a>
                        )}
                        {project.link && (
                          <a
                            href={project.link}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Open live project"
                            className="p-2 rounded-full bg-[#07080d]/75 border border-white/15 text-[#f3f4f6] hover:border-[#b6f23a] hover:text-[#b6f23a] backdrop-blur-md transition-colors"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    </div>

                    <div className="p-5 flex flex-col flex-grow">
                      <div className="flex items-center gap-2 text-xs text-[#9aa0ac] mb-2">
                        <span className="capitalize text-[#b6f23a] font-medium">
                          {project.type === 'graphic'
                            ? 'Graphic Design'
                            : project.type === 'digital'
                            ? 'Social Media Marketing'
                            : project.type === 'app'
                            ? 'Android App'
                            : project.type === 'web'
                            ? 'Web Development'
                            : 'Project'}
                        </span>
                        {project.dateReceived && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{project.dateReceived}</span>
                          </>
                        )}
                      </div>

                      <div className="flex items-center gap-3 mb-2">
                        {project.type === 'app' && project.appLogo && (
                          <div className="w-9 h-9 rounded-xl overflow-hidden border border-white/15 bg-[#0b0e16] shrink-0">
                            <MediaImage
                              src={project.appLogo}
                              alt={`${project.title} icon`}
                              className="w-full h-full object-cover"
                              fallbackIcon={Smartphone}
                            />
                          </div>
                        )}
                        <h3 className="font-display font-bold text-lg text-[#f3f4f6] group-hover:text-[#b6f23a] transition-colors truncate">
                          {project.title}
                        </h3>
                      </div>

                      {project.description && (
                        <p className="text-sm text-[#9aa0ac] leading-relaxed line-clamp-2 mb-4">
                          {project.description}
                        </p>
                      )}

                      <div className="mt-auto pt-3 border-t border-white/[0.08] flex items-center justify-between gap-3">
                        {project.gallery && project.gallery.length > 0 ? (
                          <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                            {project.gallery.slice(0, 3).map((img, i) => (
                              <button
                                key={i}
                                type="button"
                                onClick={() => setViewingGallery({ images: project.gallery!, title: project.title })}
                                className="w-8 h-8 rounded-lg overflow-hidden border border-white/15 hover:border-[#b6f23a] transition-colors cursor-pointer"
                              >
                                <MediaImage src={img} alt="" className="w-full h-full object-cover" />
                              </button>
                            ))}
                            {project.gallery.length > 3 && (
                              <span className="text-xs text-[#9aa0ac] pl-1 tabular-nums">
                                +{project.gallery.length - 3}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-xs text-[#9aa0ac]">
                            {project.completionTime || 'View details'}
                          </span>
                        )}

                        {project.type === 'app' && project.downloadUrl ? (
                          <a
                            href={project.downloadUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#b6f23a] text-[#0a0c10] font-semibold text-xs hover:bg-[#c8fa58] transition-colors whitespace-nowrap shrink-0"
                          >
                            <Zap className="w-3.5 h-3.5" />
                            Download
                          </a>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#f3f4f6] group-hover:text-[#b6f23a] transition-colors">
                            Details
                            <ChevronRight className="w-3.5 h-3.5" />
                          </span>
                        )}
                      </div>
                    </div>
                  </motion.article>
                ))}
              </AnimatePresence>
            </div>
          ) : (
            <div className="py-16 text-center rounded-[24px] border border-dashed border-white/15 bg-white/[0.02]">
              <p className="text-sm text-[#9aa0ac]">
                {loading ? 'Loading projects...' : 'No projects added in this category yet.'}
              </p>
            </div>
          )}
        </section>

        {/* 5. Services Grid with Rotating Conic Lime Border */}
        <ServicesSection whatsapp={siteData.whatsapp} fiverr={siteData.fiverr} />

        {/* 6. Interactive Experience Showcase (Split Selector + Glass Preview) */}
        <section id="experience" className="relative z-10 max-w-[1160px] mx-auto px-5 sm:px-8 lg:px-14 py-20 lg:py-28">
          <div className="mb-10">
            <h2
              className="font-display font-extrabold tracking-[-0.03em] leading-none text-[#f3f4f6]"
              style={{ fontSize: 'clamp(2.25rem, 5vw, 3.75rem)' }}
            >
              Experience
            </h2>
            <p className="text-[#9aa0ac] text-[15px] mt-4 max-w-[52ch] leading-relaxed">
              Select a role to explore key milestones and contributions.
            </p>
          </div>

          {orderedExperiences.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-7 items-start">
              <div className="grid gap-3">
                {orderedExperiences.map((exp, idx) => {
                  const isActive = idx === activeExpIdx;
                  const strokes = ['#b6f23a', '#4f8cff', '#aa50ff'];
                  const accent = strokes[idx % 3];
                  return (
                    <button
                      key={exp.id}
                      type="button"
                      onClick={() => setActiveExpIdx(idx)}
                      className={`relative text-left rounded-[18px] border p-4 pl-14 transition-all duration-200 cursor-pointer overflow-hidden ${
                        isActive
                          ? 'border-[#b6f23a]/60 bg-gradient-to-br from-white/[0.11] to-white/[0.03]'
                          : 'border-white/12 bg-white/[0.03] hover:translate-x-1 hover:border-white/25'
                      }`}
                    >
                      <span
                        className="absolute left-4 top-4 font-display font-extrabold text-2xl leading-none tabular-nums"
                        style={{ color: 'transparent', WebkitTextStroke: `1px ${accent}` }}
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div className="font-display font-bold text-[15px] text-[#f3f4f6] truncate">
                        {exp.role}
                      </div>
                      <div className="text-xs text-[#9aa0ac] mt-0.5 truncate">
                        {exp.company} · {exp.period}
                      </div>
                    </button>
                  );
                })}
              </div>

              {activeExperience && (
                <motion.div
                  key={activeExperience.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  className="relative rounded-[24px] border border-white/12 bg-white/[0.04] backdrop-blur-md p-7 sm:p-10 overflow-hidden"
                >
                  <div
                    aria-hidden="true"
                    className="absolute -right-20 -top-20 w-72 h-72 rounded-full blur-[70px] opacity-25 pointer-events-none"
                    style={{ background: 'radial-gradient(circle, #b6f23a, transparent 70%)' }}
                  />
                  <div className="relative z-10">
                    <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl border border-white/15 bg-[#0b0e16] flex items-center justify-center overflow-hidden shrink-0">
                          {activeExperience.logo ? (
                            <MediaImage
                              src={activeExperience.logo}
                              alt={activeExperience.company}
                              className="w-full h-full object-cover p-1.5"
                              fallbackIcon={Briefcase}
                            />
                          ) : (
                            <Briefcase className="w-5 h-5 text-[#b6f23a]" />
                          )}
                        </div>
                        <div>
                          <div className="text-xs font-medium text-[#b6f23a]">
                            {activeExperience.company}
                          </div>
                          <h3 className="font-display font-bold text-2xl sm:text-3xl text-[#f3f4f6] tracking-tight">
                            {activeExperience.role}
                          </h3>
                        </div>
                      </div>
                      <span className="font-mono text-xs text-[#9aa0ac] tabular-nums">
                        {activeExperience.period}
                      </span>
                    </div>

                    <p className="text-[15px] sm:text-base text-[#f3f4f6]/80 leading-relaxed whitespace-pre-wrap max-w-[68ch] mb-8">
                      {activeExperience.description}
                    </p>

                    <button
                      type="button"
                      onClick={() => setSelectedPost({ type: 'experience', id: activeExperience.id })}
                      className="inline-flex items-center gap-2 text-sm font-semibold text-[#b6f23a] hover:text-[#d4ff73] transition-colors cursor-pointer"
                    >
                      Open full entry
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              )}
            </div>
          ) : (
            <div className="rounded-[24px] border border-white/12 bg-white/[0.03] p-8 sm:p-10">
              <p className="text-[#f3f4f6]/85 text-base leading-relaxed whitespace-pre-wrap max-w-[70ch]">
                {siteData.about || defaults.about}
              </p>
            </div>
          )}
        </section>

        {/* 7. Skills & Dual Marquee Tools */}
        <SkillsSection />

        {/* 8. How I Work 4-Step Process */}
        <ProcessSection />

        {/* 9. Blogs & Photos Gallery */}
        <section id="blogs" className="relative z-10 max-w-[1160px] mx-auto px-5 sm:px-8 lg:px-14 py-20 lg:py-24">
          <div className="mb-12">
            <h2
              className="font-display font-extrabold tracking-[-0.03em] leading-none text-[#f3f4f6]"
              style={{ fontSize: 'clamp(2.25rem, 5vw, 3.75rem)' }}
            >
              Blogs &amp; photos
            </h2>
            <p className="text-[#9aa0ac] text-[15px] mt-4 max-w-[52ch] leading-relaxed">
              Recent updates, visual snapshots, and stories from my creative journey.
            </p>
          </div>

          {blogs.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {blogs.map((blog, idx) => (
                <motion.article
                  key={blog.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.4, delay: Math.min(idx * 0.05, 0.25) }}
                  onClick={() => setSelectedPost({ type: 'blog', id: blog.id })}
                  className="work-card group overflow-hidden cursor-pointer flex flex-col"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#0b0e16]">
                    <MediaImage
                      src={blog.image}
                      alt={blog.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      fallbackLabel={blog.title}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#07080d] via-[#07080d]/30 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 p-5">
                      <div className="flex items-center gap-2 text-xs text-[#9aa0ac] mb-1.5">
                        <span className="text-[#b6f23a]">{blog.date}</span>
                        {blog.gallery && blog.gallery.length > 0 && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span>{blog.gallery.length + 1} photos</span>
                          </>
                        )}
                      </div>
                      <h3 className="font-display font-bold text-lg text-[#f3f4f6] group-hover:text-[#b6f23a] transition-colors line-clamp-2">
                        {blog.title}
                      </h3>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>
          ) : (
            <div className="py-16 text-center rounded-[24px] border border-dashed border-white/15 bg-white/[0.02]">
              <p className="text-sm text-[#9aa0ac]">No blog posts published yet.</p>
            </div>
          )}
        </section>

        {/* 10. Open to Partnerships + 3D Knot + Stats */}
        <PartnershipsSection
          siteData={siteData}
          onOpenContactModal={() => setShowEmailModal(true)}
        />

        {/* 11. Contact Form Section */}
        <ContactSection
          siteData={siteData}
          copiedId={copiedId}
          onCopy={handleCopy}
          onOpenContactModal={() => setShowEmailModal(true)}
        />

        {/* Quiet Footer */}
        <footer className="relative z-10 max-w-[1160px] mx-auto px-5 sm:px-8 lg:px-14 py-12 mt-8 border-t border-white/10">
          <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-6">
            <div>
              <div className="text-xs text-[#9aa0ac] mb-1">Location</div>
              <div className="text-sm font-medium text-[#f3f4f6]">
                Narail, Khulna, Dhaka, Bangladesh
              </div>
            </div>
            <div className="sm:text-right">
              <div className="text-xs text-[#9aa0ac] mb-1">Handcrafted with precision</div>
              <div className="text-sm font-display font-bold text-[#f3f4f6]">
                © 2005 {siteData.name} {siteData.surname}
              </div>
            </div>
          </div>
        </footer>
      </main>

      {/* Floating WhatsApp Quick Action */}
      <a
        href={`https://wa.me/${waFloatNumber}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Message on WhatsApp"
        title="Chat on WhatsApp"
        className="fixed bottom-5 right-5 z-40 w-13 h-13 rounded-full bg-[#b6f23a] text-[#0a0c10] flex items-center justify-center shadow-[0_10px_30px_rgba(182,242,58,0.35)] hover:scale-105 hover:bg-[#c8fa58] transition-transform"
      >
        <MessageCircle className="w-6 h-6" />
      </a>

      {/* Contact Channels Modal */}
      <AnimatePresence>
        {showEmailModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[250] flex items-center justify-center p-4 md:p-8 overflow-hidden"
          >
            <div
              className="absolute inset-0 bg-[#07080d]/90 backdrop-blur-xl"
              onClick={() => setShowEmailModal(false)}
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 16 }}
              className="relative w-full max-w-3xl max-h-[90vh] bg-[#0c0f18] border border-white/12 rounded-[32px] overflow-y-auto shadow-2xl custom-scrollbar"
            >
              <button
                type="button"
                onClick={() => setShowEmailModal(false)}
                aria-label="Close contact dialog"
                className="absolute top-5 right-5 z-[60] p-3 rounded-full bg-white/[0.06] border border-white/12 text-[#9aa0ac] hover:text-[#f3f4f6] hover:border-[#b6f23a]/60 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="p-7 sm:p-11">
                <div className="mb-8 flex justify-center">
                  <div className="relative">
                    <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-full overflow-hidden border-2 border-[#b6f23a]/60 shadow-[0_0_40px_rgba(182,242,58,0.18)] bg-[#0b0e16]">
                      <MediaImage
                        src={siteData.contactImage || siteData.profileImage}
                        alt={siteData.name}
                        className="w-full h-full object-cover object-top"
                        fallbackLabel={siteData.name}
                      />
                    </div>
                    <div
                      title="Verified profile"
                      className="absolute bottom-1 right-1 w-8 h-8 bg-[#4f8cff] border-4 border-[#0c0f18] rounded-full flex items-center justify-center shadow-lg"
                    >
                      <Check className="w-4 h-4 text-white stroke-[3.5]" />
                    </div>
                  </div>
                </div>

                <div className="text-center mb-10">
                  <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#f3f4f6] leading-tight">
                    Get in <span className="text-[#b6f23a]">touch</span>
                  </h2>
                  <p className="mt-2 text-sm text-[#9aa0ac]">
                    Choose your preferred communication channel
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Personal Email */}
                  <a
                    href={`mailto:${siteData.email}`}
                    className="group flex flex-col p-6 rounded-2xl bg-white/[0.03] border border-white/12 hover:border-[#b6f23a]/60 transition-colors"
                  >
                    <div className="w-11 h-11 rounded-xl bg-[#b6f23a] flex items-center justify-center text-[#0a0c10] mb-5 relative">
                      <User className="w-5 h-5" />
                      <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-[#0c0f18] border border-[#b6f23a] rounded-md flex items-center justify-center">
                        <Mail className="w-2.5 h-2.5 text-[#b6f23a]" />
                      </div>
                    </div>
                    <h3 className="font-display font-bold text-base text-[#f3f4f6] mb-1">Personal Email</h3>
                    <div className="flex items-center gap-2 mb-3">
                      <p className="text-xs text-[#b6f23a] truncate">{siteData.email}</p>
                      <button
                        type="button"
                        onClick={(e) => handleCopy(e, siteData.email)}
                        aria-label="Copy personal email"
                        className="p-1.5 rounded-lg bg-white/[0.05] border border-white/12 text-[#9aa0ac] hover:text-[#f3f4f6] shrink-0 cursor-pointer"
                      >
                        {copiedId === siteData.email ? <Check className="w-3 h-3 text-[#b6f23a]" /> : <Copy className="w-3 h-3" />}
                      </button>
                    </div>
                    <div className="mt-auto text-xs text-[#9aa0ac] group-hover:text-[#b6f23a] inline-flex items-center gap-1 transition-colors">
                      Direct communication
                      <ChevronRight className="w-3.5 h-3.5" />
                    </div>
                  </a>

                  {/* Business Email */}
                  {siteData.businessEmail && (
                    <a
                      href={`mailto:${siteData.businessEmail}`}
                      className="group flex flex-col p-6 rounded-2xl bg-white/[0.03] border border-white/12 hover:border-[#4f8cff]/60 transition-colors"
                    >
                      <div className="w-11 h-11 rounded-xl bg-[#4f8cff] flex items-center justify-center text-white mb-5 relative">
                        <Briefcase className="w-5 h-5" />
                        <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-[#0c0f18] border border-[#4f8cff] rounded-md flex items-center justify-center">
                          <Mail className="w-2.5 h-2.5 text-[#4f8cff]" />
                        </div>
                      </div>
                      <h3 className="font-display font-bold text-base text-[#f3f4f6] mb-1">Business Email</h3>
                      <div className="flex items-center gap-2 mb-3">
                        <p className="text-xs text-[#4f8cff] truncate">{siteData.businessEmail}</p>
                        <button
                          type="button"
                          onClick={(e) => handleCopy(e, siteData.businessEmail!)}
                          aria-label="Copy business email"
                          className="p-1.5 rounded-lg bg-white/[0.05] border border-white/12 text-[#9aa0ac] hover:text-[#f3f4f6] shrink-0 cursor-pointer"
                        >
                          {copiedId === siteData.businessEmail ? <Check className="w-3 h-3 text-[#b6f23a]" /> : <Copy className="w-3 h-3" />}
                        </button>
                      </div>
                      <div className="mt-auto text-xs text-[#9aa0ac] group-hover:text-[#4f8cff] inline-flex items-center gap-1 transition-colors">
                        Professional inquiries
                        <ChevronRight className="w-3.5 h-3.5" />
                      </div>
                    </a>
                  )}

                  {/* WhatsApp */}
                  {siteData.whatsapp && (
                    <a
                      href={`https://wa.me/${siteData.whatsapp.replace(/\+/g, '')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex flex-col p-6 rounded-2xl bg-white/[0.03] border border-white/12 hover:border-[#b6f23a]/60 transition-colors"
                    >
                      <div className="w-11 h-11 rounded-xl bg-emerald-500 flex items-center justify-center text-white mb-5 relative">
                        <User className="w-5 h-5" />
                        <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-[#0c0f18] border border-emerald-400 rounded-md flex items-center justify-center">
                          <MessageCircle className="w-2.5 h-2.5 text-emerald-400" />
                        </div>
                      </div>
                      <h3 className="font-display font-bold text-base text-[#f3f4f6] mb-1">WhatsApp</h3>
                      <div className="flex items-center gap-2 mb-3">
                        <p className="text-xs text-emerald-400 truncate tabular-nums">{siteData.whatsapp}</p>
                        <button
                          type="button"
                          onClick={(e) => handleCopy(e, siteData.whatsapp!)}
                          aria-label="Copy WhatsApp number"
                          className="p-1.5 rounded-lg bg-white/[0.05] border border-white/12 text-[#9aa0ac] hover:text-[#f3f4f6] shrink-0 cursor-pointer"
                        >
                          {copiedId === siteData.whatsapp ? <Check className="w-3 h-3 text-[#b6f23a]" /> : <Copy className="w-3 h-3" />}
                        </button>
                      </div>
                      <div className="mt-auto text-xs text-[#9aa0ac] group-hover:text-emerald-400 inline-flex items-center gap-1 transition-colors">
                        Instant chat
                        <ChevronRight className="w-3.5 h-3.5" />
                      </div>
                    </a>
                  )}

                  {/* LinkedIn */}
                  {siteData.linkedin && (
                    <a
                      href={siteData.linkedin.startsWith('http') ? siteData.linkedin : `https://www.linkedin.com/in/${siteData.linkedin}/`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex flex-col p-6 rounded-2xl bg-white/[0.03] border border-white/12 hover:border-[#aa50ff]/60 transition-colors"
                    >
                      <div className="w-11 h-11 rounded-xl bg-[#aa50ff] flex items-center justify-center text-white mb-5 relative">
                        <Briefcase className="w-5 h-5" />
                        <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-[#0c0f18] border border-[#aa50ff] rounded-md flex items-center justify-center">
                          <Linkedin className="w-2.5 h-2.5 text-[#aa50ff]" />
                        </div>
                      </div>
                      <h3 className="font-display font-bold text-base text-[#f3f4f6] mb-1">LinkedIn</h3>
                      <div className="flex items-center gap-2 mb-3">
                        <p className="text-xs text-[#c792ff] truncate">{siteData.linkedin}</p>
                        <button
                          type="button"
                          onClick={(e) => handleCopy(e, siteData.linkedin!)}
                          aria-label="Copy LinkedIn handle"
                          className="p-1.5 rounded-lg bg-white/[0.05] border border-white/12 text-[#9aa0ac] hover:text-[#f3f4f6] shrink-0 cursor-pointer"
                        >
                          {copiedId === siteData.linkedin ? <Check className="w-3 h-3 text-[#b6f23a]" /> : <Copy className="w-3 h-3" />}
                        </button>
                      </div>
                      <div className="mt-auto text-xs text-[#9aa0ac] group-hover:text-[#c792ff] inline-flex items-center gap-1 transition-colors">
                        Professional profile
                        <ChevronRight className="w-3.5 h-3.5" />
                      </div>
                    </a>
                  )}

                  {/* Fiverr */}
                  {(() => {
                    const rawFiverr = (siteData.fiverr || '').trim();
                    const fiverrUrl = !rawFiverr
                      ? 'https://www.fiverr.com/'
                      : /^https?:\/\//i.test(rawFiverr)
                      ? rawFiverr
                      : `https://www.fiverr.com/${encodeURIComponent(rawFiverr.replace(/^@/, ''))}`;
                    const fiverrLabel = rawFiverr || 'fiverr.com';
                    return (
                      <a
                        href={fiverrUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex flex-col p-6 rounded-2xl bg-white/[0.03] border border-white/12 hover:border-[#1dbf73]/70 transition-colors sm:col-span-2"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex items-center gap-4 min-w-0">
                            <div className="w-11 h-11 rounded-xl bg-[#1dbf73] flex items-center justify-center text-[#0a0c10] font-display font-black text-lg tracking-tight shrink-0 relative">
                              fi
                            </div>
                            <div className="min-w-0">
                              <h3 className="font-display font-bold text-base text-[#f3f4f6] mb-0.5">Fiverr</h3>
                              <div className="flex items-center gap-2">
                                <p className="text-xs text-[#1dbf73] truncate">{fiverrLabel}</p>
                                {rawFiverr && (
                                  <button
                                    type="button"
                                    onClick={(e) => handleCopy(e, rawFiverr)}
                                    aria-label="Copy Fiverr profile"
                                    className="p-1.5 rounded-lg bg-white/[0.05] border border-white/12 text-[#9aa0ac] hover:text-[#f3f4f6] shrink-0 cursor-pointer"
                                  >
                                    {copiedId === rawFiverr ? <Check className="w-3 h-3 text-[#b6f23a]" /> : <Copy className="w-3 h-3" />}
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="text-xs text-[#9aa0ac] group-hover:text-[#1dbf73] inline-flex items-center gap-1 transition-colors shrink-0 pt-2">
                            Order on Fiverr
                            <ChevronRight className="w-3.5 h-3.5" />
                          </div>
                        </div>
                      </a>
                    );
                  })()}
                </div>

                <div className="mt-8 pt-6 border-t border-white/10 text-center text-xs text-[#9aa0ac]">
                  Usually replies within 24 hours
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* About Modal (Editable long-form bio from Admin Panel) */}
      <AnimatePresence>
        {showAboutModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[250] flex items-center justify-center p-4 md:p-8 overflow-hidden"
          >
            <div
              className="absolute inset-0 bg-[#07080d]/90 backdrop-blur-xl"
              onClick={() => setShowAboutModal(false)}
            />

            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 16 }}
              className="relative w-full max-w-2xl max-h-[90vh] bg-[#0c0f18] border border-white/12 rounded-[32px] overflow-y-auto shadow-2xl custom-scrollbar"
            >
              <button
                type="button"
                onClick={() => setShowAboutModal(false)}
                aria-label="Close about dialog"
                className="absolute top-5 right-5 z-[60] p-3 rounded-full bg-white/[0.06] border border-white/12 text-[#9aa0ac] hover:text-[#f3f4f6] hover:border-[#b6f23a]/60 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="p-7 sm:p-11">
                <div className="mb-8 flex justify-center">
                  <div className="relative">
                    <div className="w-28 h-28 sm:w-36 sm:h-36 rounded-full overflow-hidden border-2 border-[#b6f23a]/60 shadow-[0_0_40px_rgba(182,242,58,0.18)] bg-[#0b0e16]">
                      <MediaImage
                        src={siteData.aboutImage || siteData.profileImage}
                        alt={siteData.name}
                        className="w-full h-full object-cover object-top"
                        fallbackLabel={siteData.name}
                      />
                    </div>
                    <div
                      title="Verified profile"
                      className="absolute bottom-1 right-1 w-8 h-8 bg-[#4f8cff] border-4 border-[#0c0f18] rounded-full flex items-center justify-center shadow-lg"
                    >
                      <Check className="w-4 h-4 text-white stroke-[3.5]" />
                    </div>
                  </div>
                </div>

                <div className="text-center mb-8">
                  <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#f3f4f6] leading-tight mb-2">
                    About <span className="text-[#b6f23a]">{siteData.name}</span>
                  </h2>
                  <p className="text-sm text-[#9aa0ac]">{siteData.role}</p>
                </div>

                <p className="text-[15px] sm:text-base text-[#f3f4f6]/85 leading-relaxed whitespace-pre-wrap">
                  {siteData.about || defaults.about}
                </p>

                <div className="mt-10 pt-6 border-t border-white/10 flex justify-center">
                  <button
                    type="button"
                    onClick={() => {
                      setShowAboutModal(false);
                      setShowEmailModal(true);
                    }}
                    className="px-7 py-3 rounded-full bg-[#b6f23a] text-[#0a0c10] font-semibold text-sm inline-flex items-center gap-2 hover:bg-[#c8fa58] transition-colors cursor-pointer"
                  >
                    <Mail className="w-4 h-4" />
                    Let&apos;s connect
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedPost && selectedPostData && (
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            className="fixed inset-0 z-[150] bg-[#07080d] overflow-y-auto custom-scrollbar"
          >
            <div className="sticky top-0 z-[160] bg-[#07080d]/85 backdrop-blur-xl border-b border-white/10">
              <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
                <button 
                  type="button"
                  onClick={() => setSelectedPost(null)}
                  className="inline-flex items-center gap-2 text-sm font-medium text-[#f3f4f6] hover:text-[#b6f23a] transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to portfolio
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedPost(null)}
                  aria-label="Close detail view"
                  className="p-2 rounded-full bg-white/[0.05] border border-white/12 text-[#9aa0ac] hover:text-[#f3f4f6] hover:border-[#b6f23a]/60 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 sm:py-16">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
                <div className="lg:col-span-8">
                  {selectedPost.type !== 'experience' && (
                    <motion.div 
                      initial={{ opacity: 0, scale: 0.97 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="rounded-3xl overflow-hidden border border-white/12 mb-10 bg-[#0c0f18] flex justify-center items-center max-w-2xl"
                    >
                      <MediaImage 
                        src={selectedPost.type === 'project' ? (selectedPostData as Project).image : (selectedPostData as Blog).image} 
                        alt={selectedPostData.title}
                        className="w-full h-auto max-h-[520px] object-contain" 
                        fallbackLabel={selectedPostData.title}
                      />
                    </motion.div>
                  )}

                  <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#f3f4f6] leading-[1.08] mb-8">
                    {selectedPost.type === 'experience' ? (selectedPostData as Experience).role : selectedPostData.title}
                  </h1>

                  <div className="flex flex-wrap gap-x-8 gap-y-4 items-center mb-10 py-6 border-y border-white/10">
                    <div>
                      <div className="text-[11px] uppercase tracking-[0.14em] text-[#9aa0ac] mb-1">Category</div>
                      <div className="text-sm font-semibold capitalize text-[#b6f23a]">
                        {selectedPost.type === 'project'
                          ? (selectedPostData as Project).type === 'graphic'
                            ? 'Graphic Design'
                            : (selectedPostData as Project).type === 'digital'
                            ? 'Social Media Marketing'
                            : (selectedPostData as Project).type === 'web'
                            ? 'Web Development'
                            : (selectedPostData as Project).type === 'app'
                            ? 'Android App'
                            : (selectedPostData as Project).type
                          : selectedPost.type === 'blog'
                          ? 'Blog Post'
                          : 'Experience'}
                      </div>
                    </div>
                    {selectedPost.type === 'project' && (selectedPostData as Project).dateReceived && (
                      <div>
                        <div className="text-[11px] uppercase tracking-[0.14em] text-[#9aa0ac] mb-1">Started</div>
                        <div className="text-sm font-medium text-[#f3f4f6] tabular-nums">{(selectedPostData as Project).dateReceived}</div>
                      </div>
                    )}
                    {selectedPost.type === 'blog' && (selectedPostData as Blog).date && (
                      <div>
                        <div className="text-[11px] uppercase tracking-[0.14em] text-[#9aa0ac] mb-1">Published</div>
                        <div className="text-sm font-medium text-[#f3f4f6] tabular-nums">{(selectedPostData as Blog).date}</div>
                      </div>
                    )}
                    {selectedPost.type === 'experience' && (selectedPostData as Experience).period && (
                      <div>
                        <div className="text-[11px] uppercase tracking-[0.14em] text-[#9aa0ac] mb-1">Period</div>
                        <div className="text-sm font-medium text-[#f3f4f6] tabular-nums">{(selectedPostData as Experience).period}</div>
                      </div>
                    )}
                    {selectedPost.type === 'experience' && (selectedPostData as Experience).company && (
                      <div>
                        <div className="text-[11px] uppercase tracking-[0.14em] text-[#9aa0ac] mb-1">Company</div>
                        <div className="text-sm font-medium text-[#f3f4f6]">{(selectedPostData as Experience).company}</div>
                      </div>
                    )}
                    {selectedPost.type === 'project' && ((selectedPostData as Project).link || (selectedPostData as Project).github || (selectedPostData as Project).downloadUrl) && (
                      <div className="flex flex-wrap items-center gap-3 sm:ml-auto">
                        {(selectedPostData as Project).github && (
                          <a
                            href={(selectedPostData as Project).github}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="View source on GitHub"
                            className="p-3 rounded-full bg-white/[0.04] border border-white/12 text-[#f3f4f6] hover:border-[#b6f23a]/60 hover:text-[#b6f23a] transition-colors"
                          >
                            <Github className="w-4 h-4" />
                          </a>
                        )}
                        {(selectedPostData as Project).downloadUrl && (
                          <a
                            href={(selectedPostData as Project).downloadUrl}
                            download={(selectedPostData as Project).downloadFileName || true}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-5 py-2.5 rounded-full bg-white/[0.05] border border-white/12 text-[#f3f4f6] hover:border-[#b6f23a]/60 hover:text-[#b6f23a] transition-colors text-xs font-semibold"
                          >
                            Download
                          </a>
                        )}
                        {(selectedPostData as Project).link && (
                          <a
                            href={(selectedPostData as Project).link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-6 py-2.5 rounded-full bg-[#b6f23a] text-[#0a0c10] hover:bg-[#c8fa58] transition-colors inline-flex items-center gap-2 text-xs font-semibold"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            Live Preview
                          </a>
                        )}
                      </div>
                    )}
                  </div>

                  {selectedPost.type !== 'experience' && selectedPostData.gallery && selectedPostData.gallery.length > 0 && (
                    <div className="mb-14">
                      <h2 className="font-display text-lg font-bold text-[#f3f4f6] mb-5">Gallery</h2>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        {selectedPostData.gallery.map((img, i) => (
                          <button 
                            type="button"
                            key={i} 
                            onClick={() => setViewingGallery({ images: (selectedPostData as any).gallery!, title: (selectedPostData as any).title })}
                            className="aspect-square rounded-2xl overflow-hidden border border-white/12 bg-[#0c0f18] cursor-zoom-in hover:border-[#b6f23a]/60 transition-colors"
                          >
                            <MediaImage src={img} alt="" className="w-full h-full object-cover" />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="max-w-none mb-16">
                    <p className="text-[15px] sm:text-base text-[#f3f4f6]/80 leading-relaxed whitespace-pre-wrap">
                      {selectedPost.type === 'project' 
                        ? (selectedPostData as Project).description 
                        : selectedPost.type === 'blog' 
                        ? (selectedPostData as Blog).content 
                        : (selectedPostData as Experience).description}
                    </p>
                  </div>
                </div>

                <div className="lg:col-span-4 lg:sticky lg:top-24 self-start">
                  <div className="p-6 sm:p-7 rounded-3xl border border-white/12 bg-[#0c0f18]/80 backdrop-blur-md">
                    <h2 className="font-display text-base font-bold text-[#f3f4f6] mb-6 pb-3 border-b border-white/10">
                      More from portfolio
                    </h2>
                    <div className="space-y-4">
                      {[...projects, ...blogs, ...experiences]
                        .filter(p => p.id !== selectedPost.id)
                        .slice(0, 6)
                        .map((post) => (
                          <button 
                            type="button"
                            key={post.id}
                            onClick={() => setSelectedPost({ 
                              type: (post as Blog).content ? 'blog' : (post as Experience).company ? 'experience' : 'project', 
                              id: post.id 
                            })}
                            className="w-full text-left flex gap-3.5 group cursor-pointer"
                          >
                            <div className="w-16 h-16 rounded-xl overflow-hidden bg-white/[0.03] border border-white/10 flex-shrink-0 flex items-center justify-center">
                              {('image' in post && (post as any).image) ? (
                                <MediaImage src={(post as any).image} alt="" className="w-full h-full object-cover" />
                              ) : (
                                <Briefcase className="w-6 h-6 text-[#9aa0ac] group-hover:text-[#b6f23a] transition-colors" />
                              )}
                            </div>
                            <div className="flex flex-col justify-center min-w-0">
                              <span className="text-[11px] font-medium capitalize text-[#b6f23a]/80 mb-0.5">
                                {(post as Blog).content
                                  ? 'Blog'
                                  : (post as Experience).company
                                  ? 'Experience'
                                  : (post as Project).type === 'graphic'
                                  ? 'Graphic Design'
                                  : (post as Project).type === 'digital'
                                  ? 'Social Media Marketing'
                                  : (post as Project).type === 'web'
                                  ? 'Web'
                                  : (post as Project).type === 'app'
                                  ? 'App'
                                  : (post as Project).type}
                              </span>
                              <h4 className="text-sm font-semibold text-[#f3f4f6] group-hover:text-[#b6f23a] transition-colors line-clamp-2">
                                {(post as any).title || (post as any).role}
                              </h4>
                            </div>
                          </button>
                        ))}
                    </div>
                    
                    <button 
                      type="button"
                      onClick={() => setSelectedPost(null)}
                      className="w-full mt-8 py-3.5 bg-white/[0.04] hover:bg-[#b6f23a] text-[#f3f4f6] hover:text-[#0a0c10] rounded-full border border-white/12 font-semibold text-sm transition-colors cursor-pointer"
                    >
                      Back to Home
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isPinModalOpen && (
          <div className="fixed inset-0 z-[200]">
            <PINModal 
              onSuccess={() => {
                setIsAdminAuthenticated(true);
                sessionStorage.setItem('admin_authenticated', 'true');
                // Store persistent session expiry (2 hours)
                localStorage.setItem('admin_session_expiry', (Date.now() + 2 * 60 * 60 * 1000).toString());
                setIsPinModalOpen(false);
                setShowAdmin(true);
              }} 
              onCancel={() => setIsPinModalOpen(false)} 
            />
          </div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {viewingGallery && (
          <GalleryModal 
            images={viewingGallery.images} 
            title={viewingGallery.title} 
            onClose={() => setViewingGallery(null)} 
          />
        )}
      </AnimatePresence>
    </div>
  );
}
function AdminLoginModal({ onSuccess, onCancel }: { onSuccess: () => void; onCancel: () => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [isAlerting, setIsAlerting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading || attempts >= 3) return;

    setLoading(true);
    setError('');
    try {
      await loginWithEmail(email, password);
      onSuccess();
    } catch (err: any) {
      const newAttempts = attempts + 1;
      setAttempts(newAttempts);
      setIsAlerting(true);
      
      if (newAttempts >= 3) {
        setError('CRITICAL ERROR: SYSTEM LOCKDOWN INITIATED');
        setTimeout(() => {
          onCancel();
        }, 2000);
      } else {
        setError(`ACCESS DENIED: ${3 - newAttempts} ATTEMPTS REMAINING`);
        // Stop alerting after 2s
        setTimeout(() => setIsAlerting(false), 2000);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 1.2, rotateY: 90 }} 
      animate={{ opacity: 1, scale: 1, rotateY: 0 }} 
      transition={{ duration: 0.8, type: "spring" }}
      className={`w-full max-w-sm border-8 p-8 rounded-[40px] shadow-[0_0_50px_rgba(0,0,0,0.5)] relative overflow-hidden transition-colors duration-200 ${
        isAlerting ? 'bg-red-950/40 border-red-900 shadow-[0_0_100px_rgba(239,68,68,0.4)]' : 'bg-[#111] border-[#222]'
      }`}
    >
      {/* Alert Overlay */}
      <AnimatePresence>
        {isAlerting && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.4, 0] }}
            transition={{ repeat: Infinity, duration: 0.4 }}
            className="absolute inset-0 bg-red-600/20 z-0 pointer-events-none"
          />
        )}
      </AnimatePresence>

      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-blue-500 to-transparent" />
      
      <div className="relative z-10">
        <div className="flex justify-center mb-8">
          <div className="p-4 rounded-full bg-neutral-950 border-2 border-neutral-800 shadow-inner">
            <User className={`w-8 h-8 transition-colors ${isAlerting ? 'text-red-500' : 'text-neutral-500'}`} />
          </div>
        </div>

        <h3 className="text-xl font-black uppercase tracking-[0.2em] text-white text-center mb-1">Central Access</h3>
        <p className="text-neutral-500 text-[8px] uppercase font-bold tracking-[0.3em] text-center mb-10 italic">Tier 2 Verification Required</p>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[9px] uppercase font-black text-neutral-600 tracking-[0.3em] ml-2">Identity Hub (Email)</label>
            <input 
              type="email" 
              required 
              disabled={loading || attempts >= 3}
              value={email} 
              onChange={e => setEmail(e.target.value)} 
              className="w-full bg-black border-2 border-neutral-800 rounded-2xl p-4 text-sm font-mono focus:outline-none focus:border-blue-500 transition-all text-white placeholder:text-neutral-800 disabled:opacity-50" 
              placeholder="ADMIN@SECTOR.7"
            />
          </div>
          <div className="space-y-2">
            <label className="text-[9px] uppercase font-black text-neutral-600 tracking-[0.3em] ml-2">Security Key (Password)</label>
            <input 
              type="password" 
              required 
              disabled={loading || attempts >= 3}
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              className="w-full bg-black border-2 border-neutral-800 rounded-2xl p-4 text-sm font-mono focus:outline-none focus:border-blue-500 transition-all text-white disabled:opacity-50" 
            />
          </div>
          
          {error && (
            <motion.p 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className={`${isAlerting || attempts >= 3 ? 'text-red-400' : 'text-red-500'} text-[10px] font-black uppercase tracking-widest text-center bg-red-500/5 py-2 rounded-lg border border-red-500/20`}
            >
              {error}
            </motion.p>
          )}

          <div className="flex flex-col gap-4 pt-4">
            <button 
              type="submit" 
              disabled={loading || attempts >= 3}
              className={`group relative w-full py-5 font-black uppercase tracking-[0.2em] text-[10px] rounded-2xl transition-all shadow-xl active:scale-95 disabled:opacity-50 ${
                isAlerting ? 'bg-red-600 text-white' : 'bg-neutral-100 hover:bg-white text-black'
              }`}
            >
              <span className="relative z-10">
                {attempts >= 3 ? 'SYSTEM LOCKED' : loading ? 'VERIFYING...' : 'CONFIRM ACCESS'}
              </span>
              {!isAlerting && <div className="absolute inset-0 bg-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity" />}
            </button>
            
            <button 
              type="button" 
              onClick={onCancel} 
              className="w-full py-2 text-neutral-600 font-bold uppercase tracking-widest text-[8px] hover:text-white transition-all flex items-center justify-center gap-2"
            >
              <X className="w-3 h-3" />
              Security Exit
            </button>
          </div>
        </form>
      </div>

      {/* Industrial accents */}
      <div className="absolute top-4 left-4 w-2 h-2 bg-neutral-800 rounded-full" />
      <div className="absolute top-4 right-4 w-2 h-2 bg-neutral-800 rounded-full" />
      <div className="absolute bottom-4 left-4 w-2 h-2 bg-neutral-800 rounded-full" />
      <div className="absolute bottom-4 right-4 w-2 h-2 bg-neutral-800 rounded-full" />
    </motion.div>
  );
}

function PINModal({ onSuccess, onCancel }: { onSuccess: () => void; onCancel: () => void }) {

  const [step, setStep] = useState<'pin' | 'success_alert' | 'sliding_out' | 'door_opening' | 'login'>('pin');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [attempts, setAttempts] = useState(0);
  const [isLocked, setIsLocked] = useState(false);
  const [isRedAlert, setIsRedAlert] = useState(false);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const initAudio = () => {
    try {
      if (!audioCtxRef.current) {
        audioCtxRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
      }
      if (audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume();
      }
      return audioCtxRef.current;
    } catch (e) {
      console.error("Audio Context failed", e);
      return null;
    }
  };

  const playClick = () => {
    const ctx = initAudio();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(10, ctx.currentTime + 0.05);
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.05);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.05);
  };

  const playError = () => {
    const ctx = initAudio();
    if (!ctx) return;
    
    // Create an aggressive "REJECTED" sound
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const osc3 = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc1.type = 'sawtooth';
    osc2.type = 'square';
    osc3.type = 'sawtooth';
    
    const now = ctx.currentTime;
    
    // Low, dissonant cluster
    osc1.frequency.setValueAtTime(80, now);
    osc2.frequency.setValueAtTime(85, now);
    osc3.frequency.setValueAtTime(92, now);
    
    // Rapid downward sweep
    osc1.frequency.exponentialRampToValueAtTime(40, now + 0.4);
    osc2.frequency.exponentialRampToValueAtTime(40, now + 0.4);
    osc3.frequency.exponentialRampToValueAtTime(40, now + 0.4);
    
    gain.gain.setValueAtTime(0.3, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
    
    osc1.connect(gain);
    osc2.connect(gain);
    osc3.connect(gain);
    gain.connect(ctx.destination);
    
    osc1.start();
    osc2.start();
    osc3.start();
    osc1.stop(now + 0.4);
    osc2.stop(now + 0.4);
    osc3.stop(now + 0.4);
  };

  const playSiren = () => {
    const ctx = initAudio();
    if (!ctx) return;
    
    const now = ctx.currentTime;
    const duration = 5;
    
    // Harsher, faster siren
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = 'square';
    osc.frequency.setValueAtTime(600, now);
    
    // Rapid pulsating sweeps
    for (let i = 0; i < duration * 2; i++) {
      osc.frequency.exponentialRampToValueAtTime(1200, now + (i * 0.5) + 0.25);
      osc.frequency.exponentialRampToValueAtTime(600, now + (i * 0.5) + 0.5);
    }
    
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.linearRampToValueAtTime(0.1, now + duration - 0.5);
    gain.gain.linearRampToValueAtTime(0, now + duration);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.start();
    osc.stop(now + duration);
  };

  const playSuccess = () => {
    const ctx = initAudio();
    if (!ctx) return;
    const now = ctx.currentTime;
    
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = 'sine';
    // Higher pitched melodic chime
    osc.frequency.setValueAtTime(523.25, now); // C5
    osc.frequency.exponentialRampToValueAtTime(783.99, now + 0.2); // G5
    
    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
    
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.start();
    osc.stop(now + 0.5);
  };

  const handleNumberClick = (num: string) => {
    if (isLocked || step !== 'pin' || pin.length >= 4) return;
    playClick();
    setPin(prev => prev + num);
    setError('');
  };

  const handleClear = () => {
    if (isLocked || step !== 'pin') return;
    playClick();
    setPin('');
  };

  const handleEnter = () => {
    if (isLocked || step !== 'pin') return;
    
    if (pin === '2005') {
      playSuccess();
      // Step 1: Green Alert Pulse (2s)
      setStep('success_alert');
      
      // Step 2: Keypad slides out
      setTimeout(() => {
        setStep('sliding_out');
        
        // Step 3: Vault door starts opening animation
        setTimeout(() => {
          setStep('door_opening');
                        // Step 4: Login form revealed or direct access if session valid
          setTimeout(() => {
            const expiry = localStorage.getItem('admin_session_expiry');
            const isSessionValid = expiry && parseInt(expiry) > Date.now() && auth.currentUser;
            
            if (isSessionValid) {
              onSuccess();
            } else {
              setStep('login');
            }
          }, 5000);
        }, 800);
      }, 2000);
    } else {
      const newAttempts = attempts + 1;
      setAttempts(newAttempts);
      setPin('');

      if (newAttempts >= 3) {
        playSiren();
        setIsRedAlert(true);
        setIsLocked(true);
        
        setTimeout(() => {
          setIsRedAlert(false);
          onCancel();
        }, 5000); 
      } else {
        playError();
        // Just flash the LEDs (which happens automatically via the attempts state)
        // No full screen red alert here
      }
    }
  };

  const KeyButton = ({ label, onClick, className = "", colorClass = "bg-[#add8e6]" }: { key?: string; label: string; onClick: () => void; className?: string; colorClass?: string }) => (
    <button
      type="button"
      onClick={onClick}
      disabled={isLocked || step !== 'pin'}
      className={`h-16 flex items-center justify-center rounded-xl border-t-2 border-l-2 border-white/30 border-r-2 border-b-2 border-black/40 shadow-[2px_2px_5px_rgba(0,0,0,0.4)] active:shadow-inner active:translate-y-[1px] transition-all ${colorClass} ${className}`}
    >
      <span className="text-2xl font-black text-black/80">{label}</span>
    </button>
  );

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center bg-black/95 overflow-hidden">
      <AnimatePresence>
        {isRedAlert && (
          <motion.div 
            key="red-alert-full-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[400] pointer-events-none flex items-center justify-center overflow-hidden"
          >
            {/* The flickering scary red overlay */}
            <motion.div 
              animate={{ opacity: [0.4, 0.8, 0.3, 1, 0.2] }}
              transition={{ repeat: Infinity, duration: 0.1, ease: "linear" }}
              className="absolute inset-0 bg-red-600/40 mix-blend-overlay"
            />
            <motion.div 
              animate={{ opacity: [0.1, 0.5, 0.1] }}
              transition={{ repeat: Infinity, duration: 0.05, ease: "linear" }}
              className="absolute inset-0 bg-red-900/60"
            />
            
            {/* Scanning Lines */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] z-10 bg-[length:100%_2px,3px_100%] pointer-events-none" />

            <div className="relative z-20 flex flex-col items-center gap-4">
              <motion.div
                animate={{ scale: [1, 1.4, 1], rotate: [0, -5, 5, -5, 5, 0] }}
                transition={{ repeat: Infinity, duration: 0.15 }}
              >
                <ShieldAlert className="w-56 h-56 text-red-500 drop-shadow-[0_0_30px_rgba(239,68,68,1)]" />
              </motion.div>
            </div>
          </motion.div>
        )}

        {isLocked && (
          <motion.div 
            key="locked-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-red-950/20 z-[300] pointer-events-none"
          />
        )}
        {step === 'success_alert' && (
          <motion.div 
            key="success-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 1, 0] }}
            transition={{ repeat: Infinity, duration: 0.4 }}
            className="fixed inset-0 bg-green-500/30 z-[300] pointer-events-none mix-blend-overlay"
          />
        )}
      </AnimatePresence>

      <div className="relative w-full h-full flex items-center justify-center">
        
        {/* Step 3: Formal Login Content (Revealed after door opens) */}
        {(step === 'door_opening' || step === 'login') && (
          <motion.div
            key="login-modal-reveal"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={step === 'login' ? { opacity: 1, scale: 1 } : { opacity: 0.3, scale: 0.9 }}
            transition={{ duration: 0.8 }}
            className="absolute inset-0 flex items-center justify-center z-[50]"
          >
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-green-500/10 blur-[100px] rounded-full pointer-events-none" />
            <AdminLoginModal onSuccess={onSuccess} onCancel={onCancel} />
          </motion.div>
        )}

        {/* Step 1: Keypad - slides away to the right */}
        <motion.div 
          animate={
            isRedAlert ? { 
              x: [0, -10, 10, -10, 10, 0],
              y: [0, 5, -5, 5, -5, 0],
              rotate: [0, -1, 1, -1, 1, 0]
            } : 
            step !== 'pin' && step !== 'success_alert' ? { 
              x: "150%", 
              opacity: 0,
              rotateY: 20,
              scale: 0.8,
            } : { x: 0, opacity: 1 }
          }
          transition={isRedAlert ? { repeat: Infinity, duration: 0.1 } : { duration: 0.8, ease: "easeInOut" }}
          className="w-full max-w-[360px] bg-[#1a1a1a] p-6 rounded-[30px] border-[12px] border-[#2a2a2a] shadow-[10px_10px_30px_rgba(0,0,0,0.8)] relative z-[100]"
        >
          {/* LED Indicators */}
          <div className="flex justify-center gap-6 mb-6">
            {[0, 1, 2].map((i) => {
              const isCorrect = step !== 'pin';
              const isFailed = attempts > i;
              return (
                <div key={`led-${i}`} className="flex flex-col items-center gap-1.5">
                  <div 
                    className={`w-4 h-4 rounded-full transition-all duration-500 border-2 border-black/20 ${
                      isCorrect ? 'bg-green-400 shadow-[0_0_15px_#4ade80,0_0_25px_#22c55e]' : 
                      isFailed ? 'bg-red-500 shadow-[0_0_15px_#ef4444,0_0_25px_#dc2626]' : 
                      'bg-neutral-800 shadow-inner'
                    }`} 
                  />
                  <div className={`text-[6px] font-black uppercase tracking-[0.2em] transition-colors duration-500 ${isCorrect ? 'text-green-500' : isFailed ? 'text-red-500' : 'text-neutral-700'}`}>
                    UNIT {i + 1}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Device screen area */}
          <div className="bg-[#101525] rounded-lg p-5 mb-6 border-b-4 border-[#222] shadow-inner relative overflow-hidden h-24 flex flex-col justify-center items-center">
            <div className={`absolute inset-0 ${step === 'success_alert' ? 'bg-green-500/10' : 'bg-gradient-to-b from-blue-900/10 to-transparent'} pointer-events-none`} />
            {isLocked ? (
              <div className="text-red-500 font-mono text-lg font-black animate-pulse uppercase tracking-tighter">System Locked</div>
            ) : step === 'success_alert' ? (
              <div className="text-green-500 font-mono text-lg font-black animate-pulse uppercase tracking-tighter">Access Granted</div>
            ) : (
              <>
                <div className="flex gap-3 mb-1">
                  {[0, 1, 2, 3].map(i => (
                    <div key={`dot-${i}`} className={`w-4 h-4 rounded-full border-2 border-blue-500/30 ${pin.length > i ? 'bg-blue-400 shadow-[0_0_10px_#60a5fa]' : 'bg-transparent'}`} />
                  ))}
                </div>
                <div className="text-blue-400/50 font-mono text-[8px] uppercase tracking-[0.2em] mt-2">Enter Access Key</div>
              </>
            )}
          </div>

          {/* Keypad Grid */}
          <div className="grid grid-cols-3 gap-3">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(num => (
              <KeyButton key={num} label={num} onClick={() => handleNumberClick(num)} />
            ))}
            <KeyButton key="clear" label="CLEAR" onClick={handleClear} colorClass="bg-[#ff0000]" className="!text-[12px] font-black" />
            <KeyButton key="0" label="0" onClick={() => handleNumberClick('0')} />
            <KeyButton key="enter" label="ENTER" onClick={handleEnter} colorClass={step === 'success_alert' ? 'bg-green-400' : 'bg-[#00c851]'} className="!text-[12px] font-black" />
          </div>

          <button onClick={onCancel} className="absolute top-2 right-4 text-white/10 hover:text-white/40"><X className="w-4 h-4" /></button>
        </motion.div>

        {/* The Sliding Vault Doors */}
        <AnimatePresence>
          {(step === 'door_opening' || step === 'login') && (
            <div className="absolute inset-0 z-[200] flex pointer-events-none overflow-hidden">
              {/* Green Light Burst behind doors */}
              {step === 'door_opening' && (
                <motion.div 
                  key="light-burst"
                  initial={{ opacity: 0, scaleX: 0, scaleY: 0.1 }}
                  animate={{ 
                    opacity: [0, 1, 0.8, 0], 
                    scaleX: [0, 1, 3, 8], 
                    scaleY: [0.1, 0.5, 2, 6] 
                  }}
                  transition={{ duration: 3, times: [0, 0.2, 0.5, 1], ease: "easeOut" }}
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-full bg-green-400 blur-[60px] z-[150] pointer-events-none will-change-transform"
                />
              )}
              {/* Left Door */}
              <motion.div 
                key="left-vault-door"
                initial={{ x: 0 }}
                animate={(step === 'door_opening' || step === 'login') ? { x: "-100%" } : { x: 0 }}
                transition={{ 
                  duration: 3, 
                  ease: [0.16, 1, 0.3, 1], // Expo Out
                  force3D: true 
                }}
                className="w-1/2 h-full bg-[#111] border-r-8 border-[#333] shadow-[inner_0_0_100px_rgba(0,0,0,1)] relative flex items-center justify-end overflow-hidden will-change-transform"
              >
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_right,_#222,_#111)]" />
                <div className="mr-8 z-10">
                  <div className="w-40 h-40 rounded-full border-[12px] border-[#222] shadow-[inset_0_0_40px_rgba(0,0,0,1)] relative flex items-center justify-center bg-[#0a0a0a]">
                    <motion.div 
                      animate={(step === 'door_opening' || step === 'login') ? { rotate: 720 } : {}}
                      transition={{ duration: 3, ease: [0.16, 1, 0.3, 1] }}
                      className="w-28 h-6 bg-neutral-800 rounded-full shadow-lg border-2 border-neutral-700"
                    />
                    <div className="absolute w-8 h-8 rounded-full bg-neutral-900 border-4 border-neutral-800" />
                  </div>
                </div>
              </motion.div>
              {/* Right Door */}
              <motion.div 
                key="right-vault-door"
                initial={{ x: 0 }}
                animate={(step === 'door_opening' || step === 'login') ? { x: "100%" } : { x: 0 }}
                transition={{ 
                  duration: 3, 
                  ease: [0.16, 1, 0.3, 1], // Expo Out
                  force3D: true 
                }}
                className="w-1/2 h-full bg-[#111] border-l-8 border-[#333] shadow-[inner_0_0_100px_rgba(0,0,0,1)] relative flex items-center justify-start overflow-hidden will-change-transform"
              >
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_left,_#222,_#111)]" />
                <div className="ml-8 z-10">
                  <div className="w-40 h-40 rounded-full border-[12px] border-[#222] shadow-[inset_0_0_40px_rgba(0,0,0,1)] relative flex items-center justify-center bg-[#0a0a0a]">
                    <motion.div 
                      animate={(step === 'door_opening' || step === 'login') ? { rotate: -720 } : {}}
                      transition={{ duration: 3, ease: [0.16, 1, 0.3, 1] }}
                      className="w-28 h-6 bg-neutral-800 rounded-full shadow-lg border-2 border-neutral-700"
                    />
                    <div className="absolute w-8 h-8 rounded-full bg-neutral-900 border-4 border-neutral-800" />
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}


