import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { Instagram, Youtube, Facebook, Menu, X, Video, Play, Palette, TrendingUp, Clapperboard, Megaphone, Sparkles, ArrowRight, ArrowUpRight } from 'lucide-react';
import './style.css';

const base = import.meta.env.BASE_URL;

const doctors = [
  { name: 'Dr. Manoj Johnson', field: 'Functional medicine', note: 'Medical Director & Lifestyle Physician at Johnmarians Wellness Group', image: `${base}images/doctor-manoj.jpeg`, reels: ['DelfcsfCltN', 'Dbph6MeF66F'] },
  { name: 'Wiljo Wilson', field: 'Psychology', note: 'Psychologist sharing knowledge and awareness', image: `${base}images/doctor-wiljo.jpeg`, reels: ['DbsCHrGEX2S', 'De0z_5OijvL'] },
  { name: 'Dr. Shine Mary Sam', field: 'Dental care', note: 'Prosthodontist & Smile Design Expert', image: `${base}images/doctor-shine.jpeg`, reels: ['Dgm3upmJB6V', 'DZt2If1DWoc'] }
];

const services = [
  { id: 'video', icon: Video, title: 'Video production', text: 'Professional video production that brings healthcare stories to life.' },
  { id: 'reels', icon: Play, title: 'Reels & content editing', text: 'Engaging short-form videos designed for today’s digital audience.', expandable: true },
  { id: 'design', icon: Palette, title: 'Creative design', text: 'Visual content and creative direction that strengthen your identity.' },
  { id: 'branding', icon: TrendingUp, title: 'Personal branding', text: 'Building a consistent, credible and recognisable digital presence.', expandable: true }
];

const personalBrandingVideos = [
  {
    id: 'pb-1',
    title: 'Personal branding video 1',
    youtubeId: 'FI-_n3NlKsw'
  },
  {
    id: 'pb-2',
    title: 'Personal branding video 2',
    youtubeId: 'saY-vKKqUX0'
  },
  {
    id: 'pb-3',
    title: 'Personal branding video 3',
    youtubeId: 'vCGrh7pv9wk'
  },
  {
    id: 'pb-4',
    title: 'Personal branding video 4',
    youtubeId: 'o-sUTM0rQKU',
    start: 150
  }
];

const socials = [
  { icon: Youtube, name: 'YouTube', text: 'Healthcare insights & videos', href: 'https://www.youtube.com/@healthmalayalamofficial' },
  { icon: Instagram, name: 'Instagram', text: 'Reels, awareness & stories', href: 'https://www.instagram.com/healthmalayalamofficial' },
  { icon: Facebook, name: 'Facebook', text: 'Community & health updates', href: 'https://www.facebook.com/profile.php?id=61575373764379' }
];

const spot = (e) => {
  if (e.pointerType !== 'mouse') return;
  const b = e.currentTarget.getBoundingClientRect(), st = e.currentTarget.style;
  const x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
  st.setProperty('--px', `${x * 100}%`); st.setProperty('--py', `${y * 100}%`);
  st.setProperty('--ry', `${(x - 0.5) * 12}deg`); st.setProperty('--rx', `${-(y - 0.5) * 12}deg`);
};
const unspot = (e) => { e.currentTarget.style.setProperty('--rx', '0deg'); e.currentTarget.style.setProperty('--ry', '0deg'); };

const links = [['Our work', '#work'], ['Services', '#services'], ['About', '#about'], ['Health Malayalam', '#health-malayalam']];

function App() {
  const [open, setOpen] = useState(false);
  const [activeDoctor, setActiveDoctor] = useState(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [loadedReels, setLoadedReels] = useState({});
  const [loadedVideos, setLoadedVideos] = useState({});
  const [activeService, setActiveService] = useState(null);
  const [mountedService, setMountedService] = useState(null);
  const [servicePanelOpen, setServicePanelOpen] = useState(false);
  const [liquidPulse, setLiquidPulse] = useState({ seq: 0, mode: null });
  const [mailState, setMailState] = useState({ status: 'idle', text: '', mailtoHref: '', gmailHref: '' });
  const serviceRefs = useRef({});
  const prevRectsRef = useRef(null);
  const prevRadiiRef = useRef(null);
  const svcAnimsRef = useRef([]);
  const svcTimerRef = useRef(null);
  const docTimerRef = useRef(null);
  const prefetchedRef = useRef(new Set());
  const allReels = doctors.flatMap((d) => (d.reels || []).map((id) => ({ id, doctor: d })));

  const prefetchEmbeds = (urls) => {
    if (typeof document === 'undefined') return;
    urls.forEach((url) => {
      if (!url || prefetchedRef.current.has(url)) return;
      prefetchedRef.current.add(url);
      const link = document.createElement('link');
      link.rel = 'prefetch';
      link.href = url;
      link.referrerPolicy = 'strict-origin-when-cross-origin';
      document.head.appendChild(link);
    });
  };

  const prefetchDoctorReels = (d) => {
    if (!Array.isArray(d?.reels) || d.reels.length === 0) return;
    prefetchEmbeds(d.reels.map((id) => `https://www.instagram.com/reel/${id}/embed`));
  };

  const prefetchServiceMedia = (id) => {
    if (id === 'reels') {
      prefetchEmbeds(allReels.map(({ id: reelId }) => `https://www.instagram.com/reel/${reelId}/embed`));
    } else if (id === 'branding') {
      prefetchEmbeds(
        personalBrandingVideos
          .filter((v) => v.youtubeId)
          .map((v) => `https://www.youtube.com/embed/${v.youtubeId}${v.start ? `?start=${v.start}` : ''}`)
      );
    }
  };

  const handleDoctorClick = (d) => {
    if (!Array.isArray(d.reels) || d.reels.length === 0) return;
    prefetchDoctorReels(d);
    if (docTimerRef.current) clearTimeout(docTimerRef.current);
    if (activeDoctor === d.name) {
      setPanelOpen(false);
      docTimerRef.current = setTimeout(() => setActiveDoctor(null), 550);
    } else if (activeDoctor) {
      setActiveDoctor(d.name);
      setPanelOpen(true);
    } else {
      setActiveDoctor(d.name);
      setPanelOpen(false);
      requestAnimationFrame(() => requestAnimationFrame(() => setPanelOpen(true)));
    }
  };

  const captureServiceRects = () => {
    const rects = {};
    const radii = {};
    svcAnimsRef.current.forEach((a) => {
      try {
        a.cancel();
      } catch {}
    });
    svcAnimsRef.current = [];
    services.forEach((sv) => {
      const el = serviceRefs.current[sv.id];
      if (el) {
        el.dataset.revealed = '1';
        rects[sv.id] = el.getBoundingClientRect();
        radii[sv.id] = getComputedStyle(el).borderRadius;
      }
    });
    prevRectsRef.current = rects;
    prevRadiiRef.current = radii;
  };

  const toggleServicePanel = (serviceId) => {
    if (serviceId !== 'branding' && serviceId !== 'reels') return;
    prefetchServiceMedia(serviceId);
    if (svcTimerRef.current) clearTimeout(svcTimerRef.current);

    captureServiceRects();

    if (activeService === serviceId) {
      setServicePanelOpen(false);
      setActiveService(null);
      setLiquidPulse((p) => ({ seq: p.seq + 1, mode: 'close' }));
      svcTimerRef.current = setTimeout(() => setMountedService(null), 560);
    } else if (activeService) {
      setActiveService(serviceId);
      setMountedService(serviceId);
      setServicePanelOpen(true);
      setLiquidPulse((p) => ({ seq: p.seq + 1, mode: serviceId }));
    } else {
      setActiveService(serviceId);
      setMountedService(serviceId);
      setServicePanelOpen(false);
      setLiquidPulse((p) => ({ seq: p.seq + 1, mode: serviceId }));
      requestAnimationFrame(() => requestAnimationFrame(() => setServicePanelOpen(true)));
    }
  };

  const onCardKeyDown = (e, action) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      action();
    }
  };

  useLayoutEffect(() => {
    const prevRects = prevRectsRef.current;
    const prevRadii = prevRadiiRef.current;
    prevRectsRef.current = null;
    prevRadiiRef.current = null;
    if (!prevRects) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const animations = [];
    let risingIndex = 0;

    services.forEach((sv) => {
      const el = serviceRefs.current[sv.id];
      const first = prevRects[sv.id];
      if (!el || !first) return;

      const last = el.getBoundingClientRect();
      const firstCx = first.left + first.width / 2;
      const firstCy = first.top + first.height / 2;
      const lastCx = last.left + last.width / 2;
      const lastCy = last.top + last.height / 2;
      const dx = firstCx - lastCx;
      const dy = firstCy - lastCy;

      const sx = first.width / (last.width || 1);
      const sy = first.height / (last.height || 1);
      const initSx = Math.min(1.16, Math.max(0.82, 1 + (sx - 1) * 0.3));
      const initSy = Math.min(1.14, Math.max(0.86, 1 + (sy - 1) * 0.3));

      const startRadius = prevRadii?.[sv.id] || '34px';
      const endRadius = getComputedStyle(el).borderRadius;

      const isRising = dy > 8;
      const isDescending = dy < -8;

      // Clear hover tilt before liquid motion
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');

      let keyframes;
      let timing;

      if (isRising) {
        const delay = risingIndex * 65;
        risingIndex += 1;
        const arcX = (dx >= 0 ? -1 : 1) * Math.min(24, Math.max(10, Math.abs(dy) * 0.08));
        keyframes = [
          {
            transform: `translate(${dx}px, ${dy}px) scale(${initSx}, ${initSy})`,
            borderRadius: startRadius,
            offset: 0
          },
          {
            transform: `translate(${dx * 0.68 + arcX}px, ${dy * 0.72}px) scale(0.94, 1.07)`,
            borderRadius: '46px 56px 64px 44px / 54px 44px 66px 42px',
            offset: 0.28
          },
          {
            transform: `translate(${dx * 0.14 - arcX * 0.35}px, ${dy * 0.14 - 8}px) scale(0.98, 1.03)`,
            borderRadius: '44px 48px 40px 50px / 48px 46px 52px 44px',
            offset: 0.62
          },
          {
            transform: 'translate(0px, -9px) scale(1.035, 0.965)',
            borderRadius: '38px 38px 48px 48px / 34px 34px 46px 46px',
            offset: 0.84
          },
          {
            transform: 'translate(0px, 0px) scale(1, 1)',
            borderRadius: endRadius,
            offset: 1
          }
        ];
        timing = {
          duration: 780,
          delay,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'backwards'
        };
      } else if (isDescending) {
        const arcX = (dx >= 0 ? 1 : -1) * Math.min(20, Math.max(8, Math.abs(dy) * 0.06));
        keyframes = [
          {
            transform: `translate(${dx}px, ${dy}px) scale(${initSx}, ${initSy})`,
            borderRadius: startRadius,
            offset: 0
          },
          {
            transform: `translate(${dx * 0.64 + arcX}px, ${dy * 0.62}px) scale(0.95, 1.06)`,
            borderRadius: '64px 58px 42px 46px / 68px 64px 40px 44px',
            offset: 0.3
          },
          {
            transform: `translate(${dx * 0.12}px, ${dy * 0.1}px) scale(1.02, 0.975)`,
            borderRadius: '42px 42px 30px 30px',
            offset: 0.68
          },
          {
            transform: 'translate(0px, 6px) scale(1.015, 0.985)',
            borderRadius: '36px 36px 26px 26px',
            offset: 0.86
          },
          {
            transform: 'translate(0px, 0px) scale(1, 1)',
            borderRadius: endRadius,
            offset: 1
          }
        ];
        timing = {
          duration: 760,
          delay: 0,
          easing: 'cubic-bezier(0.2, 0.95, 0.3, 1)',
          fill: 'backwards'
        };
      } else {
        keyframes = [
          {
            transform: `translate(${dx}px, ${dy}px) scale(${initSx}, ${initSy})`,
            borderRadius: startRadius,
            offset: 0
          },
          {
            transform: `translate(${dx * 0.25}px, ${dy * 0.25 - 4}px) scale(0.985, 1.02)`,
            borderRadius: '40px 44px 40px 44px',
            offset: 0.52
          },
          {
            transform: 'translate(0px, 0px) scale(1.01, 0.99)',
            borderRadius: endRadius,
            offset: 0.82
          },
          {
            transform: 'translate(0px, 0px) scale(1, 1)',
            borderRadius: endRadius,
            offset: 1
          }
        ];
        timing = {
          duration: 700,
          delay: 25,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'backwards'
        };
      }

      const anim = el.animate(keyframes, timing);
      animations.push(anim);
    });

    svcAnimsRef.current = animations;
  }, [activeService]);

  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((en) => {
      if (en.isIntersecting) {
        en.target.classList.add('in');
        en.target.dataset.revealed = '1';
        io.unobserve(en.target);
      }
    }), { threshold: 0.15 });
    document.querySelectorAll('.rv').forEach((el) => io.observe(el));

    // Prefetch reel embed documents silently after initial paint without mounting offscreen iframes
    const scheduleIdle = window.requestIdleCallback || ((cb) => setTimeout(cb, 800));
    const cancelIdle = window.cancelIdleCallback || clearTimeout;
    let idleId = null;
    const idleTimer = setTimeout(() => {
      idleId = scheduleIdle(() => {
        prefetchEmbeds(allReels.map(({ id }) => `https://www.instagram.com/reel/${id}/embed`));
      });
    }, 600);

    const onScroll = () => {
      const h = document.documentElement;
      const maxScroll = h.scrollHeight - h.clientHeight;
      h.style.setProperty('--sp', maxScroll > 0 ? h.scrollTop / maxScroll : 0);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      io.disconnect();
      clearTimeout(idleTimer);
      if (idleId !== null) {
        try { cancelIdle(idleId); } catch {}
      }
      window.removeEventListener('scroll', onScroll);
      if (svcTimerRef.current) clearTimeout(svcTimerRef.current);
      if (docTimerRef.current) clearTimeout(docTimerRef.current);
    };
  }, []);

  const CONTACT_EMAIL = 'cosmicproductions.info@gmail.com';
  // Option 1 (no third-party account): Paste a Google Apps Script Web App URL (or set VITE_APPS_SCRIPT_URL in .env).
  const APPS_SCRIPT_URL = import.meta.env.VITE_APPS_SCRIPT_URL || '';
  // Option 2: Paste a Web3Forms access key from https://web3forms.com/#start (or set VITE_WEB3FORMS_KEY in .env).
  const WEB3FORMS_ACCESS_KEY = import.meta.env.VITE_WEB3FORMS_KEY || '';

  const sendMail = async (e) => {
    e.preventDefault();
    if (mailState.status === 'sending') return;

    const form = e.currentTarget;
    const f = new FormData(form);
    if (f.get('_honey')) {
      setMailState({ status: 'sent', text: 'Message sent! We’ll get back to you soon.', mailtoHref: '', gmailHref: '' });
      form.reset();
      return;
    }

    const name = String(f.get('name') || '').trim();
    const email = String(f.get('email') || '').trim();
    const message = String(f.get('message') || '').trim();
    const subject = encodeURIComponent(`New enquiry from ${name}`);
    const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`);
    const mailtoHref = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
    const gmailHref = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(CONTACT_EMAIL)}&su=${subject}&body=${body}`;

    setMailState({ status: 'sending', text: '', mailtoHref, gmailHref });

    try {
      if (APPS_SCRIPT_URL) {
        await fetch(APPS_SCRIPT_URL, {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'text/plain;charset=utf-8' },
          body: JSON.stringify({
            to: CONTACT_EMAIL,
            name,
            email,
            message
          })
        });
        setMailState({ status: 'sent', text: 'Message sent! Thank you — we’ll get back to you soon.', mailtoHref: '', gmailHref: '' });
        form.reset();
        return;
      }

      let res;
      if (WEB3FORMS_ACCESS_KEY) {
        res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json'
          },
          body: JSON.stringify({
            access_key: WEB3FORMS_ACCESS_KEY,
            name,
            email,
            message,
            subject: `New enquiry from ${name} — Cosmic Productions`,
            from_name: name,
            replyto: email
          })
        });
      } else {
        res = await fetch(`https://formsubmit.co/ajax/${CONTACT_EMAIL}`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json'
          },
          body: JSON.stringify({
            name,
            email,
            message,
            _subject: `New enquiry from ${name} — Cosmic Productions`,
            _replyto: email,
            _template: 'table'
          })
        });
      }

      const data = await res.json().catch(() => ({}));
      const failed = !res.ok || data.success === 'false' || data.success === false;
      if (failed) {
        const msg = typeof data.message === 'string' && /activat/i.test(data.message)
          ? `One-time form activation email sent to ${CONTACT_EMAIL}. Click the link in that inbox once to enable direct delivery.`
          : data.message || 'Could not send message automatically.';
        setMailState({ status: 'error', text: msg, mailtoHref, gmailHref });
        return;
      }
      setMailState({ status: 'sent', text: 'Message sent! Thank you — we’ll get back to you soon.', mailtoHref: '', gmailHref: '' });
      form.reset();
    } catch {
      setMailState({
        status: 'error',
        text: 'Automatic mail service is unavailable right now.',
        mailtoHref,
        gmailHref
      });
    }
  };

  const renderReelCard = (id, doctor, loadKey) => (
    <div className="reel-card glass" key={loadKey}>
      <div className="reel-card-head">
        <div className="reel-card-meta">
          <img src={doctor.image} alt={doctor.name} />
          <span>
            <b>{doctor.name}</b>
            <small>{doctor.field}</small>
          </span>
        </div>
        <a
          className="reel-ext"
          href={`https://www.instagram.com/reel/${id}/`}
          target="_blank"
          rel="noreferrer"
          aria-label={`Open ${doctor.name} reel on Instagram`}
          title="Open on Instagram"
        >
          <Instagram size={14} strokeWidth={1.75} />
          <ArrowUpRight size={13} strokeWidth={1.75} />
        </a>
      </div>
      <div className="reel-viewport">
        {!loadedReels[loadKey] && (
          <div className="reel-skeleton">
            <span className="reel-spinner" />
            <small>Loading reel…</small>
          </div>
        )}
        <iframe
          className="reel-frame"
          src={`https://www.instagram.com/reel/${id}/embed`}
          title={`${doctor.name} reel ${id}`}
          loading="eager"
          allow="autoplay; encrypted-media"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          onLoad={() => setLoadedReels((s) => ({ ...s, [loadKey]: true }))}
          style={{ opacity: loadedReels[loadKey] ? 1 : 0 }}
        />
      </div>
    </div>
  );

  return (
    <main>
      <div className="aurora"><i /><i /><i /></div>
      <div className="progress" />

      <nav className="nav glass">
        <a className="brand" href="#home"><span className="brand-orb" />Cosmic Productions</a>
        <div className={`nav-links ${open ? 'open' : ''}`}>
          {links.map(([l, h]) => <a key={l} href={h} onClick={() => setOpen(false)}>{l}</a>)}
          <a className="nav-mobile-cta" href="#contact" onClick={() => setOpen(false)}>Let’s talk</a>
        </div>
        <a
          className="nav-cta"
          href="#contact"
          onClick={() => {
            setTimeout(() => document.getElementById('n')?.focus({ preventScroll: true }), 500);
          }}
        >
          Let’s talk
        </a>
        <button className="menu-btn" aria-label="Menu" onClick={() => setOpen(!open)}>{open ? <X size={22} /> : <Menu size={22} />}</button>
      </nav>

      <section className="hero" id="home">
        <div className="hero-copy">
          <p className="kicker">Creative &amp; digital agency</p>
          <h1>
            <span className="ln"><span style={{ '--i': 0 }}>Your expertise.</span></span>
            <span className="ln"><span style={{ '--i': 1 }}><em>Our creativity.</em></span></span>
            <span className="ln"><span style={{ '--i': 2 }}>Powerful presence.</span></span>
          </h1>
          <p className="lead">We turn your expertise into powerful digital presence. Creative stories, meaningful connections, lasting impact.</p>
          <div className="hero-actions">
            <a className="btn solid btn-swipe" href="#work">
              <span className="btn-swipe-label">See our work</span>
              <span className="btn-swipe-orb" aria-hidden="true">
                <ArrowRight size={18} strokeWidth={2} />
              </span>
            </a>
          </div>
        </div>

        <div className="stage">
          <div className="ring ring-a" />
          <div className="ring ring-b" />

          <i className="bub b1" /><i className="bub b2" /><i className="bub b3" /><i className="bub b4" /><i className="bub b5" />

          <div className="hcard hcard-main glass">
            <span className="hcard-icon"><Video size={30} strokeWidth={1.5} /></span>
            <b>Video production</b>
            <small>Stories worth watching</small>
          </div>

          <div className="hcard hcard-pill hcard-a glass">
            <span className="hcard-icon sm"><Megaphone size={20} strokeWidth={1.5} /></span>
            <span>Brand promotion</span>
          </div>

          <div className="hcard hcard-sq glass">
            <span className="hcard-icon"><Clapperboard size={26} strokeWidth={1.5} /></span>
            <b>Content planning</b>
            <small>Ideas, structured</small>
          </div>

          <div className="hcard hcard-pill hcard-b glass">
            <span className="hcard-icon sm"><Sparkles size={20} strokeWidth={1.5} /></span>
            <span>Creative direction</span>
          </div>

          <div className="hcard hcard-tag glass">
            <TrendingUp size={18} strokeWidth={1.5} />
            <span>Growing your presence</span>
          </div>
        </div>
      </section>

      <div className="marquee" aria-hidden="true">
        <div>{[0, 1].map((k) => <span key={k}>{services.map((sv) => <em key={sv.title}>{sv.title}</em>)}</span>)}</div>
      </div>

      <section className="section" id="work">
        <header className="head rv">
          <h2>The people behind the <em>stories we tell.</em></h2>
          <p>Helping healthcare professionals turn expertise into meaningful content.</p>
        </header>
        <div className="arches">
          {doctors.map((d, i) => {
            const hasReels = Array.isArray(d.reels) && d.reels.length > 0;
            const isActive = activeDoctor === d.name;
            return (
              <div className="arch-wrap rv" key={d.name} style={{ '--i': i }}>
                <article
                  className={`arch glass${hasReels ? ' has-reels' : ''}${isActive ? ' is-active' : ''}`}
                  onPointerMove={spot}
                  onPointerLeave={unspot}
                  onPointerEnter={hasReels ? () => prefetchDoctorReels(d) : undefined}
                  onFocus={hasReels ? () => prefetchDoctorReels(d) : undefined}
                  onClick={() => handleDoctorClick(d)}
                  onKeyDown={hasReels ? (e) => onCardKeyDown(e, () => handleDoctorClick(d)) : undefined}
                  role={hasReels ? 'button' : undefined}
                  tabIndex={hasReels ? 0 : undefined}
                  aria-expanded={hasReels ? isActive : undefined}
                >
                  <div className="arch-img"><img src={d.image} alt={d.name} /></div>
                  <div className="plate">
                    <small>{d.field}</small>
                    <h3>{d.name}</h3>
                    <p>{d.note}</p>
                    <div className="arch-foot">
                      {hasReels ? (
                        <>
                          <span className="arch-badge">
                            <Play size={12} fill="currentColor" strokeWidth={1.5} />
                            {d.reels.length} {d.reels.length === 1 ? 'reel' : 'reels'}
                          </span>
                          <span className="arch-action">
                            {isActive ? 'Close' : 'Watch'}
                            <ArrowRight size={14} strokeWidth={1.75} />
                          </span>
                        </>
                      ) : (
                        <span className="arch-tag">Featured specialist</span>
                      )}
                    </div>
                  </div>
                </article>
              </div>
            );
          })}
        </div>
        {(() => {
          const activeDoc = doctors.find((d) => d.name === activeDoctor && Array.isArray(d.reels) && d.reels.length > 0);
          if (!activeDoc) return null;
          return (
            <div className={`reel-panel${panelOpen ? ' open' : ''}`}>
              <div className="reel-panel-inner">
                <div className="reel-drop glass">
                  <button className="reel-close" onClick={() => handleDoctorClick(activeDoc)} aria-label="Close">
                    <X size={18} />
                  </button>
                  <div className="reel-doctor">
                    <img src={activeDoc.image} alt={activeDoc.name} />
                    <small>{activeDoc.field}</small>
                    <h3>{activeDoc.name}</h3>
                    <p>{activeDoc.note}</p>
                  </div>
                  <div className="reel-grid">
                    {activeDoc.reels.map((id) => renderReelCard(id, activeDoc, id))}
                  </div>
                </div>
              </div>
            </div>
          );
        })()}
      </section>

      <section className="section" id="services">
        <header className="head rv">
          <h2>What we <em>create for you.</em></h2>
          <p>Everything you need to build a powerful healthcare identity.</p>
        </header>
        <div className="svc-stage">
          <svg className="liquid-defs" aria-hidden="true">
            <defs>
              <filter id="liquid-goo">
                <feGaussianBlur in="SourceGraphic" stdDeviation="10" result="blur" />
                <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" result="goo" />
                <feComposite in="SourceGraphic" in2="goo" operator="atop" />
              </filter>
            </defs>
          </svg>

          {liquidPulse.seq > 0 && (
            <div key={liquidPulse.seq} className={`liquid-droplets mode-${liquidPulse.mode || 'close'}`} aria-hidden="true">
              <span className="drop d-rise-1" />
              <span className="drop d-rise-2" />
              <span className="drop d-rise-3" />
              <span className="drop d-fall-1" />
              <span className="drop d-fall-2" />
              <span className="drop d-pool" />
            </div>
          )}

          <div className={`svc-grid${activeService ? ` mode-${activeService}` : ''}`}>
            {services.map(({ id, icon: Icon, title, text, expandable }, i) => {
              const isActive = activeService === id;
              const isRisingCard = Boolean(activeService && !isActive && (id === 'design' || (activeService === 'reels' && id === 'branding')));
              return (
                <article
                  ref={(el) => { serviceRefs.current[id] = el; }}
                  className={`svc svc--${id} glass rv${expandable ? ' has-reels' : ''}${isActive ? ' is-active' : ''}${isRisingCard ? ' is-risen' : ''}`}
                  key={id}
                  style={{ '--i': i }}
                  onPointerMove={spot}
                  onPointerLeave={unspot}
                  onPointerEnter={expandable ? () => prefetchServiceMedia(id) : undefined}
                  onFocus={expandable ? () => prefetchServiceMedia(id) : undefined}
                  onClick={() => expandable && toggleServicePanel(id)}
                  onKeyDown={expandable ? (e) => onCardKeyDown(e, () => toggleServicePanel(id)) : undefined}
                  role={expandable ? 'button' : undefined}
                  tabIndex={expandable ? 0 : undefined}
                  aria-expanded={expandable ? isActive : undefined}
                >
                  {liquidPulse.seq > 0 && <span key={`${id}-${liquidPulse.seq}`} className="svc-ripple" aria-hidden="true" />}
                  <span className="svc-icon"><Icon size={26} strokeWidth={1.5} /></span>
                  <div className="svc-body">
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </div>
                </article>
              );
            })}
          </div>

          {mountedService && (
            <div className={`reel-panel svc-panel${servicePanelOpen ? ' open' : ''}`}>
              <div className="reel-panel-inner">
                <div className="reel-drop glass">
                  <button className="reel-close" onClick={() => toggleServicePanel(mountedService)} aria-label="Close">
                    <X size={18} />
                  </button>
                  {mountedService === 'reels' && allReels.length > 0 && (
                    <>
                      <div className="reel-doctor">
                        <h3>All reels</h3>
                        <p>Every video from our healthcare stories, in one place.</p>
                      </div>
                      <div className="reel-grid">
                        {allReels.map(({ id, doctor }) => renderReelCard(id, doctor, `svc:${id}`))}
                      </div>
                    </>
                  )}
                  {mountedService === 'branding' && (
                    <>
                      <div className="reel-doctor">
                        <h3>Stories in <em>full frame</em></h3>
                        <p>In-depth conversations and personal branding stories, ready to watch.</p>
                      </div>
                      <div className="video-grid">
                        {personalBrandingVideos.map((v) => {
                          const embedSrc = `https://www.youtube.com/embed/${v.youtubeId}${v.start ? `?start=${v.start}` : ''}`;
                          return (
                            <div className="video-box" key={v.id}>
                              {v.creator && <small className="reel-label">{v.creator}</small>}
                              {v.youtubeId ? (
                                <div className="video-frame-wrap">
                                  {!loadedVideos[v.id] && (
                                    <div className="reel-skeleton">
                                      <span className="reel-spinner" />
                                      <small>Loading video…</small>
                                    </div>
                                  )}
                                  <iframe
                                    className="video-frame"
                                    src={embedSrc}
                                    title={v.title}
                                    loading="eager"
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    referrerPolicy="strict-origin-when-cross-origin"
                                    allowFullScreen
                                    onLoad={() => setLoadedVideos((s) => ({ ...s, [v.id]: true }))}
                                    style={{ opacity: loadedVideos[v.id] ? 1 : 0 }}
                                  />
                                </div>
                              ) : (
                                <a className="video-card glass" href={v.href} target="_blank" rel="noreferrer">
                                  <div className="video-thumb">
                                    <img src={v.image} alt={v.creator || v.title} />
                                    <span className="video-play"><Play size={20} fill="currentColor" strokeWidth={1.5} /></span>
                                  </div>
                                  <div className="video-meta">
                                    <small>{v.category}</small>
                                    <h4>{v.title}</h4>
                                  </div>
                                </a>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="section split" id="about">
        <div className="panel glass rv">
          <h2>We don’t just manage social media. We build your <em>digital identity.</em></h2>
          <p>Cosmic Productions is a creative agency focused on healthcare professionals, clinics and wellness brands. We turn complex medical knowledge into clear, relatable and engaging content that connects professionals with the people who need them.</p>
          <div className="tags"><span>Healthcare content</span><span>Video production</span><span>Personal branding</span></div>
        </div>
        <blockquote className="quote rv">
          Your expertise deserves to be seen.
          <footer>We make sure it gets the attention it deserves.</footer>
        </blockquote>
      </section>

      <section className="section split flip" id="health-malayalam">
        <div className="seal glass rv">
          <div className="seal-ring" />
          <img src={`${base}images/health-malayalam-logo.png`} alt="Health Malayalam logo" />
        </div>
        <div className="panel glass rv">
          <h2>Introducing <em>Health Malayalam.</em></h2>
          <p>Health Malayalam connects trusted healthcare professionals with the public through expert insights, health awareness and educational content, making reliable healthcare knowledge easier to find and understand.</p>
          <div className="tags"><span>Health awareness</span><span>Expert insights</span><span>Public education</span></div>
        </div>
      </section>

      <section className="section social">
        <h2 className="rv">Follow Health Malayalam</h2>
        <div className="pills rv">
          {socials.map(({ icon: Icon, name, text, href }) => (
            <a className="pill glass" key={name} href={href} target="_blank" rel="noreferrer">
              <Icon size={24} strokeWidth={1.5} />
              <span><b>{name}</b><small>{text}</small></span>
            </a>
          ))}
        </div>
      </section>

      <footer id="contact" className="foot">
        <div className="foot-glow" />
        <div className="foot-main">
          <div className="foot-copy">
            <h2>Let’s make healthcare <em>impossible to ignore.</em></h2>
            <p>Your knowledge has the power to make a difference. Let’s turn it into stories that connect, educate and leave a lasting impression.</p>
          </div>
          <form
            className="form"
            action={`https://formsubmit.co/${CONTACT_EMAIL}`}
            method="POST"
            aria-labelledby="contact-form-title"
            onSubmit={sendMail}
          >
            <h3 id="contact-form-title">Tell us about your idea</h3>
            <input type="hidden" name="_subject" value="New enquiry — Cosmic Productions" />
            <input type="hidden" name="_template" value="table" />
            <input type="text" name="_honey" className="visually-hidden" tabIndex={-1} aria-hidden="true" autoComplete="off" />

            <label htmlFor="n">Your name <span aria-hidden="true">*</span></label>
            <input
              id="n"
              name="name"
              placeholder="Enter your name"
              autoComplete="name"
              enterKeyHint="next"
              onInput={() => mailState.status !== 'idle' && setMailState((s) => (s.status === 'sending' ? s : { status: 'idle', text: '', mailtoHref: '', gmailHref: '' }))}
              required
            />
            <label htmlFor="e">Email address <span aria-hidden="true">*</span></label>
            <input
              id="e"
              name="email"
              type="email"
              placeholder="you@example.com"
              autoComplete="email"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              enterKeyHint="next"
              onInput={() => mailState.status !== 'idle' && setMailState((s) => (s.status === 'sending' ? s : { status: 'idle', text: '', mailtoHref: '', gmailHref: '' }))}
              required
            />
            <label htmlFor="t">Your message <span aria-hidden="true">*</span></label>
            <textarea
              id="t"
              name="message"
              rows="4"
              placeholder="Tell us what you have in mind"
              enterKeyHint="send"
              onInput={() => mailState.status !== 'idle' && setMailState((s) => (s.status === 'sending' ? s : { status: 'idle', text: '', mailtoHref: '', gmailHref: '' }))}
              required
            />
            <button type="submit" className="btn mint" disabled={mailState.status === 'sending'}>
              {mailState.status === 'sending' ? 'Sending…' : 'Send message'}
            </button>
            <div
              className={`form-status${mailState.status === 'sent' ? ' is-sent' : ''}${mailState.status === 'error' ? ' is-error' : ''}`}
              role="status"
              aria-live="polite"
            >
              {mailState.text && (
                <span>
                  {mailState.text}{' '}
                  {mailState.status === 'error' && (
                    <>
                      {mailState.gmailHref && (
                        <a href={mailState.gmailHref} target="_blank" rel="noreferrer">Open in Gmail</a>
                      )}
                      {mailState.gmailHref && mailState.mailtoHref && ' · '}
                      {mailState.mailtoHref && (
                        <a href={mailState.mailtoHref}>Email app</a>
                      )}
                    </>
                  )}
                </span>
              )}
            </div>
          </form>
        </div>
        <div className="foot-bottom">
          <b>Cosmic Productions</b>
          <span>Creative stories. Meaningful impact.</span>
          <span className="foot-links">
            <a href={socials[1].href} target="_blank" rel="noreferrer">Instagram</a>
            <a href={socials[0].href} target="_blank" rel="noreferrer">YouTube</a>
            <a href="#home">Back to top</a>
          </span>
          <small>© 2026 Cosmic Productions. All rights reserved.</small>
        </div>
      </footer>
    </main>
  );
}

createRoot(document.getElementById('root')).render(<App />);