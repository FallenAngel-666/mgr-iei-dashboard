import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  ExternalLink,
  BookOpen,
  Award,
  Calendar,
  MapPin,
  Users,
  CheckCircle2,
  Phone,
  Mail,
  ShieldCheck,
  Cpu,
  Image as ImageIcon,
  Layers,
  LogIn,
  ChevronRight
} from 'lucide-react';
import { PhotoCarousel } from '../welcome/PhotoCarousel';

const CORE_DIVISIONS = [
  { code: 'CPDB', name: 'Computer Engineering', focus: 'AI, Cloud Architecture, Cybersecurity & Software Systems' },
  { code: 'ETDB', name: 'Electronics & Telecom', focus: 'VLSI, Embedded IoT, 5G RF & Signal Processing' },
  { code: 'ELDB', name: 'Electrical Engineering', focus: 'Smart Grids, Power Electronics & Renewable Energy' },
  { code: 'MCDB', name: 'Mechanical Engineering', focus: 'Robotics, CAD/CAM, Thermal & Mechatronics' },
  { code: 'CVDB', name: 'Civil Engineering', focus: 'Structural Design, Smart Cities & Sustainable Infra' },
  { code: 'ASDB', name: 'Aerospace Engineering', focus: 'Avionics, Propulsion & Unmanned Aerial Systems' },
  { code: 'CHDB', name: 'Chemical Engineering', focus: 'Process Optimization, Materials & Green Catalysis' },
  { code: 'PRDB', name: 'Production Engineering', focus: 'Industry 4.0, Additive Mfg & Quality Analytics' }
];

const ALL_15_DIVISIONS = [
  'Aerospace', 'Agricultural', 'Architectural', 'Chemical', 'Civil',
  'Computer', 'Electrical', 'Electronics & Telecom', 'Environmental',
  'Marine', 'Mechanical', 'Metallurgical & Materials', 'Mining',
  'Production', 'Textile'
];

export function NexusHudViews({
  activePage,
  subSection = null,
  profile,
  publicEvents = [],
  displayLines = [],
  onNavigatePage,
  onNavigateToLogin
}) {
  const [aboutTab, setAboutTab] = useState(subSection === 'gallery' ? 'gallery' : 'heritage');
  const [eventsTab, setEventsTab] = useState(subSection === 'gallery' ? 'gallery' : 'upcoming');
  const [selectedDivIdx, setSelectedDivIdx] = useState(0);

  useEffect(() => {
    if (subSection === 'gallery') {
      setAboutTab('gallery');
      setEventsTab('gallery');
    } else {
      setAboutTab('heritage');
      setEventsTab('upcoming');
    }
  }, [activePage, subSection]);

  const officialEmail = profile?.officialEmail || 'iei@drmgrdu.ac.in';
  const membershipUrl =
    profile?.membershipFormUrl ||
    'https://docs.google.com/forms/d/e/1FAIpQLScd31MirxM6OjdMjEz_cL1AcwNJDdQ-y8nmyllHBmNkNarUlw/viewform?usp=publish-editor';

  // --------------------------------------------------------------------------
  // 1. HOME (Central Cosmic Universe)
  // --------------------------------------------------------------------------
  if (activePage === 'home') {
    return (
      <div className="text-center space-y-5 sm:space-y-6 iei-hud-text-shadow">
        <div className="inline-flex items-center gap-2 bg-[#f0b938]/15 border border-[#f0b938]/40 text-[#f0b938] text-[10px] sm:text-[11px] font-black px-3.5 py-1.5 rounded-full uppercase tracking-[0.16em]">
          <Sparkles className="w-3.5 h-3.5 text-[#f0b938]" />
          <span>CHARTERED INSTITUTIONAL STUDENT CHAPTER • 1935</span>
        </div>

        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-4xl lg:text-[42px] font-black text-white font-display tracking-tight leading-tight">
            Dr. M.G.R. Educational &amp; Research Institute
          </h1>
          <p className="text-lg sm:text-2xl lg:text-[26px] font-black font-display tracking-wide text-[#f0b938]">
            THE INSTITUTION OF ENGINEERS (INDIA)
          </p>
        </div>

        <p className="text-xs sm:text-sm text-slate-200/95 max-w-2xl mx-auto leading-relaxed">
          Welcome to the official institutional student portal of MGR IEI Student Chapter.
          Fostering technical innovation, professional leadership, and multidisciplinary engineering excellence across campus.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <a
            href={membershipUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="button"
            className="inline-flex items-center gap-2 px-5 sm:px-6 py-3 bg-gradient-to-r from-[#f0b938] to-amber-400 hover:from-amber-300 hover:to-[#f0b938] text-[#09101d] font-black text-[11px] sm:text-xs uppercase tracking-wider rounded-xl shadow-[0_0_24px_rgba(240,185,56,0.35)] transition-all"
          >
            <span>GET IEI STUDENT MEMBERSHIP</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>

          <button
            type="button"
            onClick={() => onNavigatePage('governance')}
            data-cursor="button"
            className="inline-flex items-center gap-1.5 px-5 sm:px-6 py-3 bg-white/10 hover:bg-white/15 text-white font-bold text-[11px] sm:text-xs uppercase tracking-wider rounded-xl border border-cyan-400/35 hover:border-[#f0b938]/60 transition-all"
          >
            <span>ABOUT CHAPTER</span>
            <ChevronRight className="w-3.5 h-3.5 text-[#00d9ff]" />
          </button>
        </div>

        {/* 4 Compact Institutional Metric Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 pt-2">
          {[
            { val: '1920', label: 'Established in Kolkata', accent: 'text-[#f0b938]' },
            { val: '1935', label: 'Royal Charter', accent: 'text-[#00d9ff]' },
            { val: '125+', label: 'Centres Worldwide', accent: 'text-[#f0b938]' },
            { val: '15', label: 'Engineering Divisions', accent: 'text-[#00d9ff]' }
          ].map((m) => (
            <div
              key={m.label}
              className="p-3 rounded-2xl bg-[#070d1c]/60 border border-white/10 hover:border-[#f0b938]/40 transition-colors text-center"
            >
              <div className={`text-lg sm:text-xl font-black font-display ${m.accent}`}>{m.val}</div>
              <div className="text-[10px] sm:text-[11px] font-semibold text-slate-300 mt-0.5 leading-snug">
                {m.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // 2. ABOUT IEI (Heritage Galaxy + Chapter Gallery)
  // --------------------------------------------------------------------------
  if (activePage === 'about-iei') {
    return (
      <div className="space-y-5 iei-hud-text-shadow">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3.5">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[#f0b938] text-[11px] font-bold uppercase tracking-widest">
              <BookOpen className="w-3.5 h-3.5" />
              <span>Statutory Engineering Body • Royal Charter 1935</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white font-display tracking-tight mt-0.5">
              {profile?.aboutIeiHeading || 'THE INSTITUTION OF ENGINEERS (INDIA)'}
            </h2>
          </div>

          <div className="inline-flex p-1 rounded-xl bg-[#040812]/70 border border-white/15 gap-1">
            <button
              type="button"
              onClick={() => setAboutTab('heritage')}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors ${
                aboutTab === 'heritage'
                  ? 'bg-[#f0b938] text-[#09101d]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Royal Charter
            </button>
            <button
              type="button"
              onClick={() => setAboutTab('gallery')}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors ${
                aboutTab === 'gallery'
                  ? 'bg-[#f0b938] text-[#09101d]'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <ImageIcon className="w-3 h-3" />
              <span>Photo Gallery</span>
            </button>
          </div>
        </div>

        {aboutTab === 'heritage' ? (
          <div className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
              <div className="md:col-span-4 flex flex-col items-center text-center">
                <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-white/95 border-2 border-[#f0b938]/70 p-2.5 shadow-[0_0_25px_rgba(240,185,56,0.28)] flex items-center justify-center">
                  <img
                    src={profile?.aboutIeiLogo || '/assets/apk-logo.png'}
                    alt="THE INSTITUTION OF ENGINEERS (INDIA) Emblem"
                    className="w-full h-full object-contain"
                  />
                </div>
                <span className="text-[11px] font-black text-[#f0b938] uppercase tracking-widest mt-3 font-display">
                  IEI Chartered Emblem
                </span>
                <span className="text-[10px] text-slate-300">Established 1920 • Royal Charter 1935</span>
              </div>

              <div className="md:col-span-8 space-y-3">
                <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                  {profile?.aboutIeiContent}
                </p>
                <div className="grid grid-cols-3 gap-2.5 pt-1 text-center">
                  <div className="p-2.5 rounded-xl bg-[#070d1c]/65 border border-white/10">
                    <span className="text-[#f0b938] font-black text-base block font-display">1920</span>
                    <span className="text-[10px] text-slate-300">Kolkata HQ</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#070d1c]/65 border border-white/10">
                    <span className="text-[#00d9ff] font-black text-base block font-display">1935</span>
                    <span className="text-[10px] text-slate-300">Royal Charter</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#070d1c]/65 border border-white/10">
                    <span className="text-[#f0b938] font-black text-base block font-display">125+</span>
                    <span className="text-[10px] text-slate-300">Centres Global</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-white/10">
              <div className="p-3.5 rounded-2xl bg-[#070d1c]/60 border border-white/10">
                <h3 className="text-xs font-black text-[#f0b938] font-display">15 Engineering Divisions</h3>
                <p className="text-[11px] text-slate-300 mt-1.5 leading-relaxed">
                  Covers Aerospace, Agricultural, Architectural, Chemical, Civil, Computer, Electrical, Electronics, Environmental, Marine, Mechanical, Metallurgy, Mining, Production &amp; Textile.
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#070d1c]/60 border border-white/10">
                <h3 className="text-xs font-black text-[#00d9ff] font-display">Global Recognition</h3>
                <p className="text-[11px] text-slate-300 mt-1.5 leading-relaxed">
                  Represents India in international engineering bodies including WFEO, FEISCA, and the International Professional Engineers Agreement.
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#070d1c]/60 border border-white/10">
                <h3 className="text-xs font-black text-[#f0b938] font-display">Research &amp; Journals</h3>
                <p className="text-[11px] text-slate-300 mt-1.5 leading-relaxed">
                  Publishes peer-reviewed Springer Nature journals (Series A–E), hosts national conventions, and funds student R&amp;D grants.
                </p>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <PhotoCarousel photos={profile?.carouselPhotos} />
          </div>
        )}
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // 3. DIVISIONS (Engineering Universe)
  // --------------------------------------------------------------------------
  if (activePage === 'divisions') {
    const activeDiv = CORE_DIVISIONS[selectedDivIdx] || CORE_DIVISIONS[0];
    return (
      <div className="space-y-4 iei-hud-text-shadow">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[#00d9ff] text-[11px] font-bold uppercase tracking-widest">
              <Cpu className="w-3.5 h-3.5" />
              <span>Multidisciplinary Engineering Architecture</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white font-display tracking-tight mt-0.5">
              IEI 15 Technical Divisions &amp; Campus Nodes
            </h2>
          </div>
          <span className="px-3 py-1 rounded-full bg-[#087cff]/20 border border-[#00d9ff]/35 text-[10px] font-black text-[#00d9ff] uppercase tracking-wider">
            8 Active Campus Nodes
          </span>
        </div>

        {/* Interactive 8 Division Selector Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {CORE_DIVISIONS.map((div, idx) => {
            const selected = idx === selectedDivIdx;
            return (
              <button
                key={div.code}
                type="button"
                onClick={() => setSelectedDivIdx(idx)}
                data-cursor="button"
                className={`p-3 rounded-2xl text-left border transition-all ${
                  selected
                    ? 'bg-[#087cff]/25 border-[#f0b938] shadow-[0_0_16px_rgba(240,185,56,0.22)]'
                    : 'bg-[#070d1c]/60 border-white/10 hover:border-cyan-400/50'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-[10px] font-mono font-bold ${selected ? 'text-[#f0b938]' : 'text-[#00d9ff]'}`}>
                    {div.code}
                  </span>
                  <Layers className="w-3.5 h-3.5 text-slate-400" />
                </div>
                <div className="text-xs font-bold text-white mt-1 line-clamp-1">{div.name}</div>
              </button>
            );
          })}
        </div>

        {/* Selected Division Telemetry Detail */}
        <div className="p-4 rounded-2xl bg-[#040812]/70 border border-[#00d9ff]/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-[#f0b938]">
              ACTIVE DIVISION NODE • {activeDiv.code}
            </span>
            <h3 className="text-sm sm:text-base font-black text-white font-display mt-0.5">
              {activeDiv.name} Division
            </h3>
            <p className="text-xs text-slate-300 mt-1">{activeDiv.focus}</p>
          </div>
          <a
            href={membershipUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="button"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#f0b938] text-[#09101d] font-black text-[11px] uppercase tracking-wider shrink-0 self-start sm:self-center"
          >
            <span>Join Division</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Full 15 National IEI Divisions Badges */}
        <div className="pt-1">
          <div className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-2">
            All 15 Chartered IEI Engineering Divisions
          </div>
          <div className="flex flex-wrap gap-1.5">
            {ALL_15_DIVISIONS.map((d) => (
              <span
                key={d}
                className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-[10px] font-medium text-slate-200"
              >
                {d}
              </span>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // 4. EVENTS (Event Galaxy + Chapter Highlights)
  // --------------------------------------------------------------------------
  if (activePage === 'events') {
    return (
      <div className="space-y-4 iei-hud-text-shadow">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[#00d9ff] text-[11px] font-bold uppercase tracking-widest">
              <Calendar className="w-3.5 h-3.5" />
              <span>Technical Symposiums &amp; Workshops</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white font-display tracking-tight mt-0.5">
              Upcoming Events &amp; Chapter Highlights
            </h2>
          </div>

          <div className="inline-flex p-1 rounded-xl bg-[#040812]/70 border border-white/15 gap-1">
            <button
              type="button"
              onClick={() => setEventsTab('upcoming')}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors ${
                eventsTab === 'upcoming' ? 'bg-[#f0b938] text-[#09101d]' : 'text-slate-300 hover:text-white'
              }`}
            >
              Upcoming ({publicEvents?.length || 0})
            </button>
            <button
              type="button"
              onClick={() => setEventsTab('gallery')}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-[11px] font-bold transition-colors ${
                eventsTab === 'gallery' ? 'bg-[#f0b938] text-[#09101d]' : 'text-slate-300 hover:text-white'
              }`}
            >
              <ImageIcon className="w-3 h-3" />
              <span>Chapter Gallery</span>
            </button>
          </div>
        </div>

        {eventsTab === 'gallery' ? (
          <PhotoCarousel photos={profile?.carouselPhotos} />
        ) : publicEvents && publicEvents.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {publicEvents.map((evt) => (
              <div
                key={evt.id}
                className="rounded-2xl overflow-hidden bg-[#070d1c]/75 border border-white/15 hover:border-[#f0b938]/50 transition-all flex flex-col"
              >
                {evt.posterUrl ? (
                  <div className="h-36 w-full bg-slate-950 overflow-hidden">
                    <img
                      src={evt.posterUrl}
                      alt={evt.title || 'Event Poster'}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="h-28 w-full bg-gradient-to-br from-[#0B2545] to-[#040812] flex flex-col items-center justify-center text-[#f0b938]">
                    <Calendar className="w-7 h-7 mb-1 opacity-85" />
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
                      Official Chapter Event
                    </span>
                  </div>
                )}

                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#f0b938] mb-1">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{evt.date || 'Date Announced Soon'}</span>
                      {evt.time && <span>• {evt.time}</span>}
                    </div>
                    <h3 className="text-sm font-black text-white line-clamp-2">{evt.title}</h3>
                    {evt.venue && (
                      <p className="text-[11px] text-slate-300 flex items-center gap-1 mt-1">
                        <MapPin className="w-3 h-3 text-[#00d9ff] shrink-0" />
                        <span className="truncate">{evt.venue}</span>
                      </p>
                    )}
                    <p className="text-[11px] text-slate-300 mt-2 line-clamp-2 leading-relaxed">
                      {evt.description || 'Join us for this exciting chapter program.'}
                    </p>
                  </div>

                  {evt.registrationLink && (
                    <a
                      href={evt.registrationLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-cursor="button"
                      className="w-full inline-flex items-center justify-center gap-1.5 py-2 rounded-xl bg-[#f0b938] hover:bg-amber-300 text-[#09101d] font-black text-[11px] uppercase tracking-wider"
                    >
                      <span>Register for Event</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center p-6 sm:p-8 rounded-2xl bg-[#070d1c]/60 border border-white/10 max-w-lg mx-auto">
            <div className="w-12 h-12 rounded-2xl bg-[#087cff]/15 border border-[#00d9ff]/30 text-[#00d9ff] flex items-center justify-center mx-auto mb-3">
              <Calendar className="w-6 h-6" />
            </div>
            <h3 className="text-sm sm:text-base font-black text-white font-display">
              Upcoming events will be updated soon.
            </h3>
            <p className="text-xs text-slate-300 mt-2 leading-relaxed">
              Our chapter committee is actively finalizing the calendar for upcoming symposiums, technical paper presentations, and industrial visits.
            </p>
          </div>
        )}
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // 5. MEMBERSHIP (Community Universe)
  // --------------------------------------------------------------------------
  if (activePage === 'membership') {
    const benefits = [
      {
        title: 'Official IEI Student Membership Card',
        desc: 'Recognized across 125+ IEI Centres in India and partner international engineering bodies.'
      },
      {
        title: 'National Symposiums & Hackathons',
        desc: 'Priority registration and participation in technical workshops, seminars, and national competitions.'
      },
      {
        title: 'Research Grants & Springer Journals',
        desc: 'Eligibility for IEI R&D student project funding and access to technical publications.'
      },
      {
        title: 'Professional Charter Career Pathway',
        desc: 'Direct foundation toward Chartered Engineer (CEng) credentials and institutional leadership roles.'
      }
    ];

    return (
      <div className="space-y-5 iei-hud-text-shadow">
        <div className="text-center space-y-1.5">
          <div className="inline-flex items-center gap-1.5 bg-[#f0b938]/15 border border-[#f0b938]/35 text-[#f0b938] text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest">
            <Users className="w-3.5 h-3.5" />
            <span>Join the Global Engineering Network</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-white font-display tracking-tight">
            IEI Student Membership
          </h2>
          <p className="text-xs sm:text-sm text-slate-200 max-w-xl mx-auto leading-relaxed">
            Apply today to receive your official IEI Student Membership Card and unlock national symposiums, research grants, and Chartered Engineer pathways.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {benefits.map((b) => (
            <div
              key={b.title}
              className="p-4 rounded-2xl bg-[#070d1c]/65 border border-white/10 flex items-start gap-3"
            >
              <CheckCircle2 className="w-5 h-5 text-[#f0b938] shrink-0 mt-0.5" />
              <div>
                <h3 className="text-xs sm:text-sm font-bold text-white">{b.title}</h3>
                <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">{b.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center pt-1">
          <a
            href={membershipUrl}
            target="_blank"
            rel="noopener noreferrer"
            data-cursor="button"
            className="inline-flex items-center gap-2 px-7 py-3.5 bg-gradient-to-r from-[#f0b938] via-amber-300 to-[#f0b938] hover:brightness-105 text-[#09101d] font-black text-xs sm:text-sm uppercase tracking-wider rounded-2xl shadow-[0_0_28px_rgba(240,185,56,0.38)]"
          >
            <span>Apply for IEI Student Membership Card</span>
            <ExternalLink className="w-4 h-4" />
          </a>
          <p className="text-[10px] text-slate-300 mt-2">
            Opens the official institutional Google Form in a new browser tab
          </p>
        </div>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // 6. GOVERNANCE (Institutional Universe — Chapter Charter & Directorate)
  // --------------------------------------------------------------------------
  if (activePage === 'governance') {
    return (
      <div className="space-y-4 iei-hud-text-shadow">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[#f0b938] text-[11px] font-bold uppercase tracking-widest">
              <Award className="w-3.5 h-3.5" />
              <span>Campus Chapter Directorate &amp; Governance</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white font-display tracking-tight mt-0.5">
              {profile?.aboutChapterHeading || 'About MGR IEI Student Chapter'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onNavigateToLogin}
            data-cursor="button"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#09101d] text-white border border-[#f0b938]/50 hover:border-[#f0b938] text-[11px] font-black uppercase tracking-wider"
          >
            <LogIn className="w-3.5 h-3.5 text-[#f0b938]" />
            <span>Committee Portal</span>
          </button>
        </div>

        {/* Exact Three Lines Display Container */}
        <div className="space-y-2.5">
          {displayLines.map((line, index) => (
            <div
              key={index}
              className="flex items-start gap-3 p-3 rounded-2xl bg-[#070d1c]/65 border border-white/10 hover:border-[#f0b938]/40 transition-colors"
            >
              <span className="w-6 h-6 rounded-full bg-[#f0b938] text-[#09101d] text-xs font-black flex items-center justify-center shrink-0 mt-0.5">
                {index + 1}
              </span>
              <p className="text-slate-100 text-xs sm:text-sm leading-relaxed font-medium">
                {line}
              </p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <div className="p-3 rounded-xl bg-[#040812]/65 border border-white/10">
            <span className="text-[10px] font-bold text-[#00d9ff] uppercase tracking-wider">Host Institution</span>
            <p className="font-bold text-white text-xs mt-1">Dr. M.G.R. Educational &amp; Research Institute</p>
            <p className="text-[10px] text-slate-300 mt-0.5">Maduravoyal, Chennai</p>
          </div>
          <div className="p-3 rounded-xl bg-[#040812]/65 border border-white/10">
            <span className="text-[10px] font-bold text-[#f0b938] uppercase tracking-wider">Accreditations</span>
            <p className="font-bold text-white text-xs mt-1">NAAC A+ Accredited</p>
            <p className="text-[10px] text-slate-300 mt-0.5">Graded Autonomy Status</p>
          </div>
          <div className="p-3 rounded-xl bg-[#040812]/65 border border-white/10">
            <span className="text-[10px] font-bold text-[#00d9ff] uppercase tracking-wider">Official IEI Mail</span>
            <a
              href={`mailto:${officialEmail}`}
              className="font-bold text-[#f0b938] hover:underline text-xs mt-1 block truncate"
            >
              {officialEmail}
            </a>
            <p className="text-[10px] text-slate-300 mt-0.5">IEI Student Chapter Division</p>
          </div>
        </div>

        {/* Institutional Patronage Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div className="p-3.5 rounded-2xl bg-[#070d1c]/75 border border-[#f0b938]/30">
            <span className="text-[10px] font-black uppercase tracking-wider text-[#f0b938]">
              {profile?.mentor?.roleLabel || 'Mentor'}
            </span>
            <p className="text-sm font-black text-white mt-0.5">{profile?.mentor?.name || 'Dr. L. Ramesh'}</p>
            <p className="text-[11px] text-slate-300">{profile?.mentor?.designation || 'Past Chairman'}</p>
          </div>
          <div className="p-3.5 rounded-2xl bg-[#070d1c]/75 border border-[#00d9ff]/30">
            <span className="text-[10px] font-black uppercase tracking-wider text-[#00d9ff]">
              {profile?.facultyAdvisor?.roleLabel || 'Faculty Advisor'}
            </span>
            <p className="text-sm font-black text-white mt-0.5">
              {profile?.facultyAdvisor?.name || 'Dr. Antony Xavier Bronson'}
            </p>
            <p className="text-[11px] text-slate-300">
              {profile?.facultyAdvisor?.designation || 'Add. Secretary'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // 7. CONTACT (Communication Universe — Chennai Telemetry)
  // --------------------------------------------------------------------------
  return (
    <div className="space-y-4 iei-hud-text-shadow">
      <div className="text-center space-y-1">
        <div className="inline-flex items-center gap-1.5 text-[#00d9ff] text-[11px] font-bold uppercase tracking-widest">
          <Phone className="w-3.5 h-3.5" />
          <span>Chapter Patronage &amp; Chennai Directorate</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-black text-white font-display tracking-tight">
          Contact Details
        </h2>
        <p className="text-xs text-slate-300 max-w-xl mx-auto">
          Reach out to our institutional patrons, faculty advisor, or student chairpersons for membership and partnerships.
        </p>
      </div>

      {/* Mentor & Faculty Advisor */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="p-4 rounded-2xl bg-[#070d1c]/75 border border-[#f0b938]/30 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] font-black text-[#09101d] uppercase tracking-wider bg-[#f0b938] px-2.5 py-0.5 rounded-md">
                {profile?.mentor?.roleLabel || 'Mentor'}
              </span>
              <Award className="w-4 h-4 text-[#f0b938]" />
            </div>
            <h3 className="text-sm font-black text-white">{profile?.mentor?.name || 'Dr. L. Ramesh'}</h3>
            <p className="text-[11px] text-amber-300 font-semibold">
              {profile?.mentor?.designation || 'Past Chairman'} • MGR IEI Chapter
            </p>
          </div>
          <a
            href={`mailto:${profile?.mentor?.email || officialEmail}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-200 hover:text-[#f0b938] truncate"
          >
            <Mail className="w-3.5 h-3.5 text-[#f0b938] shrink-0" />
            <span className="truncate">{profile?.mentor?.email || officialEmail}</span>
          </a>
        </div>

        <div className="p-4 rounded-2xl bg-[#070d1c]/75 border border-[#00d9ff]/30 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[10px] font-black text-[#09101d] uppercase tracking-wider bg-[#00d9ff] px-2.5 py-0.5 rounded-md">
                {profile?.facultyAdvisor?.roleLabel || 'Faculty Advisor'}
              </span>
              <ShieldCheck className="w-4 h-4 text-[#00d9ff]" />
            </div>
            <h3 className="text-sm font-black text-white">
              {profile?.facultyAdvisor?.name || 'Dr. Antony Xavier Bronson'}
            </h3>
            <p className="text-[11px] text-cyan-300 font-semibold">
              {profile?.facultyAdvisor?.designation || 'Add. Secretary'} • MGR IEI Chapter
            </p>
          </div>
          <a
            href={`mailto:${profile?.facultyAdvisor?.email || officialEmail}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-200 hover:text-[#00d9ff] truncate"
          >
            <Mail className="w-3.5 h-3.5 text-[#00d9ff] shrink-0" />
            <span className="truncate">{profile?.facultyAdvisor?.email || officialEmail}</span>
          </a>
        </div>
      </div>

      {/* Student Chairpersons */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {(profile?.contacts || []).map((c) => (
          <div
            key={c.id || c.name}
            className="p-4 rounded-2xl bg-[#040812]/70 border border-white/15 flex flex-col justify-between gap-2.5"
          >
            <div>
              <span className="text-[10px] font-bold text-[#f0b938] uppercase tracking-wider bg-[#f0b938]/15 border border-[#f0b938]/30 px-2 py-0.5 rounded">
                {c.role || 'Student Chairman Elect'}
              </span>
              <h3 className="text-sm font-black text-white mt-1.5">{c.name}</h3>
              <p className="text-[11px] text-slate-300">{c.department || 'Engineering'} • MGR IEI Chapter</p>
            </div>
            <div className="space-y-1.5 pt-1 border-t border-white/10">
              <a
                href={`tel:${c.phone}`}
                className="flex items-center gap-1.5 text-xs font-bold text-[#00d9ff] hover:text-white"
              >
                <Phone className="w-3.5 h-3.5 shrink-0" />
                <span>{c.displayPhone || c.phone}</span>
              </a>
              {c.email && (
                <a
                  href={`mailto:${c.email}`}
                  className="flex items-center gap-1.5 text-[11px] text-slate-300 hover:text-white truncate"
                >
                  <Mail className="w-3.5 h-3.5 shrink-0 text-[#f0b938]" />
                  <span className="truncate">{c.email}</span>
                </a>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Institutional Campus Address Banner */}
      <div className="p-4 rounded-2xl bg-[#070d1c]/75 border border-white/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div className="p-2 rounded-xl bg-[#f0b938]/15 border border-[#f0b938]/40 text-[#f0b938] shrink-0">
            <MapPin className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-black text-white">IEI Student Chapter Directorate</h4>
            <p className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">
              Dr. M.G.R. Educational and Research Institute (Deemed to be University), Periyar E.V.R. High Road, Maduravoyal, Chennai - 600095, Tamil Nadu.
            </p>
          </div>
        </div>
        <a
          href={`mailto:${officialEmail}`}
          data-cursor="button"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#f0b938] text-[#09101d] text-[11px] font-black shrink-0 self-start sm:self-center"
        >
          <Mail className="w-3.5 h-3.5" />
          <span>{officialEmail}</span>
        </a>
      </div>
    </div>
  );
}
