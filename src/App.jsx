import React, { useEffect, useMemo, useState } from 'react';
import './App.css';
import EditMode from './EditMode.jsx';

const PROJECT_IMAGES = [
  '/images/work-1.jpg',
  '/images/work-2.jpg',
  '/images/work-3.jpg',
  '/images/work-4.jpg',
  '/images/work-5.jpg',
  '/images/work-6.jpg',
];

const FALLBACK = {
  hero: {
    title: 'Scale models that make a design decision easy to see',
    subtitle:
      'We build precision architectural models for architects, developers and institutions in Delhi.',
  },
  stats: [
    { num: '20+', label: 'Years building models' },
    { num: '500+', label: 'Projects delivered' },
    { num: '8', label: 'Sectors served' },
  ],
  services: [],
  portfolio: [],
  process: [],
  contact: { address: 'Delhi, India', email: 'scalemodelstudio.in@gmail.com', phone: '' },
};

const PAGE_TITLES = {
  home: 'Scale Model Studio — Architecture Made Tangible',
  portfolio: 'Selected Work — Scale Model Studio',
  shop: 'Services — Scale Model Studio',
  contact: 'Contact — Scale Model Studio',
  cart: 'Inquiry List — Scale Model Studio',
};

const NAV = [
  { key: 'portfolio', label: 'Work' },
  { key: 'shop', label: 'Services' },
  { key: 'about', label: 'About' },
  { key: 'contact', label: 'Contact' },
];

function Arrow({ size = 14 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <path d="M4 12h15M13 5l7 7-7 7" />
    </svg>
  );
}

function LogoMark({ size = 30 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.15"
      aria-hidden="true"
      className="logo-mark"
    >
      <rect x="0.6" y="0.6" width="30.8" height="30.8" />
      <rect x="6.7" y="6.7" width="18.6" height="18.6" />
    </svg>
  );
}

function Logo({ size = 30 }) {
  return (
    <span className="logo">
      <LogoMark size={size} />
      <span className="logo-word">Scale Model Studio</span>
    </span>
  );
}

function Header({ page, go, inquiryCount, transparent, menuOpen, setMenuOpen }) {
  return (
    <header
      className={`site-header ${transparent ? 'is-transparent' : 'is-solid'} ${
        menuOpen ? 'menu-open' : ''
      }`}
    >
      <div className="wrap header-inner">
        <button className="logo-button" onClick={() => go('home')} aria-label="Scale Model Studio — home">
          <Logo />
        </button>

        <nav className="header-nav" aria-label="Main">
          {NAV.map(({ key, label }) => {
            const isCurrent = key === page || (key === 'about' && false);
            return (
              <button
                key={key}
                className={`nav-link ${isCurrent ? 'is-current' : ''}`}
                onClick={() => (key === 'about' ? go('home', 'studio') : go(key))}
                aria-current={isCurrent ? 'page' : undefined}
              >
                {label}
              </button>
            );
          })}
        </nav>

        <div className="header-actions">
          <button
            className={`inquiry-link ${page === 'cart' ? 'is-current' : ''}`}
            onClick={() => go('cart')}
            aria-label={`Inquiry list, ${inquiryCount} items`}
          >
            Inquiry <span className="inquiry-count">({inquiryCount})</span>
          </button>
          <button
            className="menu-toggle"
            onClick={() => setMenuOpen((v) => !v)}
            aria-expanded={menuOpen}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          >
            {menuOpen ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                <path d="M5 5l14 14M19 5L5 19" />
              </svg>
            ) : (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
                <path d="M3 7h18M3 17h18" />
              </svg>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}

function MobileMenu({ go, contact, inquiryCount, onClose }) {
  return (
    <div className="mobile-menu" role="dialog" aria-modal="true" aria-label="Menu">
      <nav className="mobile-nav" aria-label="Mobile">
        {NAV.map(({ key, label }, i) => (
          <button
            key={key}
            onClick={() => {
              if (key === 'about') go('home', 'studio');
              else go(key);
              onClose();
            }}
          >
            <span>{label}</span>
            <span className="menu-index">{String(i + 1).padStart(2, '0')}</span>
          </button>
        ))}
        <button
          onClick={() => {
            go('cart');
            onClose();
          }}
        >
          <span>Inquiry</span>
          <span className="menu-index">({inquiryCount})</span>
        </button>
      </nav>

      <div className="menu-foot">
        <a href={`mailto:${contact.email}`}>{contact.email}</a>
        {contact.phone && <a href={`tel:${contact.phone}`}>{contact.phone}</a>}
        <span>{contact.address}</span>
      </div>
    </div>
  );
}

function WorkCard({ item, featured, side, onOpen, action }) {
  return (
    <button
      className={`work-card ${featured ? 'is-featured' : ''} ${side ? 'is-side' : ''}`}
      onClick={onOpen}
      aria-label={`${item.title} — ${item.category}. ${action}`}
      data-reveal
    >
      <img src={item.image} alt={`${item.title} — architectural scale model`} loading="lazy" />
      <span className="work-scrim" aria-hidden="true" />
      <span className="work-caption">
        <span className="work-name">{item.title}</span>
        <span className="work-meta">
          {item.category} <span aria-hidden="true">·</span> {item.scale}
        </span>
      </span>
      <span className="work-hover" aria-hidden="true">
        <span className="work-hover-label">
          {action} <Arrow size={12} />
        </span>
      </span>
    </button>
  );
}

function PageHero({ eyebrow, title, lead }) {
  return (
    <section className="page-hero">
      <div className="wrap page-hero-grid">
        <div data-reveal>
          <span className="eyebrow">{eyebrow}</span>
          <h1 className="page-title">{title}</h1>
        </div>
        <p className="page-lead" data-reveal style={{ '--d': '100ms' }}>
          {lead}
        </p>
      </div>
    </section>
  );
}

function CtaSection({ go }) {
  return (
    <section className="cta-section">
      <div className="wrap cta-grid">
        <h2 className="cta-title" data-reveal>
          Let’s build
          <br />
          something precise.
        </h2>
        <div className="cta-side" data-reveal style={{ '--d': '120ms' }}>
          <p>Tell us about your project and we will respond within 24 hours.</p>
          <button className="btn-outline" onClick={() => go('contact')}>
            Start a conversation
          </button>
        </div>
      </div>
    </section>
  );
}

function MiniCta({ go }) {
  return (
    <section className="mini-cta">
      <div className="wrap mini-cta-inner">
        <h2>Have a project in mind?</h2>
        <button className="btn-outline" onClick={() => go('contact')}>
          Start a conversation
        </button>
      </div>
    </section>
  );
}

function Footer({ go }) {
  return (
    <footer className="site-footer">
      <div className="wrap footer-inner">
        <div className="footer-grid">
          <div className="footer-brand">
            <button className="footer-logo" onClick={() => go('home')} aria-label="Scale Model Studio — home">
              <Logo size={34} />
            </button>
            <p className="footer-tag">
              Architectural scale models crafted with intention.
              <br />
              Delhi / NCR, India.
            </p>
          </div>

          <nav className="footer-nav" aria-label="Footer">
            {NAV.map(({ key, label }) => (
              <button
                key={key}
                onClick={() => (key === 'about' ? go('home', 'studio') : go(key))}
              >
                {label}
              </button>
            ))}
          </nav>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} Scale Model Studio. All rights reserved.</span>
          <span className="footer-motto">Every millimetre is a decision.</span>
        </div>
      </div>
    </footer>
  );
}

export default function App() {
  const [content, setContent] = useState(FALLBACK);
  const [loaded, setLoaded] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [page, setPage] = useState('home');
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [filter, setFilter] = useState('All');
  const [inquiry, setInquiry] = useState([]);
  const [formSent, setFormSent] = useState(false);

  const isEditMode =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('edit') === 'scalemodel';

  useEffect(() => {
    fetch('/content.json')
      .then((r) => r.json())
      .then((data) => {
        setContent(data);
        setLoaded(true);
      })
      .catch(() => {
        setLoaded(true);
        setLoadFailed(true);
      });
  }, []);

  useEffect(() => {
    document.title = PAGE_TITLES[page] || PAGE_TITLES.home;
  }, [page]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  useEffect(() => {
    const els = Array.from(document.querySelectorAll('[data-reveal]'));
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || !('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('is-in'));
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [page, loaded, filter]);

  const go = (next, anchor) => {
    setPage(next);
    setMenuOpen(false);
    if (anchor) {
      setTimeout(() => {
        const el = document.getElementById(anchor);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        else window.scrollTo({ top: 0, behavior: 'auto' });
      }, 80);
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const addToInquiry = (service) => {
    setInquiry((prev) =>
      prev.some((item) => item.name === service.name) ? prev : [...prev, service]
    );
  };

  const removeFromInquiry = (name) => {
    setInquiry((prev) => prev.filter((item) => item.name !== name));
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    const fd = new FormData(form);
    const name = fd.get('name') || '';
    const senderEmail = fd.get('email') || '';
    const type = fd.get('type') || '';
    const scale = fd.get('scale') || '';
    const message = fd.get('message') || '';
    const subject = `Project enquiry — ${name}`;
    const body = [
      `Name: ${name}`,
      `Email: ${senderEmail}`,
      `Project type: ${type}`,
      `Approximate scale: ${scale}`,
      ...(inquiry.length
        ? [`Services of interest: ${inquiry.map((item) => item.name).join(', ')}`, '']
        : []),
      'Project details:',
      message,
    ].join('\n');
    window.location.href = `mailto:${content.contact.email}?subject=${encodeURIComponent(
      subject
    )}&body=${encodeURIComponent(body)}`;
    form.reset();
    setFormSent(true);
    setTimeout(() => setFormSent(false), 6000);
  };

  const withImages = useMemo(
    () =>
      content.portfolio.map((project, i) => ({
        ...project,
        image: PROJECT_IMAGES[i % PROJECT_IMAGES.length],
      })),
    [content.portfolio]
  );

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(content.portfolio.map((p) => p.category)))],
    [content.portfolio]
  );

  const filteredPortfolio =
    filter === 'All' ? withImages : withImages.filter((p) => p.category === filter);

  const phoneDigits = String(content.contact.phone || '').replace(/\D/g, '');
  const whatsapp = phoneDigits
    ? `https://wa.me/${phoneDigits.length === 10 ? `91${phoneDigits}` : phoneDigits}`
    : '';

  const studioLead = `${String(content.hero.title || '')
    .trim()
    .replace(/[.!?]$/, '')}. We work with architects, developers and institutions across Delhi — translating drawings into physical models that communicate with precision, from material selection to final finish.`;

  if (isEditMode) {
    if (!loaded) {
      return (
        <div style={{ padding: '3rem', fontFamily: "'DM Sans', sans-serif", color: '#0A0A0A' }}>
          Loading your current content…
        </div>
      );
    }
    if (loadFailed) {
      return (
        <div
          style={{
            padding: '3rem',
            fontFamily: "'DM Sans', sans-serif",
            color: '#0A0A0A',
            maxWidth: 520,
          }}
        >
          <strong>Couldn't load your current content.</strong>
          <p>
            Don't copy or publish anything from an edit page in this state — it would overwrite your
            real content with blank data. Refresh the page and try again. If this keeps happening,
            tell Claude.
          </p>
        </div>
      );
    }
    return <EditMode initialContent={content} />;
  }

  const transparentHeader = page === 'home' && !scrolled && !menuOpen;

  return (
    <div className="app">
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <Header
        page={page}
        go={go}
        inquiryCount={inquiry.length}
        transparent={transparentHeader}
        menuOpen={menuOpen}
        setMenuOpen={setMenuOpen}
      />

      {menuOpen && (
        <MobileMenu
          go={go}
          contact={content.contact}
          inquiryCount={inquiry.length}
          onClose={() => setMenuOpen(false)}
        />
      )}

      <main id="main">
        {page === 'home' && (
          <>
            <section className="hero">
              <img
                className="hero-img"
                src="/images/hero.jpg"
                alt="Hands assembling a detailed architectural scale model in a Delhi studio"
                fetchPriority="high"
              />
              <div className="hero-overlay" aria-hidden="true" />
              <div className="wrap hero-inner">
                <div className="hero-copy">
                  <h1 className="hero-title">
                    <span>Architecture</span>
                    <span>Made Tangible.</span>
                  </h1>
                  <p className="hero-sub">{content.hero.subtitle}</p>
                  <button className="hero-link" onClick={() => go('portfolio')}>
                    View our work <Arrow />
                  </button>
                </div>
              </div>
            </section>

            <section className="statement" id="studio">
              <div className="wrap statement-grid">
                <div data-reveal>
                  <blockquote className="statement-quote">
                    &ldquo;Every millimetre is a decision.&rdquo;
                  </blockquote>
                  <p className="statement-copy">{studioLead}</p>
                  <ul className="studio-stats">
                    {content.stats.map((stat, i) => (
                      <li key={i}>
                        <span className="stat-num">{stat.num}</span>
                        <span className="stat-label">{stat.label}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <figure className="statement-figure" data-reveal style={{ '--d': '120ms' }}>
                  <img
                    src="/images/craft-detail.jpg"
                    alt="Close-up of pale basswood grain used in architectural model making"
                    loading="lazy"
                  />
                </figure>
              </div>
            </section>

            {withImages.length > 0 && (
              <section className="work-section" id="work">
                <div className="wrap">
                  <div className="work-head">
                    <h2 data-reveal>Selected Work</h2>
                    <button className="upper-link" onClick={() => go('portfolio')} data-reveal>
                      All projects <Arrow size={13} />
                    </button>
                  </div>

                  <div className="work-mosaic">
                    {withImages.slice(0, 5).map((project, i) => (
                      <WorkCard
                        key={`${project.title}-${i}`}
                        item={project}
                        featured={i === 0}
                        side={i === 1}
                        onOpen={() => go('portfolio')}
                        action="View project"
                      />
                    ))}
                  </div>
                </div>
              </section>
            )}

            {content.process.length > 0 && (
              <section className="process-section">
                <div className="wrap">
                  <h2 data-reveal>How We Work</h2>
                  <div className="process-grid">
                    {content.process.map((step, i) => (
                      <div
                        className="process-cell"
                        key={`${step.step}-${i}`}
                        data-reveal
                        style={{ '--d': `${i * 70}ms` }}
                      >
                        <span className="process-num">{step.step}</span>
                        <div className="process-body">
                          <h3>{step.title}</h3>
                          <p>{step.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            )}

            <CtaSection go={go} />
          </>
        )}

        {page === 'portfolio' && (
          <>
            <PageHero
              eyebrow="Selected Work"
              title="The work."
              lead="A selection of recent commissions — residential, commercial and institutional models, each built to the client’s drawings and finished for presentation."
            />

            <section className="collection">
              <div className="wrap">
                <div className="filters" role="group" aria-label="Filter projects">
                  {categories.map((category) => (
                    <button
                      key={category}
                      className={`filter ${filter === category ? 'is-active' : ''}`}
                      onClick={() => setFilter(category)}
                      aria-pressed={filter === category}
                    >
                      {category}
                    </button>
                  ))}
                </div>

                {filteredPortfolio.length === 0 ? (
                  <p className="empty-state">No projects in this category yet.</p>
                ) : (
                  <div className="project-grid">
                    {filteredPortfolio.map((project, i) => (
                      <WorkCard
                        key={`${project.title}-${i}`}
                        item={project}
                        onOpen={() => go('contact')}
                        action="Enquire"
                      />
                    ))}
                  </div>
                )}
              </div>
            </section>

            <MiniCta go={go} />
          </>
        )}

        {page === 'shop' && (
          <>
            <PageHero
              eyebrow="What We Do"
              title="Built to brief."
              lead="Every model we make is a bespoke commission. We work directly with architects, developers and planners to translate drawings into physical objects that communicate with precision."
            />

            <section className="services">
              <div className="wrap">
                <div className="services-list">
                  {content.services.map((service, i) => {
                    const added = inquiry.some((item) => item.name === service.name);
                    return (
                      <article
                        className="service-row"
                        key={`${service.name}-${i}`}
                        data-reveal
                        style={{ '--d': `${i * 60}ms` }}
                      >
                        <span className="service-num">{String(i + 1).padStart(2, '0')}</span>
                        <div className="service-main">
                          <h3>{service.name}</h3>
                          <p>{service.desc}</p>
                        </div>
                        <div className="service-meta">
                          <div>
                            <span className="meta-label">Timeline</span>
                            <span className="meta-val">{service.time}</span>
                          </div>
                          <div>
                            <span className="meta-label">Starting at</span>
                            <span className="meta-val">{service.price}</span>
                          </div>
                        </div>
                        <button
                          className={`add-link ${added ? 'is-added' : ''}`}
                          onClick={() => addToInquiry(service)}
                          disabled={added}
                        >
                          {added ? 'In inquiry' : 'Add to inquiry'}
                          {!added && <Arrow size={13} />}
                        </button>
                      </article>
                    );
                  })}
                </div>

                {content.services.length === 0 && (
                  <p className="empty-state">Services are being updated — please check back shortly.</p>
                )}

                <p className="shop-note">Prices exclude GST · final quote follows a drawing review</p>
              </div>
            </section>

            <MiniCta go={go} />
          </>
        )}

        {page === 'contact' && (
          <>
            <PageHero
              eyebrow="Contact"
              title="Tell us what you’re building."
              lead="Send the scale, timeline and any drawings you already have. If the model is for a presentation or approval, tell us the date — we plan backwards from it."
            />

            <section className="contact-section">
              <div className="wrap contact-grid">
                <form className="contact-form" onSubmit={handleFormSubmit} data-reveal>
                  {formSent && (
                    <p className="form-note">
                      Email client opened — complete your message and send it.
                    </p>
                  )}

                  {inquiry.length > 0 && (
                    <p className="form-note">
                      Included in this inquiry: {inquiry.map((item) => item.name).join(' · ')}
                    </p>
                  )}

                  <div className="form-row">
                    <label className="field">
                      <span>Your name</span>
                      <input name="name" type="text" required autoComplete="name" />
                    </label>
                    <label className="field">
                      <span>Email</span>
                      <input name="email" type="email" required autoComplete="email" />
                    </label>
                  </div>

                  <div className="form-row">
                    <label className="field">
                      <span>Project type</span>
                      <select name="type" defaultValue="Residential">
                        <option>Residential</option>
                        <option>Commercial</option>
                        <option>Mixed-use</option>
                        <option>Institutional</option>
                        <option>Masterplan</option>
                        <option>Other</option>
                      </select>
                    </label>
                    <label className="field">
                      <span>Approximate scale</span>
                      <select name="scale" defaultValue="1:100">
                        <option>1:50</option>
                        <option>1:100</option>
                        <option>1:200</option>
                        <option>1:500</option>
                        <option>Not sure yet</option>
                      </select>
                    </label>
                  </div>

                  <label className="field">
                    <span>Tell us about your project</span>
                    <textarea
                      name="message"
                      required
                      placeholder="Building type, deadline, drawings available…"
                    />
                  </label>

                  <button type="submit" className="btn-solid">
                    Send inquiry <Arrow />
                  </button>
                </form>

                <aside className="contact-details" data-reveal style={{ '--d': '120ms' }}>
                  <div className="detail-block">
                    <span className="meta-label">Studio</span>
                    <p className="detail-value">{content.contact.address}</p>
                  </div>
                  <div className="detail-block">
                    <span className="meta-label">Email</span>
                    <a className="detail-value" href={`mailto:${content.contact.email}`}>
                      {content.contact.email}
                    </a>
                  </div>
                  {content.contact.phone && (
                    <div className="detail-block">
                      <span className="meta-label">Phone</span>
                      <a className="detail-value" href={`tel:${content.contact.phone}`}>
                        {content.contact.phone}
                      </a>
                    </div>
                  )}

                  {whatsapp && (
                    <a className="wa-link" href={whatsapp} target="_blank" rel="noreferrer">
                      Message on WhatsApp <Arrow />
                    </a>
                  )}

                  <p className="contact-note">
                    Drawings are treated confidentially. NDAs available on request.
                  </p>
                </aside>
              </div>
            </section>
          </>
        )}

        {page === 'cart' && (
          <>
            <PageHero
              eyebrow="Inquiry"
              title="Your list."
              lead="Services you’ve shortlisted. Send the list with your project details and we’ll reply with a quote."
            />

            <section className="cart-section">
              <div className="wrap">
                {inquiry.length === 0 ? (
                  <div className="cart-empty" data-reveal>
                    <p>No services added yet.</p>
                    <button className="btn-outline" onClick={() => go('shop')}>
                      Browse services <Arrow />
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="cart-list" data-reveal>
                      {inquiry.map((item) => (
                        <div className="cart-item" key={item.name}>
                          <span>{item.name}</span>
                          <button onClick={() => removeFromInquiry(item.name)}>Remove</button>
                        </div>
                      ))}
                    </div>
                    <div className="cart-actions" data-reveal>
                      <button className="btn-solid" onClick={() => go('contact')}>
                        Complete inquiry <Arrow />
                      </button>
                      <button className="upper-link" onClick={() => go('shop')}>
                        Add more
                      </button>
                    </div>
                  </>
                )}
              </div>
            </section>
          </>
        )}
      </main>

      <Footer go={go} />
    </div>
  );
}
