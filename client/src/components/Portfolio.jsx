import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion';
import {
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Award,
  Check,
  Copy,
  Download,
  ExternalLink,
  FileText,
  GraduationCap,
  Layers,
  Mail,
  Menu,
  Send,
  ShieldCheck,
  Sparkles,
  Terminal,
  X,
} from 'lucide-react';
import { api } from '../api.js';
import { portfolioData } from '../data/portfolio.js';

function LinkedinIcon({ size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  );
}

function GithubIcon({ size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z" />
    </svg>
  );
}

function MaskedReveal({ children, delay = 0, className = '' }) {
  const reduceMotion = useReducedMotion();
  if (reduceMotion) {
    return <div className={className}>{children}</div>;
  }
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 24, clipPath: 'inset(0 0 100% 0)' }}
      whileInView={{ opacity: 1, y: 0, clipPath: 'inset(0 0 0% 0)' }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

function ParallaxNumeral({ num }) {
  const ref = useRef(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [36, -36]);

  return (
    <div ref={ref} className="ds-numeral-wrap" aria-hidden="true">
      <motion.span className="ds-numeral" style={reduceMotion ? undefined : { y }}>
        {num}
      </motion.span>
    </div>
  );
}

export default function Portfolio({ data }) {
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 26,
    restDelta: 0.001,
  });

  const [scrollPercent, setScrollPercent] = useState(0);
  const [activeChapter, setActiveChapter] = useState('chapter-00');
  const [activeMernIdx, setActiveMernIdx] = useState(0);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [contactError, setContactError] = useState('');
  const [contactSent, setContactSent] = useState('');
  const [contactBusy, setContactBusy] = useState(false);

  // Merge optional /admin profile overrides cleanly
  const adminProfile = data?.profile || {};
  const heroName = adminProfile.name || portfolioData.hero.name;
  const heroSubline = adminProfile.headline || portfolioData.hero.subline;
  const heroLocation = adminProfile.location || portfolioData.hero.location;
  const foundationObjective = adminProfile.about || portfolioData.foundation.objective;
  const emailAddr = adminProfile.email || portfolioData.contact.email;
  const linkedinUrl = adminProfile.linkedin || portfolioData.contact.linkedin;
  const githubUrl = adminProfile.github || portfolioData.contact.github;

  // Dynamic CMS data synced with Admin Panel (with editorial fallback)
  const cmsProjects =
    Array.isArray(data?.projects) && data.projects.length > 0
      ? data.projects
          .filter((p) => p.visibility !== 'Draft')
          .map((p, idx) => ({
            id: p.id || `prj-${idx}`,
            code: p.code || `SYS-0${idx + 1}`,
            title: p.title || 'Untitled Project',
            tag: p.featured ? 'FEATURED · FULL-STACK' : 'PORTFOLIO SYSTEM',
            problem: p.problem || p.description || '',
            architecture:
              p.architecture ||
              `Built with ${p.stack || 'modern web technologies'} for reliability and clarity.`,
            outcome: p.outcome || (p.link ? 'Deployed live and accessible.' : 'Production-ready architecture.'),
            stack: Array.isArray(p.stack)
              ? p.stack
              : String(p.stack || '')
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean),
            liveUrl: p.link || '',
            repoUrl: p.repo || '',
            image: p.image || '',
            previewMetrics: [
              { label: 'Visibility', value: p.visibility || 'Public' },
              { label: 'Featured', value: p.featured ? 'Yes' : 'Standard' },
              { label: 'Status', value: p.link ? 'Live' : 'Ready' },
            ],
          }))
      : portfolioData.mernSystems;

  const cmsExperience =
    Array.isArray(data?.experience) && data.experience.length > 0
      ? data.experience.map((e) => ({
          role: e.role,
          org: e.company || e.org,
          period: e.period,
          mode: e.mode || 'Experience',
          summary: e.detail || e.summary || '',
        }))
      : portfolioData.trackRecord.experience;

  const cmsEducation =
    Array.isArray(data?.education) && data.education.length > 0
      ? {
          degree: data.education[0].course || portfolioData.trackRecord.education.degree,
          institution: data.education[0].school || portfolioData.trackRecord.education.institution,
          year: data.education[0].period || portfolioData.trackRecord.education.year,
          cgpa: portfolioData.trackRecord.education.cgpa,
          coursework: portfolioData.trackRecord.education.coursework,
        }
      : portfolioData.trackRecord.education;

  const cmsSkills = Array.isArray(data?.skills) && data.skills.length > 0 ? data.skills : null;
  const cmsCerts =
    Array.isArray(data?.certificates) && data.certificates.length > 0
      ? data.certificates
      : null;

  useEffect(() => {
    api('/api/track', {
      method: 'POST',
      body: JSON.stringify({ path: window.location.pathname || '/' }),
    }).catch(() => {});
  }, []);

  useEffect(() => {
    const unsubscribe = smoothProgress.on('change', (v) => {
      setScrollPercent(Math.round(v * 100));
    });
    return () => unsubscribe();
  }, [smoothProgress]);

  useEffect(() => {
    const sections = portfolioData.chapters
      .map((c) => document.getElementById(c.id))
      .filter(Boolean);

    if (!('IntersectionObserver' in window) || sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveChapter(entry.target.id);
          }
        });
      },
      { rootMargin: '-35% 0px -45% 0px', threshold: 0.01 }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [drawerOpen]);

  function jumpTo(id) {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
  }

  function handleResume() {
    if (adminProfile.resumeData) {
      const a = document.createElement('a');
      a.href = adminProfile.resumeData;
      a.download = adminProfile.resumeName || 'Ishwar_Saw_Resume.pdf';
      document.body.appendChild(a);
      a.click();
      a.remove();
    } else if (adminProfile.resumeUrl || portfolioData.hero.resumeUrl) {
      window.open(adminProfile.resumeUrl || portfolioData.hero.resumeUrl, '_blank', 'noreferrer');
    } else {
      window.print();
    }
  }

  function handleCopyEmail() {
    if (!emailAddr) return;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard
        .writeText(emailAddr)
        .then(() => {
          setCopiedEmail(true);
          setTimeout(() => setCopiedEmail(false), 2200);
        })
        .catch(() => {});
    } else {
      window.location.href = `mailto:${emailAddr}`;
    }
  }

  async function handleContactSubmit(e) {
    e.preventDefault();
    setContactError('');
    setContactSent('');
    if (!contactForm.name.trim() || !contactForm.email.trim() || !contactForm.message.trim()) {
      setContactError('Please complete your name, email, and message.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactForm.email.trim())) {
      setContactError('Please enter a valid email address.');
      return;
    }
    setContactBusy(true);
    try {
      await api('/api/messages', {
        method: 'POST',
        body: JSON.stringify({
          name: contactForm.name.trim(),
          email: contactForm.email.trim(),
          message: contactForm.message.trim(),
        }),
      });
      setContactSent('Message sent! Ishwar will receive it directly in the Admin Inbox.');
      setContactForm({ name: '', email: '', message: '' });
    } catch (err) {
      setContactError(err.message || 'Could not send message right now. Please try LinkedIn or Email.');
    } finally {
      setContactBusy(false);
    }
  }

  const safeMernIdx = activeMernIdx < cmsProjects.length ? activeMernIdx : 0;
  const activeMern = cmsProjects[safeMernIdx] || portfolioData.mernSystems[0];

  return (
    <div className="ds-root">
      {/* Subtle Studio Grain & Vignette */}
      <div className="ds-grain" aria-hidden="true" />
      <div className="ds-vignette" aria-hidden="true" />

      {/* Top Scroll Progress Bar (Mobile + Desktop) */}
      <motion.div
        className="ds-top-progress"
        style={{ scaleX: smoothProgress }}
        aria-hidden="true"
      />

      {/* Minimal Studio Header */}
      <header className="ds-header">
        <div className="ds-container ds-header-inner">
          <a href="#chapter-00" className="ds-brand">
            <span className="ds-mono">IS</span>
            <span className="ds-brand-slash">/</span>
            <span className="ds-brand-role">STUDIO</span>
          </a>

          <nav className="ds-header-nav" aria-label="Primary Chapters">
            {portfolioData.chapters.slice(1).map((ch) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => jumpTo(ch.id)}
                className={`ds-nav-btn ${activeChapter === ch.id ? 'is-active' : ''}`}
              >
                <span className="ds-mono">{ch.num}</span>
                <span>{ch.label}</span>
              </button>
            ))}
          </nav>

          <div className="ds-header-actions">
            <button type="button" onClick={handleResume} className="ds-btn ds-btn-ghost ds-btn-sm">
              <Download size={14} />
              <span>Resume</span>
            </button>
            <button
              type="button"
              className="ds-mobile-toggle"
              aria-label="Toggle chapter menu"
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((v) => !v)}
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
        {mobileMenuOpen && (
          <div className="ds-mobile-menu">
            {portfolioData.chapters.slice(1).map((ch) => (
              <button
                key={ch.id}
                type="button"
                className="ds-mobile-link"
                onClick={() => {
                  setMobileMenuOpen(false);
                  jumpTo(ch.id);
                }}
              >
                <span className="ds-mono">{ch.num}</span>
                <span>{ch.label}</span>
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Global Scroll Progress Rail (Desktop Edge) */}
      <aside className="ds-rail" aria-label="Chapter Index Rail">
        <div className="ds-rail-percent ds-mono">{String(scrollPercent).padStart(2, '0')}%</div>
        <div className="ds-rail-track">
          {portfolioData.chapters.map((ch) => {
            const isActive = activeChapter === ch.id;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => jumpTo(ch.id)}
                className={`ds-rail-tick ${isActive ? 'is-active' : ''}`}
                aria-label={`Jump to Chapter ${ch.num} ${ch.label}`}
              >
                <span className="ds-rail-line" />
                <span className="ds-rail-label ds-mono">
                  {ch.num} — {ch.label}
                </span>
              </button>
            );
          })}
        </div>
      </aside>

      <main>
        {/* ============================================================
            CHAPTER 00 — OPENING FRAME (HERO)
            ============================================================ */}
        <section id="chapter-00" className="ds-hero">
          <div className="ds-container ds-hero-inner">
            <div className="ds-hero-top">
              <span className="ds-status-pill ds-mono">
                <span className="ds-status-dot" />
                {portfolioData.hero.status}
              </span>
              <span className="ds-mono ds-hero-loc">{heroLocation}</span>
            </div>

            <div className="ds-hero-center">
              <span className="ds-mono ds-chapter-tag">CHAPTER 00 — OPENING FRAME</span>
              <h1 className="ds-hero-title">{heroName}</h1>
              <p className="ds-hero-sub">
                <em>{heroSubline}</em>
              </p>
            </div>

            <div className="ds-hero-bottom">
              <div className="ds-hero-ctas">
                <button
                  type="button"
                  onClick={() => jumpTo('chapter-01')}
                  className="ds-btn ds-btn-primary"
                >
                  <span>{portfolioData.hero.primaryCta}</span>
                  <ArrowDown size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => jumpTo('chapter-02')}
                  className="ds-btn ds-btn-outline"
                >
                  <span>View Projects</span>
                  <ArrowUpRight size={15} />
                </button>
                <button
                  type="button"
                  onClick={handleResume}
                  className="ds-btn ds-btn-ghost"
                >
                  <FileText size={15} />
                  <span>{portfolioData.hero.secondaryCta}</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => jumpTo('chapter-01')}
                className="ds-scroll-cue ds-mono"
                aria-label="Scroll to Chapter 01"
              >
                <span>SCROLL TO BEGIN</span>
                <span className="ds-scroll-hairline" />
              </button>
            </div>
          </div>
        </section>

        {/* ============================================================
            CHAPTER 01 — THE FOUNDATION
            ============================================================ */}
        <section id="chapter-01" className="ds-chapter">
          <ParallaxNumeral num="01" />
          <div className="ds-container ds-editorial-grid">
            <div className="ds-sticky-col">
              <span className="ds-mono ds-chapter-tag">01 / THE FOUNDATION</span>
              <MaskedReveal>
                <h2 className="ds-chapter-title">
                  Architecture built on <em>fundamentals</em> &amp; clarity.
                </h2>
              </MaskedReveal>
              <p className="ds-narrative">{foundationObjective}</p>
            </div>

            <div className="ds-content-col">
              <div className="ds-stack-matrix">
                {portfolioData.foundation.stackMatrix.map((group) => (
                  <article key={group.category} className="ds-card ds-stack-card">
                    <div className="ds-card-head">
                      <span className="ds-mono ds-card-meta">{group.tag}</span>
                      <Layers size={15} className="ds-muted-icon" />
                    </div>
                    <h3>{group.category}</h3>
                    <div className="ds-chip-row">
                      {group.items.map((item) => (
                        <span key={item} className="ds-chip ds-mono">
                          {item}
                        </span>
                      ))}
                    </div>
                  </article>
                ))}
              </div>
              {cmsSkills && (
                <article className="ds-card" style={{ marginTop: 16 }}>
                  <div className="ds-card-head">
                    <span className="ds-mono ds-card-meta">MANAGED SKILLS</span>
                    <Layers size={15} className="ds-muted-icon" />
                  </div>
                  <div className="ds-chip-row" style={{ marginTop: 0 }}>
                    {cmsSkills.map((sk, i) => (
                      <span key={sk + i} className="ds-chip ds-mono">
                        {sk}
                      </span>
                    ))}
                  </div>
                </article>
              )}
            </div>
          </div>
        </section>

        {/* ============================================================
            CHAPTER 02 — MERN STACK SYSTEMS
            ============================================================ */}
        <section id="chapter-02" className="ds-chapter">
          <ParallaxNumeral num="02" />
          <div className="ds-container ds-editorial-grid">
            <div className="ds-content-col ds-mern-list">
              <span className="ds-mono ds-chapter-tag">02 / MERN STACK SYSTEMS</span>
              <MaskedReveal>
                <h2 className="ds-chapter-title">
                  End-to-end <em>full-stack</em> engineering.
                </h2>
              </MaskedReveal>
              <p className="ds-narrative">
                RESTful APIs, schema design, authentication, and responsive React interfaces
                structured for maintainability. Select a system below to inspect its architecture.
              </p>

              <div className="ds-mern-cards">
                {cmsProjects.map((sys, idx) => {
                  const isSelected = idx === activeMernIdx;
                  return (
                    <article
                      key={sys.id}
                      className={`ds-card ds-mern-card ${isSelected ? 'is-selected' : ''}`}
                      onClick={() => setActiveMernIdx(idx)}
                      onMouseEnter={() => setActiveMernIdx(idx)}
                    >
                      <div className="ds-card-head">
                        <span className="ds-mono ds-accent-text">{sys.code}</span>
                        <span className="ds-mono ds-card-meta">{sys.tag}</span>
                      </div>
                      <h3>{sys.title}</h3>
                      <div className="ds-micro-story">
                        <div>
                          <span className="ds-mono ds-micro-label">PROBLEM</span>
                          <p>{sys.problem}</p>
                        </div>
                        <div>
                          <span className="ds-mono ds-micro-label">ARCHITECTURE</span>
                          <p>{sys.architecture}</p>
                        </div>
                        <div>
                          <span className="ds-mono ds-micro-label">OUTCOME</span>
                          <p>{sys.outcome}</p>
                        </div>
                      </div>
                      <div className="ds-card-links">
                        {sys.liveUrl ? (
                          <a
                            href={sys.liveUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="ds-btn ds-btn-outline ds-btn-sm"
                          >
                            <span>Live Demo</span>
                            <ExternalLink size={13} />
                          </a>
                        ) : (
                          <span className="ds-mono ds-slot-note">Live URL: Editable slot</span>
                        )}
                        {sys.repoUrl ? (
                          <a
                            href={sys.repoUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="ds-btn ds-btn-ghost ds-btn-sm"
                          >
                            <GithubIcon size={14} />
                            <span>GitHub Repo</span>
                          </a>
                        ) : (
                          <span className="ds-mono ds-slot-note">Repo: Editable slot</span>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            {/* Sticky Visual Mockup Pane */}
            <div className="ds-sticky-col ds-mockup-col">
              <div className="ds-mockup-frame">
                <div className="ds-mockup-bar">
                  <div className="ds-dots">
                    <span />
                    <span />
                    <span />
                  </div>
                  <span className="ds-mono ds-mockup-url">
                    {activeMern.code.toLowerCase()}.mern.local
                  </span>
                  <Terminal size={14} className="ds-accent-text" />
                </div>
                <div className="ds-mockup-body">
                  {activeMern.image && (
                    <img
                      src={activeMern.image}
                      alt={activeMern.title}
                      className="ds-mockup-img"
                    />
                  )}
                  <span className="ds-mono ds-card-meta">{activeMern.tag}</span>
                  <h4>{activeMern.title}</h4>
                  <div className="ds-mockup-metrics">
                    {activeMern.previewMetrics.map((m) => (
                      <div key={m.label} className="ds-metric-box">
                        <span className="ds-mono">{m.label}</span>
                        <strong>{m.value}</strong>
                      </div>
                    ))}
                  </div>
                  <div className="ds-chip-row">
                    {activeMern.stack.map((tech) => (
                      <span key={tech} className="ds-chip ds-mono">
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ============================================================
            CHAPTER 03 — APPLIED AI (FLAGSHIP: EXPENSEGUARD AI)
            ============================================================ */}
        <section id="chapter-03" className="ds-chapter">
          <ParallaxNumeral num="03" />
          <div className="ds-container ds-editorial-grid">
            <div className="ds-sticky-col">
              <span className="ds-mono ds-chapter-tag">03 / APPLIED AI — FLAGSHIP</span>
              <MaskedReveal>
                <h2 className="ds-chapter-title">
                  {portfolioData.expenseGuard.title}: <em>intelligent</em> spend telemetry.
                </h2>
              </MaskedReveal>
              <p className="ds-narrative">{portfolioData.expenseGuard.tagline}</p>

              <div className="ds-flagship-actions">
                <button
                  type="button"
                  onClick={() => setDrawerOpen(true)}
                  className="ds-btn ds-btn-primary"
                >
                  <Sparkles size={15} />
                  <span>Open Case-Study Drawer</span>
                </button>
              </div>
            </div>

            <div className="ds-content-col ds-acts-col">
              {portfolioData.expenseGuard.acts.map((item) => (
                <article key={item.act} className="ds-card ds-act-card">
                  <span className="ds-mono ds-accent-text">{item.act}</span>
                  <h3>{item.heading}</h3>
                  <p>{item.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ============================================================
            CHAPTER 04 — SAFETY AUTOMATION
            ============================================================ */}
        <section id="chapter-04" className="ds-chapter ds-safety-chapter">
          <ParallaxNumeral num="04" />
          <div className="ds-container">
            <div className="ds-chapter-header">
              <span className="ds-mono ds-chapter-tag ds-amber-text">
                04 / SAFETY AUTOMATION
              </span>
              <MaskedReveal>
                <h2 className="ds-chapter-title">
                  Reliability &amp; <em>real-world</em> alert systems.
                </h2>
              </MaskedReveal>
              <p className="ds-narrative">
                Automated monitoring, PPE vision checks, and threshold-driven incident workflows
                designed to catch hazards before they escalate.
              </p>
            </div>

            {/* Visual Flow Diagram Strip */}
            <div className="ds-flow-strip" role="region" aria-label="Safety Automation Pipeline">
              {portfolioData.safetyAutomation.flowSteps.map((step, i) => (
                <React.Fragment key={step.step}>
                  <div className="ds-flow-node">
                    <span className="ds-mono ds-amber-text">STEP {step.step}</span>
                    <strong>{step.title}</strong>
                    <span>{step.detail}</span>
                  </div>
                  {i < portfolioData.safetyAutomation.flowSteps.length - 1 && (
                    <div className="ds-flow-connector" aria-hidden="true">
                      <ArrowRight size={16} />
                    </div>
                  )}
                </React.Fragment>
              ))}
            </div>

            <div className="ds-safety-grid">
              {portfolioData.safetyAutomation.projects.map((proj) => (
                <article key={proj.code} className="ds-card ds-safety-card">
                  <div className="ds-card-head">
                    <span className="ds-mono ds-amber-text">{proj.code}</span>
                    <AlertTriangle size={16} className="ds-amber-text" />
                  </div>
                  <h3>{proj.title}</h3>
                  <p className="ds-mono ds-card-meta">{proj.context}</p>

                  <div className="ds-micro-story">
                    <div>
                      <span className="ds-mono ds-micro-label">PROBLEM</span>
                      <p>{proj.problem}</p>
                    </div>
                    <div>
                      <span className="ds-mono ds-micro-label">AUTOMATION TRIGGER</span>
                      <p>{proj.trigger}</p>
                    </div>
                    <div>
                      <span className="ds-mono ds-micro-label">SAFEGUARD OUTCOME</span>
                      <p>{proj.outcome}</p>
                    </div>
                  </div>

                  <div className="ds-chip-row">
                    {proj.stack.map((tech) => (
                      <span key={tech} className="ds-chip ds-mono">
                        {tech}
                      </span>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* ============================================================
            CHAPTER 05 — EXPERIENCE, LEADERSHIP & EDUCATION
            ============================================================ */}
        <section id="chapter-05" className="ds-chapter">
          <ParallaxNumeral num="05" />
          <div className="ds-container ds-editorial-grid">
            <div className="ds-sticky-col">
              <span className="ds-mono ds-chapter-tag">05 / THE TRACK RECORD</span>
              <MaskedReveal>
                <h2 className="ds-chapter-title">
                  Internships, <em>leadership</em> &amp; academic core.
                </h2>
              </MaskedReveal>
              <p className="ds-narrative">
                Hands-on experience across AI prompt engineering, industrial computer vision,
                coordination workflows, and campus developer advocacy.
              </p>

              {/* Education Block */}
              <article className="ds-card ds-edu-card">
                <div className="ds-card-head">
                  <span className="ds-mono ds-accent-text">EDUCATION</span>
                  <GraduationCap size={16} className="ds-accent-text" />
                </div>
                <h3>{cmsEducation.degree}</h3>
                <p className="ds-edu-school">
                  {cmsEducation.institution}
                </p>
                <div className="ds-edu-meta ds-mono">
                  <span>{cmsEducation.year}</span>
                  <span>{cmsEducation.cgpa}</span>
                </div>
                <div className="ds-chip-row">
                  {cmsEducation.coursework.map((cw) => (
                    <span key={cw} className="ds-chip ds-mono">
                      {cw}
                    </span>
                  ))}
                </div>
              </article>
            </div>

            <div className="ds-content-col ds-track-col">
              {/* Vertical Editorial Timeline */}
              <div className="ds-timeline">
                {cmsExperience.map((exp, i) => (
                  <article key={exp.role + i} className="ds-timeline-item">
                    <div className="ds-timeline-dot" aria-hidden="true" />
                    <div className="ds-card">
                      <div className="ds-card-head">
                        <span className="ds-mono ds-accent-text">{exp.period}</span>
                        <span className="ds-mono ds-card-meta">{exp.mode}</span>
                      </div>
                      <h3>{exp.role}</h3>
                      <p className="ds-org">{exp.org}</p>
                      <p className="ds-narrative-sm">{exp.summary}</p>
                    </div>
                  </article>
                ))}
              </div>

              {/* Leadership & Hackathons */}
              <div className="ds-leadership-grid">
                {portfolioData.trackRecord.leadership.map((item) => (
                  <article key={item.title} className="ds-card ds-leadership-card">
                    <div className="ds-card-head">
                      <span className="ds-mono ds-accent-text">{item.badge}</span>
                      <Award size={15} className="ds-accent-text" />
                    </div>
                    <h3>{item.title}</h3>
                    <p className="ds-narrative-sm">{item.detail}</p>
                  </article>
                ))}
              </div>

              {cmsCerts && (
                <article className="ds-card">
                  <div className="ds-card-head">
                    <span className="ds-mono ds-accent-text">CERTIFICATES &amp; RECOGNITION</span>
                    <Award size={15} className="ds-accent-text" />
                  </div>
                  <div className="ds-cert-grid">
                    {cmsCerts
                      .filter((c) => typeof c === 'string' || c.status !== 'Revoked')
                      .map((c, i) => {
                        const isObj = typeof c === 'object' && c !== null;
                        const label = isObj ? c.program || c.title : c;
                        return (
                          <div key={label + i} className="ds-cert-item">
                            {isObj && c.image && (
                              <img src={c.image} alt={label} className="ds-cert-img" />
                            )}
                            <span className="ds-chip ds-mono">{label}</span>
                            {isObj && (c.issuer || c.id) && (
                              <span className="ds-mono ds-card-meta">
                                {[c.issuer, c.id].filter(Boolean).join(' · ')}
                              </span>
                            )}
                          </div>
                        );
                      })}
                  </div>
                </article>
              )}
            </div>
          </div>
        </section>

        {/* ============================================================
            CHAPTER 06 — COLOPHON & CONTACT
            ============================================================ */}
        <section id="chapter-06" className="ds-chapter ds-contact-chapter">
          <ParallaxNumeral num="06" />
          <div className="ds-container ds-editorial-grid">
            <div className="ds-sticky-col">
              <span className="ds-mono ds-chapter-tag">06 / COLOPHON &amp; CONTACT</span>
              <MaskedReveal>
                <h2 className="ds-chapter-title">
                  <em>{portfolioData.contact.closingStatement}</em>
                </h2>
              </MaskedReveal>
              <p className="ds-narrative">
                Open to Full-Stack / MERN internships, applied AI projects, and safety automation
                engineering roles.
              </p>

              {/* Copyable Email + Socials */}
              <div className="ds-contact-actions">
                <button
                  type="button"
                  onClick={handleCopyEmail}
                  className="ds-btn ds-btn-outline"
                >
                  {copiedEmail ? <Check size={15} /> : <Copy size={15} />}
                  <span className="ds-mono">
                    {copiedEmail ? 'Email Copied' : emailAddr}
                  </span>
                </button>
              </div>

              <div className="ds-social-row">
                <a
                  href={linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="ds-btn ds-btn-primary ds-btn-sm"
                >
                  <LinkedinIcon size={14} />
                  <span>LinkedIn</span>
                  <ArrowUpRight size={13} />
                </a>
                {githubUrl && (
                  <a
                    href={githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="ds-btn ds-btn-outline ds-btn-sm"
                  >
                    <GithubIcon size={14} />
                    <span>GitHub</span>
                    <ArrowUpRight size={13} />
                  </a>
                )}
                <a href={`mailto:${emailAddr}`} className="ds-btn ds-btn-ghost ds-btn-sm">
                  <Mail size={14} />
                  <span>Email</span>
                </a>
                <button
                  type="button"
                  onClick={handleResume}
                  className="ds-btn ds-btn-ghost ds-btn-sm"
                >
                  <Download size={14} />
                  <span>Resume</span>
                </button>
              </div>
            </div>

            <form className="ds-card ds-contact-form" onSubmit={handleContactSubmit} noValidate>
              <div className="ds-form-grid">
                <label>
                  <span className="ds-mono">NAME</span>
                  <input
                    type="text"
                    placeholder="Your name"
                    value={contactForm.name}
                    onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                    required
                  />
                </label>
                <label>
                  <span className="ds-mono">EMAIL</span>
                  <input
                    type="email"
                    placeholder="you@domain.com"
                    value={contactForm.email}
                    onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                    required
                  />
                </label>
              </div>
              <label>
                <span className="ds-mono">MESSAGE</span>
                <textarea
                  rows={4}
                  placeholder="Tell me about the role, system, or idea..."
                  value={contactForm.message}
                  onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                  required
                />
              </label>

              {contactError && <p className="ds-form-error">{contactError}</p>}
              {contactSent && <p className="ds-form-success">{contactSent}</p>}

              <button type="submit" className="ds-btn ds-btn-primary" disabled={contactBusy}>
                <Send size={15} />
                <span>{contactBusy ? 'Sending…' : 'Send Message'}</span>
              </button>
            </form>
          </div>
        </section>
      </main>

      {/* Editorial Footer */}
      <footer className="ds-footer">
        <div className="ds-container ds-footer-inner">
          <span className="ds-mono">
            © {new Date().getFullYear()} {heroName} — Dark Studio Monograph
          </span>
          <div className="ds-footer-links">
            <button
              type="button"
              onClick={() => jumpTo('chapter-00')}
              className="ds-footer-btn ds-mono"
            >
              <ArrowUp size={13} />
              <span>Back to Top / Reset Chapters</span>
            </button>
          </div>
        </div>
      </footer>

      {/* ExpenseGuard AI Case-Study Drawer */}
      {drawerOpen && (
        <div
          className="ds-drawer-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="eg-drawer-title"
          onClick={() => setDrawerOpen(false)}
        >
          <div className="ds-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="ds-drawer-head">
              <div>
                <span className="ds-mono ds-accent-text">CASE STUDY — APPLIED AI</span>
                <h3 id="eg-drawer-title">{portfolioData.expenseGuard.title}</h3>
              </div>
              <button
                type="button"
                className="ds-icon-btn"
                aria-label="Close case study drawer"
                onClick={() => setDrawerOpen(false)}
              >
                <X size={18} />
              </button>
            </div>

            <p className="ds-narrative-sm">{portfolioData.expenseGuard.caseStudy.summary}</p>

            <div className="ds-drawer-metrics">
              {portfolioData.expenseGuard.caseStudy.metrics.map((m) => (
                <div key={m.label} className="ds-metric-box">
                  <span className="ds-mono">{m.label}</span>
                  <strong>{m.value}</strong>
                </div>
              ))}
            </div>

            <div className="ds-drawer-acts">
              {portfolioData.expenseGuard.acts.map((act) => (
                <div key={act.act} className="ds-drawer-act">
                  <span className="ds-mono ds-accent-text">{act.act}</span>
                  <h4>{act.heading}</h4>
                  <p>{act.body}</p>
                </div>
              ))}
            </div>

            <div className="ds-card-links">
              {portfolioData.expenseGuard.caseStudy.liveUrl ? (
                <a
                  href={portfolioData.expenseGuard.caseStudy.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="ds-btn ds-btn-primary ds-btn-sm"
                >
                  <span>Live Demo</span>
                  <ExternalLink size={13} />
                </a>
              ) : (
                <span className="ds-mono ds-slot-note">Live Demo URL: Editable slot</span>
              )}
              {portfolioData.expenseGuard.caseStudy.repoUrl ? (
                <a
                  href={portfolioData.expenseGuard.caseStudy.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="ds-btn ds-btn-outline ds-btn-sm"
                >
                  <GithubIcon size={14} />
                  <span>GitHub Repo</span>
                </a>
              ) : (
                <span className="ds-mono ds-slot-note">GitHub Link: Editable slot</span>
              )}
              <button
                type="button"
                className="ds-btn ds-btn-ghost ds-btn-sm"
                onClick={() => setDrawerOpen(false)}
              >
                <ShieldCheck size={14} />
                <span>Close</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
