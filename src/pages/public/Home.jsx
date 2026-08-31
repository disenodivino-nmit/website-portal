import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { getPublicEventsAll } from '../../services/eventService';
import { submitJoinRequest } from '../../services/requestService';
import { JOIN_CLUB_FORM_URL, CORE_TEAM, DOMAINS } from '../../config/constants';

// ---- Decorative 3D Sphere ----
function Sphere({ color, size, className, style }) {
  return (
    <div
      className={`absolute rounded-full pointer-events-none ${className}`}
      style={{
        width: size,
        height: size,
        background: `radial-gradient(circle at 35% 35%, rgba(255,255,255,0.4), ${color} 50%, rgba(0,0,0,0.6))`,
        boxShadow: `0 0 80px ${color}60`,
        filter: 'blur(0px)',
        ...style,
      }}
      aria-hidden="true"
    />
  );
}

// ---- Navigation ----
function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = ['About', 'Domains', 'Events', 'Team', 'Join'];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled ? 'py-3' : 'py-5'
      }`}
      style={{
        background: scrolled ? 'rgba(9,15,15,0.95)' : 'transparent',
        backdropFilter: scrolled ? 'blur(20px)' : 'none',
        borderBottom: scrolled ? '1px solid rgba(255,255,255,0.08)' : 'none',
      }}
    >
      <div className="max-w-7xl mx-auto px-6 lg:px-16 flex items-center justify-between">
        {/* Logo */}
        <Link to="/" className="logo-pill" aria-label="Diseño Divino">
          <span
            className="font-extrabold text-sm tracking-tight text-on-surface"
            style={{ fontFamily: 'Bricolage Grotesque' }}
          >
            Diseño <span className="text-primary">Divino</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
          {navLinks.map((link) => (
            <a
              key={link}
              href={`#${link.toLowerCase()}`}
              className="px-4 py-2 text-sm text-on-surface-variant hover:text-on-surface transition-colors rounded-xl hover:bg-surface-container"
            >
              {link}
            </a>
          ))}
          <Link
            to="/login"
            className="ml-4 btn-secondary !py-2 !px-5 !text-xs"
          >
            Sign In
          </Link>
        </nav>

        {/* Mobile Menu Button */}
        <button
          className="md:hidden w-10 h-10 rounded-xl flex items-center justify-center text-on-surface-variant hover:bg-surface-container transition-colors"
          onClick={() => setMenuOpen(v => !v)}
          aria-label="Toggle menu"
          aria-expanded={menuOpen}
        >
          <span className="material-symbols-outlined">{menuOpen ? 'close' : 'menu'}</span>
        </button>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div
          className="md:hidden mt-2 mx-4 glass-card-featured p-4"
          style={{ animation: 'slideUp 0.2s ease-out' }}
        >
          <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
            {navLinks.map((link) => (
              <a
                key={link}
                href={`#${link.toLowerCase()}`}
                onClick={() => setMenuOpen(false)}
                className="px-4 py-3 text-sm text-on-surface-variant hover:text-on-surface transition-colors rounded-xl hover:bg-surface-container"
              >
                {link}
              </a>
            ))}
            <Link
              to="/login"
              onClick={() => setMenuOpen(false)}
              className="mt-2 btn-primary !py-2 !px-5 !text-xs text-center"
            >
              Sign In
            </Link>
          </nav>
        </div>
      )}
    </header>
  );
}

// ---- Hero Section ----
function HeroSection() {
  return (
    <section
      id="hero"
      className="relative min-h-screen flex items-center justify-center overflow-hidden pt-20"
      aria-labelledby="hero-title"
    >
      {/* Background mesh */}
      <div className="absolute inset-0 z-0">
        <div
          style={{
            position: 'absolute',
            top: '10%',
            left: '5%',
            width: '500px',
            height: '500px',
            background: 'radial-gradient(ellipse, rgba(95,243,232,0.08) 0%, transparent 70%)',
            borderRadius: '50%',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: '10%',
            right: '5%',
            width: '400px',
            height: '400px',
            background: 'radial-gradient(ellipse, rgba(124,58,237,0.10) 0%, transparent 70%)',
            borderRadius: '50%',
          }}
        />
      </div>

      {/* Floating spheres */}
      <Sphere
        color="#5ff3e8"
        size="120px"
        className="top-24 right-[15%] opacity-70"
        style={{ animation: 'float 7s ease-in-out infinite' }}
      />
      <Sphere
        color="#7c3aed"
        size="80px"
        className="bottom-40 left-[10%] opacity-60"
        style={{ animation: 'float 9s ease-in-out infinite reverse' }}
      />
      <Sphere
        color="#ffffff"
        size="50px"
        className="top-1/3 right-[8%] opacity-40"
        style={{ animation: 'float 6s ease-in-out infinite 2s' }}
      />

      <div className="relative z-10 text-center px-6 max-w-5xl mx-auto">
        {/* Label */}
        <div className="flex justify-center mb-6">
          <span
            className="badge badge-primary text-xs"
            style={{ letterSpacing: '0.15em' }}
          >
            NMIT College Club
          </span>
        </div>

        {/* Headline */}
        <h1
          id="hero-title"
          className="font-extrabold leading-none mb-6"
          style={{
            fontFamily: 'Bricolage Grotesque',
            fontSize: 'clamp(48px, 9vw, 100px)',
            letterSpacing: '-0.03em',
            lineHeight: '90%',
          }}
        >
          <span className="text-gradient-hero">Diseño</span>
          <br />
          <span className="text-gradient-hero">Divino</span>
        </h1>

        <p className="text-on-surface-variant text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed">
          Where design meets technology. We are NMIT's premier creative club —
          a collective of <span className="text-primary">UI/UX designers</span>,{' '}
          <span className="text-secondary">developers</span>,{' '}
          graphic artists, storytellers, and strategists.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <a
            href="#join"
            className="btn-primary !px-8 !py-4 !text-sm"
            id="hero-join-btn"
          >
            <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            Join the Club
          </a>
          <a
            href="#about"
            className="btn-secondary !px-8 !py-4 !text-sm"
          >
            Discover More
          </a>
        </div>

        {/* Scroll indicator */}
        <div className="mt-20 flex justify-center opacity-40" aria-hidden="true">
          <div
            className="w-6 h-10 rounded-full flex items-start justify-center pt-2"
            style={{ border: '1px solid rgba(255,255,255,0.3)' }}
          >
            <div
              className="w-1 h-2 bg-on-surface-variant rounded-full"
              style={{ animation: 'float 1.5s ease-in-out infinite' }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

// ---- About Section ----
function AboutSection() {
  return (
    <section
      id="about"
      className="py-24 px-6 lg:px-16 max-w-7xl mx-auto"
      aria-labelledby="about-title"
    >
      <div className="grid lg:grid-cols-2 gap-16 items-center">
        <div>
          <span className="badge badge-primary mb-4">About Us</span>
          <h2
            id="about-title"
            className="font-extrabold text-4xl lg:text-5xl text-on-surface mb-6"
            style={{ fontFamily: 'Bricolage Grotesque', letterSpacing: '-0.02em' }}
          >
            Where creativity{' '}
            <span className="text-gradient-primary">becomes reality</span>
          </h2>
          <p className="text-on-surface-variant text-lg leading-relaxed mb-6">
            Diseño Divino is NMIT's multidisciplinary creative technology club. We bring together
            students passionate about design, technology, communication, and strategy to build
            real-world skills and create meaningful impact.
          </p>
          <p className="text-on-surface-variant leading-relaxed">
            From crafting stunning user interfaces to building cutting-edge applications,
            organizing events, managing social media, and coordinating press relations —
            our six domains cover the full spectrum of modern creative work.
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4">
          {[
            { value: '6', label: 'Creative Domains', icon: 'category' },
            { value: '16+', label: 'Core Team Members', icon: 'group' },
            { value: '∞', label: 'Creative Projects', icon: 'auto_awesome' },
            { value: 'NMIT', label: 'Home Campus', icon: 'school' },
          ].map((stat, i) => (
            <div
              key={i}
              className="glass-card p-6 flex flex-col items-center text-center"
            >
              <span className="material-symbols-outlined text-primary text-[28px] mb-3">{stat.icon}</span>
              <span
                className="font-extrabold text-3xl text-on-surface mb-1"
                style={{ fontFamily: 'Bricolage Grotesque' }}
              >
                {stat.value}
              </span>
              <span className="text-on-surface-variant text-xs uppercase tracking-widest">
                {stat.label}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---- Domains Section ----
function DomainsSection() {
  const domainDetails = [
    {
      id: 'uiux',
      label: 'UI/UX',
      icon: 'design_services',
      color: '#5ff3e8',
      description: 'Craft beautiful, intuitive user experiences. Research, wireframe, prototype, and design digital products that people love.',
    },
    {
      id: 'tech',
      label: 'Tech',
      icon: 'code',
      color: '#d2bbff',
      description: 'Build the future. Develop websites, apps, and digital tools that power the club and its initiatives.',
    },
    {
      id: 'graphics',
      label: 'Graphics',
      icon: 'brush',
      color: '#ffb156',
      description: 'Visual storytelling at its finest. Create stunning illustrations, posters, motion graphics, and brand identities.',
    },
    {
      id: 'social_media',
      label: 'Social Media',
      icon: 'share',
      color: '#5ff3e8',
      description: 'Amplify the club\'s voice. Manage content calendars, engage communities, and build the Diseño Divino online presence.',
    },
    {
      id: 'pr_marketing',
      label: 'PR & Marketing',
      icon: 'campaign',
      color: '#d2bbff',
      description: 'Tell our story to the world. Handle press relations, sponsorships, partnerships, and strategic marketing campaigns.',
    },
    {
      id: 'operations',
      label: 'Operations',
      icon: 'settings',
      color: '#ffb156',
      description: 'Keep the machine running. Coordinate logistics, manage resources, and ensure smooth execution of every club activity.',
    },
  ];

  return (
    <section
      id="domains"
      className="py-24 px-6 lg:px-16 relative overflow-hidden"
      aria-labelledby="domains-title"
    >
      {/* Background glow */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full max-w-2xl"
        style={{
          background: 'radial-gradient(ellipse, rgba(95,243,232,0.04) 0%, transparent 70%)',
          pointerEvents: 'none',
        }}
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="text-center mb-16">
          <span className="badge badge-primary mb-4">Our Domains</span>
          <h2
            id="domains-title"
            className="font-extrabold text-4xl lg:text-5xl text-on-surface"
            style={{ fontFamily: 'Bricolage Grotesque', letterSpacing: '-0.02em' }}
          >
            Six pillars of{' '}
            <span className="text-gradient-primary">creativity</span>
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {domainDetails.map((domain, i) => (
            <div
              key={domain.id}
              className="glass-card p-6 group hover:border-opacity-40 transition-all duration-300"
              style={{ animationDelay: `${i * 0.1}s` }}
            >
              <div
                className="w-12 h-12 rounded-2xl flex items-center justify-center mb-4 transition-all duration-300 group-hover:scale-110"
                style={{
                  background: `rgba(${domain.color === '#5ff3e8' ? '95,243,232' : domain.color === '#d2bbff' ? '210,187,255' : '255,177,86'}, 0.12)`,
                  border: `1px solid ${domain.color}30`,
                }}
              >
                <span
                  className="material-symbols-outlined text-[24px]"
                  style={{ color: domain.color }}
                >
                  {domain.icon}
                </span>
              </div>
              <h3
                className="font-bold text-xl text-on-surface mb-2"
                style={{ fontFamily: 'Bricolage Grotesque' }}
              >
                {domain.label}
              </h3>
              <p className="text-on-surface-variant text-sm leading-relaxed">
                {domain.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ---- Event countdown badge ----
function getDaysLabel(event) {
  if (event.duration) return event.duration;
  
  const status = event.status;
  const eventDateStr = event.eventDate || event.startAt;

  if (status === 'concluded') return 'Past';
  if (!eventDateStr) return null;
  // eventDateStr may be YYYY-MM-DD
  const parts = eventDateStr.split('-');
  if (parts.length !== 3) return null;
  const eventDate = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  const now = new Date();
  const diffMs = eventDate - now;
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return 'Past';
  if (diffDays === 0) return 'Today!';
  if (diffDays === 1) return '1 day';
  return `${diffDays} days`;
}

const EVENT_GRADIENTS = [
  'linear-gradient(135deg, #00c6a7 0%, #5ff3e8 50%, #7c3aed 100%)',
  'linear-gradient(135deg, #7c3aed 0%, #d2bbff 50%, #5ff3e8 100%)',
  'linear-gradient(135deg, #ff8c42 0%, #ffb156 60%, #d2bbff 100%)',
  'linear-gradient(135deg, #5ff3e8 0%, #00c6a7 50%, #0e8c80 100%)',
  'linear-gradient(135deg, #d2bbff 0%, #7c3aed 60%, #5ff3e8 100%)',
  'linear-gradient(135deg, #ffb156 0%, #ff8c42 60%, #7c3aed 100%)',
];

function EventCard({ event, index, showRegister, onClick }) {
  const daysLabel = getDaysLabel(event);
  const gradient = EVENT_GRADIENTS[index % EVENT_GRADIENTS.length];
  const isUpcoming = event.status !== 'concluded';

  // Format date nicely
  const formatDate = (dateStr) => {
    if (!dateStr) return null;
    const parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  return (
    <article
      className="rounded-2xl overflow-hidden flex flex-col cursor-pointer"
      onClick={onClick}
      style={{
        background: 'rgba(14,21,20,0.95)',
        border: '1px solid rgba(255,255,255,0.08)',
        transition: 'transform 0.25s, border-color 0.25s',
      }}
      onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.borderColor = 'rgba(95,243,232,0.2)'; }}
      onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; }}
    >
      {/* Gradient thumbnail */}
      <div className="relative w-full h-44" style={{ background: gradient }}>
        {/* Overlay pattern */}
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage: 'radial-gradient(circle at 20% 80%, rgba(255,255,255,0.3) 0%, transparent 50%), radial-gradient(circle at 80% 20%, rgba(0,0,0,0.4) 0%, transparent 50%)',
          }}
          aria-hidden="true"
        />
        {/* Countdown badge */}
        {daysLabel && (
          <div
            className="absolute bottom-3 left-3 px-3 py-1 rounded-full text-xs font-bold"
            style={{
              background: 'rgba(0,0,0,0.55)',
              backdropFilter: 'blur(10px)',
              color: '#fff',
              border: '1px solid rgba(255,255,255,0.15)',
            }}
          >
            {daysLabel}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-5 flex flex-col gap-3 flex-1">
        <div>
          <h3
            className="font-bold text-base text-on-surface leading-snug mb-1"
            style={{ fontFamily: 'Bricolage Grotesque' }}
          >
            {event.title}
          </h3>
          {event.description && (
            <p className="text-on-surface-variant text-xs leading-relaxed line-clamp-2">
              {event.description}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 text-xs text-on-surface-variant mt-auto">
          <span className="material-symbols-outlined text-[14px] text-primary">calendar_month</span>
          <span>{formatDate(event.eventDate || event.startAt) || 'Date TBA'}</span>
          {event.location && (
            <>
              <span className="opacity-40">·</span>
              <span className="truncate">{event.location}</span>
            </>
          )}
        </div>

        {showRegister && isUpcoming && event.registrationLink && (
          <a
            href={event.registrationLink}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary !py-2 !text-xs !px-4 self-start mt-1"
            onClick={(e) => e.stopPropagation()}
          >
            Register Now
          </a>
        )}
      </div>
    </article>
  );
}

// ---- Event Modal ----
function EventModal({ event, index, onClose }) {
  if (!event) return null;

  const daysLabel = getDaysLabel(event);
  const gradient = EVENT_GRADIENTS[index % EVENT_GRADIENTS.length];
  
  const formatDate = (dateStr) => {
    if (!dateStr) return null;
    const parts = dateStr.split('-');
    if (parts.length !== 3) return dateStr;
    const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    return d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />
      
      <div 
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl flex flex-col"
        style={{
          background: 'rgba(14,21,20,1)',
          border: '1px solid rgba(255,255,255,0.08)',
          animation: 'slideUp 0.3s ease-out'
        }}
      >
        {/* Gradient Header */}
        <div className="relative w-full h-48 sm:h-56 p-6 flex flex-col justify-end" style={{ background: gradient }}>
          {/* Close button */}
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 w-10 h-10 rounded-full flex items-center justify-center bg-black/20 hover:bg-black/40 text-white transition-colors"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
          
          <div className="flex items-center gap-3 mt-auto relative z-10">
            {daysLabel && (
              <span className="px-4 py-1.5 rounded-full text-sm font-bold bg-black/40 text-white backdrop-blur-md border border-white/20">
                {daysLabel}
              </span>
            )}
            <span className="px-4 py-1.5 rounded-full text-sm font-bold bg-black/40 text-white backdrop-blur-md border border-white/20">
              {formatDate(event.eventDate || event.startAt) || 'Date TBA'}
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="p-8">
          <h2 className="text-4xl sm:text-5xl font-extrabold text-white mb-2" style={{ fontFamily: 'Bricolage Grotesque', letterSpacing: '-0.02em' }}>
            {event.title}
          </h2>
          
          {event.location && (
            <p className="text-[#5ff3e8] font-semibold mb-6">
              {event.location}
            </p>
          )}

          {event.description && (
            <div className="text-on-surface-variant text-base leading-relaxed mb-8 space-y-4">
              {event.description.split('\n').map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          )}

          {/* Highlights placeholder based on image */}
          <div className="mt-6">
            <h3 className="text-xl font-bold text-white mb-4">Highlights</h3>
            <div className="grid sm:grid-cols-2 gap-3 text-on-surface-variant text-sm">
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-[#5ff3e8]"></div>
                <span>Multi-round competition format</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-[#5ff3e8]"></div>
                <span>Industry partner challenge statements</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-[#5ff3e8]"></div>
                <span>Workshops & networking sessions</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-[#5ff3e8]"></div>
                <span>Grand prizes + internship opportunities</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---- Events Section ----
function EventsSection() {
  const [allEvents, setAllEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('upcoming');
  const [selectedEvent, setSelectedEvent] = useState(null);

  useEffect(() => {
    getPublicEventsAll()
      .then(setAllEvents)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const upcomingEvents = allEvents.filter(e => e.status !== 'concluded');
  const pastEvents = allEvents.filter(e => e.status === 'concluded');
  const displayed = activeTab === 'upcoming' ? upcomingEvents : pastEvents;

  return (
    <section
      id="events"
      className="py-24 px-6 lg:px-16 relative overflow-hidden"
      aria-labelledby="events-title"
    >
      {/* Dark atmospheric background */}
      <div
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(ellipse at 30% 50%, rgba(95,243,232,0.04) 0%, transparent 60%), radial-gradient(ellipse at 70% 30%, rgba(124,58,237,0.05) 0%, transparent 60%)',
          pointerEvents: 'none',
        }}
        aria-hidden="true"
      />

      <div className="max-w-7xl mx-auto relative z-10">
        {/* Header */}
        <div className="mb-12">
          <p
            className="text-xs font-bold tracking-[0.25em] uppercase mb-3"
            style={{ color: '#5ff3e8' }}
          >
            WHAT'S HAPPENING
          </p>
          <h2
            id="events-title"
            className="font-extrabold text-on-surface"
            style={{
              fontFamily: 'Bricolage Grotesque',
              fontSize: 'clamp(48px, 7vw, 80px)',
              letterSpacing: '-0.03em',
              lineHeight: '90%',
            }}
          >
            Events
          </h2>
        </div>

        {/* Tab Toggle */}
        <div
          className="inline-flex p-1 rounded-full mb-10"
          style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}
          role="tablist"
          aria-label="Event filter"
        >
          {['upcoming', 'past'].map(tab => (
            <button
              key={tab}
              role="tab"
              aria-selected={activeTab === tab}
              onClick={() => setActiveTab(tab)}
              className="px-6 py-2.5 rounded-full text-sm font-medium transition-all duration-200"
              style={{
                background: activeTab === tab ? '#fff' : 'transparent',
                color: activeTab === tab ? '#0e1514' : 'rgba(255,255,255,0.6)',
                fontWeight: activeTab === tab ? '700' : '400',
              }}
            >
              {tab === 'upcoming' ? 'Upcoming Events' : 'Past Events'}
            </button>
          ))}
        </div>

        {/* Event Cards */}
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 rounded-full border-2 border-primary border-t-transparent animate-spin" aria-label="Loading" />
          </div>
        ) : displayed.length === 0 ? (
          <div className="text-center py-20">
            <span className="material-symbols-outlined text-[48px] text-outline mb-4 block">event_busy</span>
            <p className="text-on-surface-variant">
              {activeTab === 'upcoming' ? 'No upcoming events right now.' : 'No past events yet.'}
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayed.map((event, idx) => (
              <EventCard
                key={event.id}
                event={event}
                index={idx}
                showRegister
                onClick={() => setSelectedEvent({ event, index: idx })}
              />
            ))}
          </div>
        )}
      </div>

      {selectedEvent && (
        <EventModal
          event={selectedEvent.event}
          index={selectedEvent.index}
          onClose={() => setSelectedEvent(null)}
        />
      )}
    </section>
  );
}

// ---- Team Section ----
function TeamSection() {
  const domainColor = {
    uiux: '#5ff3e8',
    tech: '#d2bbff',
    graphics: '#ffb156',
    social_media: '#5ff3e8',
    pr_marketing: '#d2bbff',
    operations: '#ffb156',
  };

  return (
    <section
      id="team"
      className="py-24 px-6 lg:px-16"
      aria-labelledby="team-title"
    >
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <span className="badge badge-primary mb-4">Core Team</span>
          <h2
            id="team-title"
            className="font-extrabold text-4xl lg:text-5xl text-on-surface"
            style={{ fontFamily: 'Bricolage Grotesque', letterSpacing: '-0.02em' }}
          >
            The people behind{' '}
            <span className="text-gradient-primary">Diseño Divino</span>
          </h2>
          <p className="text-on-surface-variant mt-4 max-w-xl mx-auto">
            Our core team leads each domain with passion and expertise.
          </p>
        </div>

        {/* Advisors */}
        <div className="flex justify-center mb-10">
          {CORE_TEAM.filter(m => m.isAdvisor).map((member, i) => {
            const initials = member.name
              .split(' ')
              .map(w => w[0])
              .join('')
              .substring(0, 2)
              .toUpperCase();
            const color = member.domain ? domainColor[member.domain] : '#ffb156';

            return (
              <div
                key={`advisor-${i}`}
                className="glass-card p-8 flex flex-col items-center text-center group transition-all duration-300 hover:border-primary/30 w-full max-w-sm"
                style={{ minHeight: '360px' }}
              >
                <div className="relative mb-6">
                  <div
                    className="w-24 h-24 rounded-full flex items-center justify-center font-bold text-3xl transition-transform duration-300 group-hover:scale-105"
                    style={{
                      background: 'rgba(14,21,20,0.8)',
                      border: `2px solid ${color}`,
                      boxShadow: `0 0 20px ${color}40, inset 0 0 10px ${color}20`,
                      color: '#fff',
                      fontFamily: 'Bricolage Grotesque',
                    }}
                  >
                    {initials}
                  </div>
                </div>
                <h3
                  className="font-extrabold text-on-surface text-xl mb-3"
                  style={{ fontFamily: 'Bricolage Grotesque' }}
                >
                  {member.name}
                </h3>
                <div
                  className="inline-block mb-4 text-xs px-4 py-1.5 rounded-full font-bold uppercase tracking-widest"
                  style={{
                    background: `rgba(255,177,86, 0.15)`,
                    color: color,
                    border: `1px solid ${color}40`,
                  }}
                >
                  Faculty Advisor
                </div>
                <p className="text-on-surface-variant text-xs font-bold uppercase tracking-wide leading-relaxed">
                  {member.position}
                </p>
                <div className="w-full h-px bg-white/10 my-6" />
                <div className="mt-auto">
                  <span className="material-symbols-outlined text-on-surface-variant opacity-50 text-[20px]">
                    language
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Core Members */}
        <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {CORE_TEAM.filter(m => !m.isAdvisor).map((member, i) => {
            const initials = member.name
              .split(' ')
              .map(w => w[0])
              .join('')
              .substring(0, 2)
              .toUpperCase();
            const color = member.domain ? domainColor[member.domain] : '#5ff3e8';

            return (
              <div
                key={`member-${i}`}
                className="glass-card p-6 flex flex-col items-center text-center group transition-all duration-300 hover:border-primary/30"
                style={{ minHeight: '340px' }}
              >
                {/* Avatar */}
                <div className="relative mb-5">
                  <div
                    className="w-20 h-20 rounded-full flex items-center justify-center font-bold text-2xl transition-transform duration-300 group-hover:scale-105"
                    style={{
                      background: 'rgba(14,21,20,0.8)',
                      border: `2px solid ${color}`,
                      boxShadow: `0 0 20px ${color}40, inset 0 0 10px ${color}20`,
                      color: '#fff',
                      fontFamily: 'Bricolage Grotesque',
                    }}
                  >
                    {initials}
                  </div>
                </div>

                <h3
                  className="font-extrabold text-on-surface text-lg mb-2"
                  style={{ fontFamily: 'Bricolage Grotesque' }}
                >
                  {member.name}
                </h3>
                
                <div
                  className="inline-block mb-3 text-[11px] px-3 py-1 rounded-full font-bold uppercase tracking-widest"
                  style={{
                    background: `rgba(${color === '#5ff3e8' ? '95,243,232' : color === '#d2bbff' ? '210,187,255' : '255,177,86'}, 0.1)`,
                    color: color,
                    border: `1px solid ${color}40`,
                  }}
                >
                  {member.position.toLowerCase().includes('president') ? 'President' : 'Core Member'}
                </div>

                <p className="text-on-surface-variant text-[12px] font-bold uppercase tracking-wide leading-relaxed">
                  {member.position}
                </p>

                <div className="w-full h-px bg-white/10 my-6" />

                {/* Icon at bottom */}
                <div className="mt-auto">
                  <span className="material-symbols-outlined text-on-surface-variant opacity-50 text-[18px]">
                    language
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ---- Join Section (Inline Application Form) ----
const SEMESTERS = ['1st Semester','2nd Semester','3rd Semester','4th Semester','5th Semester','6th Semester','7th Semester','8th Semester'];
const DOMAIN_OPTIONS = [
  { value: 'uiux', label: 'UI/UX' },
  { value: 'tech', label: 'Tech' },
  { value: 'graphics', label: 'Graphics' },
  { value: 'social_media', label: 'Social Media' },
  { value: 'pr_marketing', label: 'PR / Marketing & Sponsorship' },
  { value: 'operations', label: 'Operations' },
];

function JoinSection() {
  const [form, setForm] = useState({
    name: '', email: '', gmail: '', usn: '', branch: '',
    semester: '', domain: '', portfolioLink: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(f => ({ ...f, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await submitJoinRequest(form);
      setSuccess(true);
      setForm({ name: '', email: '', gmail: '', usn: '', branch: '', semester: '', domain: '', portfolioLink: '' });
    } catch (err) {
      setError(err.message || 'Submission failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="join"
      className="py-24 px-6 lg:px-16 relative"
      aria-labelledby="join-title"
    >
      {/* Atmospheric background */}
      <div
        className="absolute inset-0"
        style={{
          background: 'radial-gradient(ellipse at 50% 0%, rgba(95,243,232,0.05) 0%, transparent 60%)',
          pointerEvents: 'none',
        }}
        aria-hidden="true"
      />

      <div className="max-w-3xl mx-auto relative z-10">
        {/* Header */}
        <div className="text-center mb-12">
          <span
            className="text-xs font-bold tracking-[0.25em] uppercase mb-4 block"
            style={{ color: '#5ff3e8' }}
          >
            MEMBERSHIP APPLICATION
          </span>
          <h2
            id="join-title"
            className="font-extrabold text-on-surface mb-4"
            style={{
              fontFamily: 'Bricolage Grotesque',
              fontSize: 'clamp(32px, 5vw, 56px)',
              letterSpacing: '-0.02em',
              lineHeight: '105%',
            }}
          >
            Join the Diseño Divino Collective
          </h2>
          <p className="text-on-surface-variant leading-relaxed max-w-xl mx-auto">
            Submit your application to become part of our core team.
            Requests are evaluated by domain leads.
          </p>
        </div>

        {/* Success State */}
        {success ? (
          <div
            className="text-center py-16 px-8 rounded-3xl"
            style={{
              background: 'rgba(95,243,232,0.06)',
              border: '1px solid rgba(95,243,232,0.25)',
            }}
            role="status"
            aria-live="polite"
          >
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6"
              style={{ background: 'rgba(95,243,232,0.15)', border: '2px solid rgba(95,243,232,0.4)' }}
            >
              <span className="material-symbols-outlined text-primary text-[32px]">check_circle</span>
            </div>
            <h3
              className="font-extrabold text-2xl text-on-surface mb-3"
              style={{ fontFamily: 'Bricolage Grotesque' }}
            >
              Application Submitted!
            </h3>
            <p className="text-on-surface-variant mb-6">
              Your application has been received and the domain head has been notified.
              We'll be in touch soon.
            </p>
            <button
              onClick={() => setSuccess(false)}
              className="btn-secondary !text-sm"
            >
              Submit Another Application
            </button>
          </div>
        ) : (
          /* Application Form */
          <form
            onSubmit={handleSubmit}
            className="rounded-3xl p-8 md:p-10"
            style={{
              background: 'rgba(14,21,20,0.8)',
              border: '1px solid rgba(255,255,255,0.08)',
              backdropFilter: 'blur(20px)',
            }}
            noValidate
          >
            {/* Error */}
            {error && (
              <div
                className="flex items-center gap-3 p-4 rounded-xl mb-6"
                style={{ background: 'rgba(147,0,10,0.2)', border: '1px solid rgba(255,180,171,0.3)' }}
                role="alert"
              >
                <span className="material-symbols-outlined text-error text-[18px] flex-shrink-0">error</span>
                <p className="text-error text-sm">{error}</p>
              </div>
            )}

            {/* Row 1: Name + Email */}
            <div className="grid sm:grid-cols-2 gap-5 mb-5">
              <div>
                <label htmlFor="join-name" className="field-label">
                  FULL NAME <span className="text-error">*</span>
                </label>
                <input
                  id="join-name"
                  name="name"
                  type="text"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="e.g. Alex Rivera"
                  className="input-field"
                  required
                  autoComplete="name"
                />
              </div>
              <div>
                <label htmlFor="join-email" className="field-label">
                  COLLEGE EMAIL <span className="text-error">*</span>
                </label>
                <input
                  id="join-email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="e.g. alex@college.edu"
                  className="input-field"
                  required
                  autoComplete="email"
                />
              </div>
            </div>

            {/* Row 1.5: Gmail (for login) */}
            <div className="mb-5">
              <label htmlFor="join-gmail" className="field-label">
                PERSONAL GMAIL (For Google Sign-in) <span className="text-error">*</span>
              </label>
              <input
                id="join-gmail"
                name="gmail"
                type="email"
                value={form.gmail}
                onChange={handleChange}
                placeholder="e.g. yourname@gmail.com"
                className="input-field"
                required
              />
              <p className="text-on-surface-variant text-xs mt-1.5">
                We will use this email strictly for matching your account when you click "Sign in with Google".
              </p>
            </div>

            {/* Row 2: USN + Branch */}
            <div className="grid sm:grid-cols-2 gap-5 mb-5">
              <div>
                <label htmlFor="join-usn" className="field-label">
                  USN / STUDENT ID <span className="text-error">*</span>
                </label>
                <input
                  id="join-usn"
                  name="usn"
                  type="text"
                  value={form.usn}
                  onChange={handleChange}
                  placeholder="E.G. 1DD24CS012"
                  className="input-field"
                  required
                />
              </div>
              <div>
                <label htmlFor="join-branch" className="field-label">
                  BRANCH / MAJOR <span className="text-error">*</span>
                </label>
                <input
                  id="join-branch"
                  name="branch"
                  type="text"
                  value={form.branch}
                  onChange={handleChange}
                  placeholder="e.g. Computer Science & Engineering"
                  className="input-field"
                  required
                />
              </div>
            </div>

            {/* Row 3: Semester + Domain */}
            <div className="grid sm:grid-cols-2 gap-5 mb-5">
              <div>
                <label htmlFor="join-semester" className="field-label">CURRENT SEMESTER</label>
                <select
                  id="join-semester"
                  name="semester"
                  value={form.semester}
                  onChange={handleChange}
                  className="input-field"
                  required
                >
                  <option value="">Select semester...</option>
                  {SEMESTERS.map((s, i) => (
                    <option key={i} value={String(i + 1)}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="join-domain" className="field-label">
                  DESIRED DOMAIN <span className="text-error">*</span>
                </label>
                <select
                  id="join-domain"
                  name="domain"
                  value={form.domain}
                  onChange={handleChange}
                  className="input-field"
                  required
                >
                  <option value="">Select domain...</option>
                  {DOMAIN_OPTIONS.map(d => (
                    <option key={d.value} value={d.value}>{d.label}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Portfolio Link */}
            <div className="mb-8">
              <label htmlFor="join-portfolio" className="field-label">
                PORTFOLIO / GITHUB / WORK LINK <span className="text-error">*</span>
              </label>
              <input
                id="join-portfolio"
                name="portfolioLink"
                type="url"
                value={form.portfolioLink}
                onChange={handleChange}
                placeholder="e.g. https://behance.net/yourprofile or https://github.com/yourhandle"
                className="input-field"
                required
              />
              <p className="text-on-surface-variant text-xs mt-1.5">
                Share a Figma file, Behance/Dribbble link, GitHub profile, or Google Drive folder with your recent work.
              </p>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full !py-4 !text-sm flex items-center justify-center gap-3"
              id="join-submit-btn"
            >
              {submitting ? (
                <>
                  <span className="w-4 h-4 rounded-full border-2 border-current border-t-transparent animate-spin" aria-hidden="true" />
                  Submitting...
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-[18px]">send</span>
                  Submit Application
                </>
              )}
            </button>
          </form>
        )}

        {/* Already a member? */}
        <p className="text-center text-on-surface-variant text-sm mt-6">
          Already a member?{' '}
          <Link to="/login" className="text-primary hover:underline font-medium">
            Sign in to your portal
          </Link>
        </p>
      </div>
    </section>
  );
}

// ---- Footer ----
function Footer() {
  return (
    <footer
      className="py-12 px-6 lg:px-16 border-t"
      style={{ borderColor: 'rgba(255,255,255,0.08)' }}
      role="contentinfo"
    >
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="logo-pill">
          <span
            className="font-extrabold text-sm text-on-surface"
            style={{ fontFamily: 'Bricolage Grotesque' }}
          >
            Diseño <span className="text-primary">Divino</span>
          </span>
        </div>

        <p className="text-on-surface-variant text-xs text-center">
          © {new Date().getFullYear()} Diseño Divino · NMIT Bangalore
        </p>

        <Link
          to="/login"
          className="text-on-surface-variant hover:text-primary text-xs transition-colors flex items-center gap-1"
        >
          <span className="material-symbols-outlined text-[14px]">lock</span>
          Member Portal
        </Link>
      </div>
    </footer>
  );
}

// ---- Main Home Page ----
export default function Home() {
  return (
    <div className="bg-background text-on-surface min-h-screen">
      <Navbar />
      <main id="main-content">
        <HeroSection />
        <AboutSection />
        <DomainsSection />
        <EventsSection />
        <TeamSection />
        <JoinSection />
      </main>
      <Footer />
    </div>
  );
}
