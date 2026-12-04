import React, { useState, useEffect, useRef } from 'react';
import gsap from 'gsap';
import {
  Mail,
  Menu,
  X,
  LogIn,
  ChevronRight,
  ExternalLink
} from 'lucide-react';

import {
  subscribeToPublicProfile,
  subscribeToPublicEvents,
  DEFAULT_PUBLIC_PROFILE
} from '../services/publicProfileService';
import { NexusCanvas } from '../components/nexus/NexusCanvas';
import { HolographicCursor } from '../components/nexus/HolographicCursor';
import { NexusHudViews } from '../components/nexus/NexusHudViews';

const VALID_PAGES = [
  'home',
  'about-iei',
  'divisions',
  'events',
  'membership',
  'governance',
  'contact'
];

const NAV_ITEMS = [
  { id: 'home', label: 'Home' },
  { id: 'about-iei', label: 'About IEI' },
  { id: 'divisions', label: 'Divisions' },
  { id: 'events', label: 'Events' },
  { id: 'membership', label: 'Membership' },
  { id: 'governance', label: 'Governance' },
  { id: 'contact', label: 'Contact' }
];

function resolveRouteFromHash() {
  if (typeof window === 'undefined') return { page: 'home', subSection: null };
  const raw = window.location.hash.replace(/^#/, '').toLowerCase();
  if (raw === 'student-chapter' || raw === 'about-chapter') {
    return { page: 'governance', subSection: 'chapter' };
  }
  if (raw === 'gallery') {
    return { page: 'about-iei', subSection: 'gallery' };
  }
  if (raw === 'upcoming-events' || raw === 'events') {
    return { page: 'events', subSection: null };
  }
  if (raw === 'contact-details' || raw === 'contacts' || raw === 'contact') {
    return { page: 'contact', subSection: null };
  }
  return {
    page: VALID_PAGES.includes(raw) ? raw : 'home',
    subSection: null
  };
}

export function WelcomePage({ onNavigateToLogin }) {
  const [profile, setProfile] = useState(DEFAULT_PUBLIC_PROFILE);
  const [publicEvents, setPublicEvents] = useState([]);
  const [isSideMenuOpen, setIsSideMenuOpen] = useState(false);
  const [isHovering3D, setIsHovering3D] = useState(false);

  const initialRoute = resolveRouteFromHash();
  const [activePage, setActivePage] = useState(initialRoute.page);
  const [subSection, setSubSection] = useState(initialRoute.subSection);

  const headerRef = useRef(null);
  const hudContentRef = useRef(null);

  // Subscribe to live public profile updates (Hostinger MySQL or Cloud Firestore)
  useEffect(() => {
    const unsubProfile = subscribeToPublicProfile((data) => {
      if (data) setProfile(data);
    });
    const unsubEvents = subscribeToPublicEvents((events) => {
      if (Array.isArray(events)) setPublicEvents(events);
    });
    return () => {
      unsubProfile();
      unsubEvents();
    };
  }, []);

  // Keep active page in sync with browser Back / Forward navigation
  useEffect(() => {
    const handleHashChange = () => {
      if (window.location.hash === '#login' || window.location.hash === '#waiting-room') return;
      const resolved = resolveRouteFromHash();
      setActivePage(resolved.page);
      setSubSection(resolved.subSection);
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Smooth fade/glide transition inside the centered blended HUD on destination switch
  useEffect(() => {
    const el = hudContentRef.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    gsap.killTweensOf(el);
    gsap.fromTo(
      el,
      { opacity: 0, y: 12 },
      { opacity: 1, y: 0, duration: 0.44, ease: 'power2.out', clearProps: 'transform' }
    );
  }, [activePage, subSection]);

  const navigateToPage = (pageId, nextSub = null) => {
    setIsSideMenuOpen(false);
    const target = VALID_PAGES.includes(pageId) ? pageId : 'home';
    setActivePage(target);
    setSubSection(nextSub);

    if (typeof window !== 'undefined') {
      if (target === 'home' && !nextSub) {
        window.history.pushState('', document.title, window.location.pathname + window.location.search);
      } else {
        window.location.hash = `#${nextSub === 'gallery' ? 'gallery' : target}`;
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    if (hudContentRef.current) {
      hudContentRef.current.scrollTop = 0;
    }
  };

  // Three lines breakdown for the Chapter introduction
  const chapterLines =
    Array.isArray(profile.aboutChapterLines) && profile.aboutChapterLines.length === 3
      ? profile.aboutChapterLines
      : (profile.aboutChapterContent || '').split('\n').filter(Boolean).slice(0, 3);

  const fallbackLines = [
    'Empowering future engineers through multidisciplinary technical symposiums, research, and innovation.',
    'Fostering academic excellence, professional ethics, and hands-on technological leadership across departments.',
    'Operating under the national charter of The Institution of Engineers (India) at Dr. M.G.R. Educational and Research Institute.'
  ];

  const displayLines = chapterLines.length === 3 ? chapterLines : fallbackLines;

  const membershipUrl =
    profile.membershipFormUrl ||
    'https://docs.google.com/forms/d/e/1FAIpQLScd31MirxM6OjdMjEz_cL1AcwNJDdQ-y8nmyllHBmNkNarUlw/viewform?usp=publish-editor';

  const officialEmail = profile.officialEmail || 'iei@drmgrdu.ac.in';

  return (
    <div className="min-h-screen bg-[#040812] text-slate-100 flex flex-col font-sans selection:bg-[#f0b938] selection:text-[#09101d] relative overflow-x-hidden iei-holo-cursor-active">
      {/* FULL-SCREEN 3D MULTIVERSE, LIVING NEURAL NETWORK & PERMANENT TOP-LEFT IEI COIN */}
      <NexusCanvas
        activeUniverse={activePage}
        logoUrl={profile.aboutIeiLogo || '/assets/apk-logo.png'}
        headerRef={headerRef}
        onHover3DChange={setIsHovering3D}
        onCoinClick={() => navigateToPage('home')}
      />

      {/* COMPACT, FAST FUTURISTIC HOLOGRAPHIC CURSOR (Desktop fine-pointer only) */}
      <HolographicCursor isHovering3D={isHovering3D} />

      {/* INSTITUTIONAL FIXED HEADER & TOP UTILITY STRIP */}
      <header
        ref={headerRef}
        className="fixed top-0 left-0 right-0 z-40 bg-white border-b border-slate-200/90 shadow-md"
      >
        {/* Top Dark Utility Strip (#060b16) */}
        <div className="bg-[#060b16] text-white text-[11px] py-1.5 px-3 sm:px-6">
          <div className="max-w-[1440px] mx-auto flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span className="bg-[#f0b938] text-[#09101d] font-black px-2 py-0.5 rounded text-[10px] tracking-wider uppercase shrink-0">
                NAAC A+ ACCREDITED
              </span>
              <span className="font-semibold text-slate-300 hidden md:inline truncate">
                Dr. M.G.R. Educational and Research Institute (Deemed to be University)
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-300 font-medium text-[11px] shrink-0">
              <Mail className="w-3.5 h-3.5 text-[#f0b938] shrink-0" />
              <a
                href={`mailto:${officialEmail}`}
                data-cursor="nav"
                className="text-[#f0b938] hover:text-amber-200 font-semibold transition-colors"
              >
                {officialEmail}
              </a>
            </div>
          </div>
        </div>

        {/* Main White Navigation Bar (#ffffff) */}
        <div className="max-w-[1440px] mx-auto px-2.5 sm:px-6 py-2 flex items-center justify-between gap-1.5 sm:gap-3">
          {/* Left Institutional Logos & Enlarged Official IEI Emblem */}
          <button
            type="button"
            onClick={() => navigateToPage('home')}
            data-cursor="nav"
            className="flex items-center gap-1.5 sm:gap-3 min-w-0 shrink text-left focus-visible:outline-2 focus-visible:outline-[#0a101d] rounded-lg"
            title="Return to IEI MGR Home"
          >
            <img
              src="/assets/website-logo.png"
              alt="Dr. M.G.R. Educational and Research Institute"
              className="h-6 sm:h-10 xl:h-11 w-auto object-contain shrink-0"
            />
            <div className="h-7 sm:h-10 w-px bg-slate-200 hidden sm:block shrink-0" />
            <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
              {/* Enlarged Circular Frame (~56x56px on desktop) with Unmodified Official Blue IEI Emblem */}
              <div className="w-8 h-8 sm:w-12 sm:h-12 xl:w-[56px] xl:h-[56px] rounded-full bg-white border border-slate-200 shadow-xs p-0.5 sm:p-1 flex items-center justify-center shrink-0">
                <img
                  src={profile.aboutIeiLogo || '/assets/apk-logo.png'}
                  alt="IEI Royal Charter Emblem"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="text-left leading-tight min-w-0">
                <span className="text-[10px] sm:text-xs font-black text-[#09101d] uppercase tracking-wide block font-display whitespace-nowrap truncate">
                  IEI DASHBOARD SYSTEM
                </span>
                <span className="hidden sm:block text-[10px] font-bold text-amber-600 whitespace-nowrap truncate">
                  The Institution of Engineers (India)
                </span>
              </div>
            </div>
          </button>

          {/* Desktop Navigation & Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <nav className="hidden xl:flex items-center gap-0.5 text-[11px] font-bold text-slate-700" aria-label="Main Navigation">
              {NAV_ITEMS.map((item) => {
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-cursor="nav"
                    onClick={() => navigateToPage(item.id)}
                    className={`px-2.5 py-1.5 rounded-full whitespace-nowrap transition-all focus-visible:outline-2 focus-visible:outline-[#0a101d] ${
                      isActive
                        ? 'bg-[#0a101d] text-white shadow-xs'
                        : 'text-slate-700 hover:bg-slate-100 hover:text-[#0a101d]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}

              <a
                href={membershipUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="nav"
                className="ml-0.5 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11px] font-extrabold text-[#09101d] bg-[#f0b938]/20 hover:bg-[#f0b938]/40 border border-[#f0b938]/60 whitespace-nowrap transition-colors"
              >
                <span>Join IEI</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </nav>

            {/* COMMITTEE LOGIN BUTTON */}
            <button
              type="button"
              onClick={onNavigateToLogin}
              data-cursor="button"
              className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 bg-[#09101d] hover:bg-slate-900 text-white rounded-xl text-[10px] sm:text-[11px] font-black uppercase tracking-wider shadow-sm transition-all border border-slate-700 hover:border-[#f0b938] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-[#f0b938]"
              title="Open Member Portal Sign In"
            >
              <LogIn className="w-3.5 h-3.5 text-[#f0b938] shrink-0" />
              <span className="hidden sm:inline">COMMITTEE LOGIN</span>
              <span className="sm:hidden">LOGIN</span>
            </button>

            {/* Mobile / Tablet Hamburger Drawer Toggle */}
            <button
              type="button"
              onClick={() => setIsSideMenuOpen(!isSideMenuOpen)}
              data-cursor="button"
              className="p-1.5 sm:p-2 rounded-xl text-slate-700 hover:bg-slate-100 xl:hidden shrink-0"
              aria-label="Toggle Navigation Menu"
            >
              {isSideMenuOpen ? <X className="w-5 h-5 sm:w-6 sm:h-6" /> : <Menu className="w-5 h-5 sm:w-6 sm:h-6" />}
            </button>
          </div>
        </div>
      </header>

      {/* MOBILE / TABLET SLIDE-OUT NAVIGATION DRAWER */}
      {isSideMenuOpen && (
        <div className="fixed inset-0 z-50 xl:hidden flex">
          <div
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs transition-opacity"
            onClick={() => setIsSideMenuOpen(false)}
          />
          <div className="relative ml-auto w-4/5 max-w-xs bg-white h-full shadow-2xl flex flex-col p-6 z-10 text-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
              <span className="text-xs font-black uppercase tracking-wider text-[#09101d] font-display">
                MGR IEI Navigation
              </span>
              <button
                type="button"
                onClick={() => setIsSideMenuOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-500"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex flex-col gap-1.5 text-sm font-bold text-slate-800">
              {NAV_ITEMS.map((item) => {
                const isActive = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateToPage(item.id)}
                    className={`flex items-center justify-between py-2.5 px-3 rounded-xl text-left transition-colors ${
                      isActive ? 'bg-[#0a101d] text-white' : 'hover:bg-slate-100 text-slate-800'
                    }`}
                  >
                    <span>{item.label}</span>
                    <ChevronRight className={`w-4 h-4 ${isActive ? 'text-[#f0b938]' : 'text-slate-400'}`} />
                  </button>
                );
              })}

              <a
                href={membershipUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setIsSideMenuOpen(false)}
                className="flex items-center justify-between py-2.5 px-3 rounded-xl bg-[#f0b938]/20 text-[#09101d] border border-[#f0b938]/50 mt-1"
              >
                <span>Join IEI</span>
                <ExternalLink className="w-4 h-4 text-amber-700" />
              </a>
            </nav>

            <div className="mt-auto pt-6 border-t border-slate-100">
              <button
                type="button"
                onClick={() => {
                  setIsSideMenuOpen(false);
                  onNavigateToLogin();
                }}
                className="w-full flex items-center justify-center gap-2 py-3 bg-[#09101d] text-white font-black text-xs uppercase tracking-wider rounded-xl shadow-md border border-[#f0b938]/50"
              >
                <LogIn className="w-4 h-4 text-[#f0b938]" />
                <span>COMMITTEE LOGIN</span>
              </button>
              <p className="text-[10px] text-center text-slate-500 mt-2">
                Protected committee member authentication
              </p>
            </div>
          </div>
        </div>
      )}

      {/* CENTERED, SPACIOUS, BLENDED INFO BOX (Desktop centered HUD / Mobile clean lower card) */}
      <main className="relative z-10 flex-1 flex flex-col md:items-center md:justify-center pointer-events-none pt-[280px] sm:pt-[310px] md:pt-[102px] pb-5 md:pb-4 px-3 sm:px-6">
        <section
          ref={hudContentRef}
          data-hud-interactive="true"
          className="pointer-events-auto w-full md:w-[min(860px,62vw)] md:max-h-[calc(100vh-148px)] overflow-y-auto iei-hud-scroll iei-hud-glass rounded-3xl p-5 sm:p-7 lg:p-8"
          aria-live="polite"
        >
          <NexusHudViews
            activePage={activePage}
            subSection={subSection}
            profile={profile}
            publicEvents={publicEvents}
            displayLines={displayLines}
            onNavigatePage={navigateToPage}
            onNavigateToLogin={onNavigateToLogin}
          />
        </section>
      </main>
    </div>
  );
}
