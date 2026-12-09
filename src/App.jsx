import React, { useEffect, useId, useMemo, useState } from 'react';
import './App.css';
import EditMode from './EditMode.jsx';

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

/* ------------------------------------------------------------------
   Axonometric model renderer — every visual is drawn, not photographed
   ------------------------------------------------------------------ */

const ISO = 0.8660254;

function iso(x, y, z) {
  return [(x - y) * ISO, (x + y) * 0.5 - z];
}

function poly(points) {
  return points.map(([x, y]) => `${x.toFixed(3)},${y.toFixed(3)}`).join(' ');
}

const PRESETS = {
  hero: [
    { x: 0, y: 0, w: 5.5, d: 4.5, h: 4.2 },
    { x: 5.5, y: 0, w: 4, d: 4.5, h: 10.5 },
    { x: 9.5, y: 0, w: 3, d: 4.5, h: 3.4 },
    { x: 0, y: 4.5, w: 5.5, d: 4, h: 2.4 },
    { x: 5.5, y: 4.5, w: 4, d: 4, h: 6.2 },
    { x: 9.5, y: 4.5, w: 3, d: 4, h: 1.8 },
    { x: 0, y: 8.5, w: 5.5, d: 2, h: 0.8 },
    { x: 5.5, y: 8.5, w: 7, d: 2, h: 1.1 },
  ],
  residential: [
    { x: 0, y: 0, w: 5.5, d: 1.8, h: 1.5 },
    { x: 0, y: 1.8, w: 1.8, d: 3.4, h: 1.5 },
    { x: 3.7, y: 1.8, w: 1.8, d: 3.4, h: 1.9 },
    { x: 0, y: 5.2, w: 5.5, d: 1.8, h: 2.4 },
    { x: 1.8, y: 1.8, w: 1.9, d: 3.4, h: 0.5 },
  ],
  commercial: [
    { x: 0, y: 0, w: 6.5, d: 5, h: 1.2 },
    { x: 1.4, y: 0.9, w: 3.7, d: 3.2, h: 8.5 },
    { x: 2.6, y: 1.9, w: 1.3, d: 1.2, h: 10.5 },
    { x: 0.4, y: 4.2, w: 2.6, d: 1.4, h: 2.2 },
  ],
  mixed: [
    { x: 0, y: 0, w: 7.5, d: 4.5, h: 2.6 },
    { x: 1, y: 1, w: 5.5, d: 2.5, h: 3.6 },
    { x: 6.5, y: 0.8, w: 2, d: 2.4, h: 6.5 },
    { x: 0, y: 4.5, w: 4.5, d: 2, h: 2 },
  ],
  institutional: [
    { x: 0, y: 0, w: 9, d: 2.6, h: 2.2 },
    { x: 1.2, y: 2.6, w: 6.6, d: 1.8, h: 1.8 },
    { x: 0, y: 4.4, w: 3.6, d: 1.8, h: 1.3 },
    { x: 5.4, y: 4.4, w: 3.6, d: 1.8, h: 1.3 },
    { x: 3.6, y: 1.1, w: 1.8, d: 1.5, h: 3.6 },
    { x: 0, y: 6.2, w: 9, d: 0.8, h: 0.4 },
  ],
  hospitality: [
    { x: 0, y: 0, w: 3, d: 3, h: 4.6 },
    { x: 3, y: 0, w: 5, d: 3, h: 1.4 },
    { x: 3, y: 3, w: 5, d: 2.4, h: 2 },
    { x: 0, y: 3, w: 3, d: 2.4, h: 1.2 },
  ],
  masterplan: [
    { x: 0, y: 0, w: 2.6, d: 2.2, h: 1.4 },
    { x: 3, y: 0, w: 2.2, d: 2.2, h: 2.2 },
    { x: 5.6, y: 0, w: 2.8, d: 2.2, h: 1 },
    { x: 8.8, y: 0, w: 2, d: 2.2, h: 3.2 },
    { x: 0, y: 2.6, w: 2.6, d: 2, h: 2.6 },
    { x: 3, y: 2.4, w: 2.2, d: 2.4, h: 1.2 },
    { x: 5.6, y: 2.6, w: 2.8, d: 2, h: 3.8 },
    { x: 8.8, y: 2.4, w: 2, d: 2.4, h: 1.6 },
    { x: 0, y: 5, w: 2.6, d: 2.2, h: 1.2 },
    { x: 3, y: 5.2, w: 2.2, d: 2, h: 3 },
    { x: 5.6, y: 5, w: 2.8, d: 2.2, h: 1.8 },
    { x: 8.8, y: 5.2, w: 2, d: 2, h: 2.4 },
  ],
};

function presetFor(project, index) {
  const t = `${project.title || ''} ${project.category || ''}`.toLowerCase();
  if (t.includes('mall')) return PRESETS.mixed;
  if (t.includes('mixed')) return PRESETS.masterplan;
  if (t.includes('hospital') || t.includes('hotel')) return PRESETS.hospitality;
  if (t.includes('institut') || t.includes('school') || t.includes('campus')) return PRESETS.institutional;
  if (t.includes('office') || t.includes('corporate') || t.includes('commercial')) return PRESETS.commercial;
  if (t.includes('apartment') || t.includes('residential') || t.includes('home')) return PRESETS.residential;
  return [PRESETS.residential, PRESETS.commercial, PRESETS.institutional, PRESETS.mixed][
    index % 4
  ];
}

function ModelArt({ blocks, label, className = '' }) {
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9_-]/g, '');
  const shadowId = `shadow-${uid}`;

  const pad = 1.7;
  const minX = Math.min(...blocks.map((b) => b.x)) - pad;
  const maxX = Math.max(...blocks.map((b) => b.x + b.w)) + pad;
  const minY = Math.min(...blocks.map((b) => b.y)) - pad;
  const maxY = Math.max(...blocks.map((b) => b.y + b.d)) + pad;

  const bounds = [
    iso(minX, minY, 0),
    iso(maxX, minY, 0),
    iso(minX, maxY, 0),
    iso(maxX, maxY, 0),
    ...blocks.flatMap((b) => [
      iso(b.x, b.y, b.h),
      iso(b.x + b.w, b.y, b.h),
      iso(b.x, b.y + b.d, b.h),
      iso(b.x + b.w, b.y + b.d, b.h),
    ]),
  ];
  const bx = bounds.map((p) => p[0]);
  const by = bounds.map((p) => p[1]);
  const minPX = Math.min(...bx);
  const maxPX = Math.max(...bx);
  const minPY = Math.min(...by);
  const maxPY = Math.max(...by);
  const k = Math.min((640 - 72) / (maxPX - minPX), (520 - 64) / (maxPY - minPY));
  const tx = 320 - ((minPX + maxPX) / 2) * k;
  const ty = 270 - ((minPY + maxPY) / 2) * k;

  const gridLines = [];
  const g0 = Math.floor(minX) - 3;
  const g1 = Math.ceil(maxX) + 3;
  const h0 = Math.floor(minY) - 3;
  const h1 = Math.ceil(maxY) + 3;
  for (let i = g0; i <= g1; i += 1) {
    gridLines.push([
      iso(i, h0, -0.92),
      iso(i, h1, -0.92),
    ]);
  }
  for (let j = h0; j <= h1; j += 1) {
    gridLines.push([
      iso(g0, j, -0.92),
      iso(g1, j, -0.92),
    ]);
  }

  const order = [...blocks].sort((a, b) => a.x + a.y - (b.x + b.y));

  return (
    <svg
      viewBox="0 0 640 520"
      className={className}
      role="img"
      aria-label={label || 'Axonometric architectural model'}
    >
      <defs>
        <filter id={shadowId} x="-30%" y="-30%" width="160%" height="160%">
          <feGaussianBlur stdDeviation="0.75" />
        </filter>
      </defs>

      <g transform={`translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${k.toFixed(3)})`}>
        {gridLines.map((line, i) => (
          <line
            key={`g-${i}`}
            x1={line[0][0]}
            y1={line[0][1]}
            x2={line[1][0]}
            y2={line[1][1]}
            stroke="rgba(243,238,225,0.05)"
            strokeWidth="0.03"
          />
        ))}

        <ellipse
          cx={iso((minX + maxX) / 2, (minY + maxY) / 2, -1.1)[0]}
          cy={iso((minX + maxX) / 2, (minY + maxY) / 2, -1.1)[1]}
          rx={(maxX - minX + maxY - minY) * 0.42}
          ry={(maxX - minX + maxY - minY) * 0.16}
          fill="rgba(0,0,0,0.62)"
          filter={`url(#${shadowId})`}
        />

        {/* plinth */}
        <polygon
          points={poly([
            iso(minX, minY, -0.9),
            iso(maxX, minY, -0.9),
            iso(maxX, maxY, -0.9),
            iso(minX, maxY, -0.9),
          ])}
          fill="#141610"
        />
        <polygon
          points={poly([
            iso(maxX, minY, 0),
            iso(maxX, maxY, 0),
            iso(maxX, maxY, -0.9),
            iso(maxX, minY, -0.9),
          ])}
          fill="#181a14"
          stroke="rgba(201,154,91,0.16)"
          strokeWidth="0.04"
        />
        <polygon
          points={poly([
            iso(minX, maxY, 0),
            iso(maxX, maxY, 0),
            iso(maxX, maxY, -0.9),
            iso(minX, maxY, -0.9),
          ])}
          fill="#1d2018"
          stroke="rgba(201,154,91,0.16)"
          strokeWidth="0.04"
        />
        <polygon
          points={poly([
            iso(minX, minY, 0),
            iso(maxX, minY, 0),
            iso(maxX, maxY, 0),
            iso(minX, maxY, 0),
          ])}
          fill="#23261d"
          stroke="rgba(201,154,91,0.22)"
          strokeWidth="0.045"
        />

        {/* measuring ticks on the plinth edge */}
        {Array.from({ length: Math.max(1, Math.round(maxX - minX)) }).map((_, i) => {
          const x = Math.round(minX) + 1 + i;
          if (x >= maxX) return null;
          const a = iso(x, maxY, 0);
          const b = iso(x, maxY, -0.42);
          return (
            <line
              key={`tick-${i}`}
              x1={a[0]}
              y1={a[1]}
              x2={b[0]}
              y2={b[1]}
              stroke="rgba(201,154,91,0.35)"
              strokeWidth="0.035"
            />
          );
        })}

        {/* blocks */}
        {order.map((b, bi) => {
          const { x, y, w, d, h } = b;
          const top = [
            iso(x, y, h),
            iso(x + w, y, h),
            iso(x + w, y + d, h),
            iso(x, y + d, h),
          ];
          const east = [
            iso(x + w, y, h),
            iso(x + w, y + d, h),
            iso(x + w, y + d, 0),
            iso(x + w, y, 0),
          ];
          const south = [
            iso(x, y + d, h),
            iso(x + w, y + d, h),
            iso(x + w, y + d, 0),
            iso(x, y + d, 0),
          ];
          const slots = Math.max(2, Math.round(w * 1.6));
          return (
            <g key={`b-${bi}`}>
              <polygon points={poly(east)} fill="#1e2119" stroke="rgba(232,196,142,0.34)" strokeWidth="0.045" />
              {Array.from({ length: Math.max(1, Math.round(d * 1.2)) }).map((_, i) => {
                const f = (i + 0.5) / Math.max(1, Math.round(d * 1.2));
                const z = h * f;
                if (z < 0.6 || z > h - 0.4) return null;
                const a = iso(x + w, y, z);
                const c = iso(x + w, y + d, z);
                return (
                  <line
                    key={`e-${i}`}
                    x1={a[0]}
                    y1={a[1]}
                    x2={c[0]}
                    y2={c[1]}
                    stroke="rgba(232,196,142,0.18)"
                    strokeWidth="0.028"
                  />
                );
              })}
              <polygon points={poly(south)} fill="#2a2d22" stroke="rgba(232,196,142,0.34)" strokeWidth="0.045" />
              {Array.from({ length: slots }).map((_, i) => {
                const f = (i + 0.5) / slots;
                const a = iso(x + w * f, y + d, h * 0.14);
                const c = iso(x + w * f, y + d, h * 0.86);
                return (
                  <line
                    key={`s-${i}`}
                    x1={a[0]}
                    y1={a[1]}
                    x2={c[0]}
                    y2={c[1]}
                    stroke="rgba(232,196,142,0.27)"
                    strokeWidth="0.035"
                  />
                );
              })}
              <polygon
                points={poly(top)}
                fill="#3d4032"
                stroke="rgba(232,196,142,0.5)"
                strokeWidth="0.05"
              />
            </g>
          );
        })}
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------
   Small pieces
   ------------------------------------------------------------------ */

function Arrow({ size = 14 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <path d="M4 12h15M13 5l7 7-7 7" />
    </svg>
  );
}

function CartIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <circle cx="9" cy="21" r="1" />
      <circle cx="20" cy="21" r="1" />
      <path d="M1 1h4l2.6 13.4a2 2 0 0 0 2 1.6h9.8a2 2 0 0 0 2-1.6L23 6H6" />
    </svg>
  );
}

function ServiceIcon({ kind }) {
  if (kind === 'laser') {
    return (
      <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
        <path d="M3 21h18M6 21l6-12 6 12M12 9V3M9.5 6L12 3l2.5 3" />
      </svg>
    );
  }
  if (kind === 'compass') {
    return (
      <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
        <circle cx="12" cy="12" r="8.5" />
        <path d="M15.5 8.5l-2.6 6.4-6.4 2.6 2.6-6.4 6.4-2.6z" />
      </svg>
    );
  }
  return (
    <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
      <path d="M3 21h18M5 21V8l7-4.5L19 8v13M9 21v-6h6v6" />
    </svg>
  );
}

function SectionLabel({ index, children }) {
  return (
    <span className="eyebrow">
      <span className="num">{index}</span>
      {children}
    </span>
  );
}

function AccentTitle({ text }) {
  const words = String(text || '').trim().split(' ');
  if (words.length < 3) return <>{text}</>;
  const last = words.pop();
  return (
    <>
      {words.join(' ')} <em>{last}</em>
    </>
  );
}

/* ------------------------------------------------------------------
   App
   ------------------------------------------------------------------ */

const PAGE_TITLES = {
  home: 'Scale Model Studio — Architectural Models, Delhi',
  portfolio: 'Selected work — Scale Model Studio',
  shop: 'Commission a model — Scale Model Studio',
  contact: 'Contact — Scale Model Studio',
  cart: 'Inquiry list — Scale Model Studio',
};

export default function App() {
  const [content, setContent] = useState(FALLBACK);
  const [loaded, setLoaded] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [page, setPage] = useState('home');
  const [cartCount, setCartCount] = useState(0);
  const [formSubmitted, setFormSubmitted] = useState(false);
  const [filter, setFilter] = useState('All');
  const [menuOpen, setMenuOpen] = useState(false);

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
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [page, loaded, filter]);

  const go = (next) => {
    setPage(next);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const addToCart = () => setCartCount((c) => c + 1);

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const name = fd.get('name');
    const email = fd.get('email');
    const message = fd.get('message');
    const mailto = `mailto:${content.contact.email}?subject=Project Inquiry from ${name}&body=Name: ${name}%0DEmail: ${email}%0D%0DProject Details:%0D${message}`;
    window.location.href = mailto;
    e.target.reset();
    setFormSubmitted(true);
    setTimeout(() => setFormSubmitted(false), 4000);
  };

  if (isEditMode) {
    if (!loaded) {
      return (
        <div style={{ padding: '3rem', fontFamily: 'sans-serif', color: '#16233A' }}>
          Loading your current content…
        </div>
      );
    }
    if (loadFailed) {
      return (
        <div style={{ padding: '3rem', fontFamily: 'sans-serif', color: '#16233A', maxWidth: 500 }}>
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

  const categories = ['All', ...Array.from(new Set(content.portfolio.map((p) => p.category)))];
  const filteredPortfolio =
    filter === 'All' ? content.portfolio : content.portfolio.filter((p) => p.category === filter);
  const phoneDigits = String(content.contact.phone || '').replace(/\D/g, '');
  const whatsapp =
    phoneDigits.length === 10 ? `https://wa.me/91${phoneDigits}` : phoneDigits ? `https://wa.me/${phoneDigits}` : '';

  const navLinks = [
    ['home', 'Home'],
    ['portfolio', 'Portfolio'],
    ['shop', 'Shop'],
    ['contact', 'Contact'],
  ];

  return (
    <div className="app">
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <header className="nav">
        <div className="container nav-inner">
          <button className="brand" onClick={() => go('home')} aria-label="Scale Model Studio — home">
            <span className="brand-mark" aria-hidden="true" />
            <span>
              <span className="brand-name">Scale Model Studio</span>
              <span className="brand-sub">Architectural model makers · Delhi</span>
            </span>
          </button>

          <nav className="nav-links" aria-label="Main">
            {navLinks.map(([key, label]) => (
              <button
                key={key}
                className={`nav-link ${page === key ? 'active' : ''}`}
                onClick={() => go(key)}
                aria-current={page === key ? 'page' : undefined}
              >
                {label}
              </button>
            ))}
          </nav>

          <div className="nav-right">
            <button className="cart-btn" onClick={() => go('cart')} aria-label={`Inquiry list, ${cartCount} items`}>
              <CartIcon />
              {cartCount > 0 && <span className="cart-badge">{cartCount}</span>}
            </button>
            <button
              className="menu-btn"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            >
              {menuOpen ? (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                  <path d="M5 5l14 14M19 5L5 19" />
                </svg>
              ) : (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
                  <path d="M3 6h18M3 12h18M3 18h18" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div className="mobile-menu" role="dialog" aria-label="Menu">
          {navLinks.map(([key, label], i) => (
            <button key={key} onClick={() => go(key)}>
              {label}
              <span>{String(i + 1).padStart(2, '0')}</span>
            </button>
          ))}
          <button onClick={() => go('cart')}>
            Inquiry list
            <span>{String(cartCount).padStart(2, '0')}</span>
          </button>
          <p className="mobile-note">
            {content.contact.address}
            <br />
            {content.contact.email}
          </p>
        </div>
      )}

      <main id="main">
        {page === 'home' && (
          <>
            <section className="hero">
              <div className="container hero-inner">
                <div className="hero-copy">
                  <span className="eyebrow">Architectural model studio · Delhi</span>
                  <h1>
                    <AccentTitle text={content.hero.title} />
                  </h1>
                  <p className="hero-sub">{content.hero.subtitle}</p>
                  <div className="hero-actions">
                    <button className="btn btn-primary" onClick={() => go('portfolio')}>
                      View the work <Arrow />
                    </button>
                    <button className="btn btn-ghost" onClick={() => go('contact')}>
                      Start a project
                    </button>
                  </div>
                  <ul className="hero-meta">
                    <li>Hand-built in Delhi</li>
                    <li>Scales 1:50 – 1:500</li>
                    <li>Laser-cut · hand-finished</li>
                  </ul>
                </div>

                <div className="hero-art" data-reveal>
                  <div className="plate hero-model">
                    <span className="corner tl" />
                    <span className="corner tr" />
                    <span className="corner bl" />
                    <span className="corner br" />
                    <ModelArt
                      blocks={PRESETS.hero}
                      label="Axonometric massing model of a mixed-use development"
                      className="hero-model-svg"
                    />
                    <div className="plate-caption">
                      <span>
                        Massing study <span className="dot">·</span> axonometric
                      </span>
                      <span>1 : 100</span>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            <section className="stats">
              <div className="container stats-grid">
                {content.stats.map((s, i) => {
                  const num = String(s.num);
                  const isPlus = num.trim().endsWith('+');
                  return (
                    <div className="stat" key={i} data-reveal style={{ '--reveal-delay': `${i * 90}ms` }}>
                      <div className="stat-num">
                        {isPlus ? num.trim().slice(0, -1) : num}
                        {isPlus && <span className="plus">+</span>}
                      </div>
                      <div className="stat-label">{s.label}</div>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="section">
              <div className="container">
                <div className="section-head">
                  <div data-reveal>
                    <SectionLabel index="01">Capabilities</SectionLabel>
                    <h2 className="section-title">
                      What we <em style={{ fontStyle: 'italic', color: 'var(--brass)' }}>build</em>
                    </h2>
                  </div>
                  <p className="section-note" data-reveal>
                    Massing studies, presentation models and interactive installations — measured
                    against your drawings at every stage, and finished by hand.
                  </p>
                </div>

                <div className="cap-grid">
                  <article className="cap" data-reveal style={{ '--reveal-delay': '0ms' }}>
                    <span className="cap-index">01 / Massing</span>
                    <ServiceIcon kind="building" />
                    <h3>Custom model making</h3>
                    <p>Built from your AutoCAD, SketchUp files or a detailed brief.</p>
                  </article>
                  <article className="cap" data-reveal style={{ '--reveal-delay': '100ms' }}>
                    <span className="cap-index">02 / Fabrication</span>
                    <ServiceIcon kind="laser" />
                    <h3>Laser cutting &amp; assembly</h3>
                    <p>CO2 laser precision on every panel, hand-assembled for a clean finish.</p>
                  </article>
                  <article className="cap" data-reveal style={{ '--reveal-delay': '200ms' }}>
                    <span className="cap-index">03 / Advice</span>
                    <ServiceIcon kind="compass" />
                    <h3>Design consultation</h3>
                    <p>Guidance on scale, materials and presentation format.</p>
                  </article>
                </div>
              </div>
            </section>

            {content.portfolio.length > 0 && (
              <section className="section">
                <div className="container">
                  <div className="section-head-row">
                    <div data-reveal>
                      <SectionLabel index="02">Selected work</SectionLabel>
                      <h2 className="section-title">Recent commissions</h2>
                    </div>
                    <button className="text-link" onClick={() => go('portfolio')} data-reveal>
                      All projects <Arrow />
                    </button>
                  </div>

                  <div className="work-grid">
                    {content.portfolio.slice(0, 3).map((p, i) => (
                      <button
                        className="work-card"
                        key={`${p.title}-${i}`}
                        onClick={() => go('portfolio')}
                        data-reveal
                        style={{ '--reveal-delay': `${i * 100}ms` }}
                      >
                        <div className="work-art">
                          <ModelArt blocks={presetFor(p, i)} label={`${p.title} — scale model`} />
                        </div>
                        <div className="work-body">
                          <div className="work-meta">
                            <span>{p.category}</span>
                            <span className="scale">{p.scale}</span>
                          </div>
                          <h3>{p.title}</h3>
                          <div className="work-foot">
                            <span>Architectural model</span>
                            <span className="work-price">{p.price}</span>
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </section>
            )}

            <section className="section">
              <div className="container process-layout">
                <div className="process-intro" data-reveal>
                  <SectionLabel index="03">Process</SectionLabel>
                  <h2 className="section-title">From drawing to object</h2>
                  <p className="section-note" style={{ justifySelf: 'start' }}>
                    A fixed five-stage route. You see a proof before anything is cut, and the model
                    is checked against your drawings before it leaves the studio.
                  </p>
                </div>

                <div className="process-list">
                  {content.process.map((s, i) => (
                    <div
                      className="process-row"
                      key={`${s.step}-${i}`}
                      data-reveal
                      style={{ '--reveal-delay': `${i * 70}ms` }}
                    >
                      <div className="process-step">{s.step}</div>
                      <div>
                        <h3>{s.title}</h3>
                        <p>{s.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <section className="cta">
              <div className="container cta-inner">
                <h2 data-reveal>
                  Have <em>drawings</em> on the desk?
                </h2>
                <div data-reveal>
                  <button className="btn btn-primary" onClick={() => go('contact')}>
                    Send them over <Arrow />
                  </button>
                </div>
              </div>
            </section>
          </>
        )}

        {page === 'portfolio' && (
          <div className="page">
            <div className="container">
              <div className="page-head">
                <SectionLabel index="Work">Selected models</SectionLabel>
                <h1 className="page-title">Models on the table</h1>
                <p className="page-lead">
                  A selection of recent commissions — residential, commercial and institutional.
                  Each one is built to the client's drawings and finished for presentation.
                </p>
              </div>

              <div className="filters" role="group" aria-label="Filter projects">
                {categories.map((f) => (
                  <button
                    key={f}
                    className={`filter-btn ${filter === f ? 'active' : ''}`}
                    onClick={() => setFilter(f)}
                    aria-pressed={filter === f}
                  >
                    {f}
                  </button>
                ))}
              </div>

              {filteredPortfolio.length === 0 ? (
                <div className="empty-state">No projects in this category yet.</div>
              ) : (
                <div className="portfolio-grid">
                  {filteredPortfolio.map((p, i) => (
                    <article
                      className="work-card"
                      key={`${p.title}-${i}`}
                      data-reveal
                      style={{ '--reveal-delay': `${(i % 3) * 80}ms` }}
                    >
                      <div className="work-art">
                        <ModelArt blocks={presetFor(p, i)} label={`${p.title} — scale model`} />
                      </div>
                      <div className="work-body">
                        <div className="work-meta">
                          <span>{p.category}</span>
                          <span className="scale">{p.scale}</span>
                        </div>
                        <h3>{p.title}</h3>
                        <div className="work-foot">
                          <span>Architectural model</span>
                          <span className="work-price">{p.price}</span>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {page === 'shop' && (
          <div className="page">
            <div className="container">
              <div className="page-head">
                <SectionLabel index="Commission">Services</SectionLabel>
                <h1 className="page-title">Start with a scale</h1>
                <p className="page-lead">
                  Fixed starting points for common building types. Every commission is quoted
                  against the drawings, so the figure below is a floor, not a ceiling.
                </p>
              </div>

              <div className="shop-grid">
                {content.services.map((s, i) => (
                  <article
                    className="shop-card"
                    key={`${s.name}-${i}`}
                    data-reveal
                    style={{ '--reveal-delay': `${(i % 2) * 90}ms` }}
                  >
                    <h3>{s.name}</h3>
                    <p>{s.desc}</p>
                    <div className="shop-meta">
                      <div>
                        <span className="meta-label">Timeline</span>
                        <span className="meta-val">{s.time}</span>
                      </div>
                      <div>
                        <span className="meta-label">Starting at</span>
                        <span className="meta-price">{s.price}</span>
                      </div>
                    </div>
                    <button className="btn btn-primary btn-block" onClick={addToCart}>
                      Add to inquiry
                    </button>
                  </article>
                ))}
              </div>

              <p className="shop-note">Prices exclude GST · final quote follows drawing review</p>
            </div>
          </div>
        )}

        {page === 'contact' && (
          <div className="page">
            <div className="container contact-layout">
              <div>
                <SectionLabel index="Contact">Get in touch</SectionLabel>
                <h1 className="contact-big">Tell us what you're building.</h1>
                <p className="contact-lead">
                  Send the scale, timeline and any drawings you already have. If the model is for a
                  presentation or approval, tell us the date — we plan backwards from it.
                </p>

                <div className="contact-rows">
                  <div className="contact-row">
                    <span className="meta-label">Studio</span>
                    <span>{content.contact.address}</span>
                  </div>
                  <div className="contact-row">
                    <span className="meta-label">Email</span>
                    <a href={`mailto:${content.contact.email}`}>{content.contact.email}</a>
                  </div>
                  {content.contact.phone && (
                    <div className="contact-row">
                      <span className="meta-label">Phone</span>
                      <a href={`tel:${content.contact.phone}`}>{content.contact.phone}</a>
                    </div>
                  )}
                </div>

                {whatsapp && (
                  <a className="wa-link" href={whatsapp} target="_blank" rel="noreferrer">
                    Message on WhatsApp <Arrow />
                  </a>
                )}
              </div>

              <form className="form-card" onSubmit={handleFormSubmit} data-reveal>
                <h3>Project enquiry</h3>
                {formSubmitted && (
                  <div className="success-msg">
                    Email client opened — complete your message and send it.
                  </div>
                )}
                <div className="field">
                  <label htmlFor="name">Your name</label>
                  <input id="name" type="text" name="name" required autoComplete="name" />
                </div>
                <div className="field">
                  <label htmlFor="email">Email</label>
                  <input id="email" type="email" name="email" required autoComplete="email" />
                </div>
                <div className="field">
                  <label htmlFor="message">Project details</label>
                  <textarea
                    id="message"
                    name="message"
                    required
                    placeholder="Building type, scale, deadline, drawings available…"
                  />
                </div>
                <button type="submit" className="btn btn-primary btn-block">
                  Send inquiry <Arrow />
                </button>
                <p className="form-hint">
                  This opens your email app with the message prepared. Prefer WhatsApp? Use the link
                  on the left. Drawings privacy is respected — NDA on request.
                </p>
              </form>
            </div>
          </div>
        )}

        {page === 'cart' && (
          <div className="page">
            <div className="container">
              <div className="page-head">
                <SectionLabel index="Inquiry">Your list</SectionLabel>
                <h1 className="page-title">Inquiry list</h1>
                <p className="page-lead">
                  Services you've shortlisted. Send the list with your project details and we'll
                  reply with a quote.
                </p>
              </div>

              <div className="cart-panel" data-reveal>
                {cartCount === 0 ? (
                  <>
                    <p>No services added yet.</p>
                    <button className="btn btn-primary" onClick={() => go('shop')}>
                      Browse services <Arrow />
                    </button>
                  </>
                ) : (
                  <>
                    <p>
                      You have <strong>{cartCount}</strong> service{cartCount !== 1 ? 's' : ''} in
                      your inquiry.
                    </p>
                    <button className="btn btn-primary" onClick={() => go('contact')}>
                      Complete your inquiry <Arrow />
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="footer">
        <div className="container">
          <div className="footer-top">
            <div>
              <div className="footer-brand">
                Scale Model <em>Studio</em>
              </div>
              <p className="footer-tag">Architectural model makers · Delhi, India</p>
            </div>
            <div className="footer-col">
              <h4>Explore</h4>
              {navLinks.map(([key, label]) => (
                <button key={key} onClick={() => go(key)}>
                  {label}
                </button>
              ))}
            </div>
            <div className="footer-col">
              <h4>Contact</h4>
              <a href={`mailto:${content.contact.email}`}>{content.contact.email}</a>
              {content.contact.phone && <a href={`tel:${content.contact.phone}`}>{content.contact.phone}</a>}
              <a href={whatsapp || '#contact'} target={whatsapp ? '_blank' : undefined} rel="noreferrer">
                WhatsApp
              </a>
              <p style={{ color: 'var(--muted)', fontSize: 14 }}>{content.contact.address}</p>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© {new Date().getFullYear()} Scale Model Studio</span>
            <span>Built by hand · measured twice</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
