/* Google Analytics 4 for the portfolio.
   ─────────────────────────────────────────────────────────────────
   The tag is never in index.html. It is built here, and only when the
   build is a production one AND the visitor has allowed analytics. A
   local production preview stays quiet unless the URL carries ?ga=1,
   so the setup can be checked without sending hits by accident.

   One delegated click listener reads `data-ga` from the nearest element,
   so every tracked control sends exactly one event, including the
   Contact keyboard shortcuts (they call .click() on the same anchor).

   No personal data goes out: no user id, no form text, and the page
   location drops the query string and the #hash. */

const MEASUREMENT_ID = import.meta.env.VITE_GA_MEASUREMENT_ID?.trim() || 'G-MXDDPEMK7H';
const CONSENT_KEY = 'suj_portfolio_consent';
const CONSENT_VERSION = 1;
const CONSENT_COOKIE_NAMES = ['_ga', `_ga_${MEASUREMENT_ID.replace('G-', '')}`];

/* The consent card talks to this module through these two window events. */
export const CONSENT_EVENT = 'suj-analytics-consent';
export const OPEN_EVENT = 'suj-analytics-open';

let started = false;
let scriptAdded = false;
let allowed = false;
let pageViewSent = false;
const seenClicks = new WeakSet();

/* Maps a `data-ga` value to the GA4 event name. */
const EVENT_BY_ATTR = {
  resume: 'resume_download',
  contact: 'contact_click',
  linkedin: 'linkedin_click',
  github: 'github_click',
  live_site: 'live_site_click',
};

const isLocalHost = () => {
  if (typeof window === 'undefined') return true;
  const host = window.location.hostname;
  return (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '::1' ||
    host === '[::1]' ||
    host === '0.0.0.0' ||
    host.endsWith('.local')
  );
};

/* A local production preview may opt in with ?ga=1, for checking only. */
const localOptIn = () => {
  try {
    return new URLSearchParams(window.location.search).get('ga') === '1';
  } catch {
    return false;
  }
};

export function getConsent() {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(CONSENT_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw);
    if (!saved || saved.v !== CONSENT_VERSION) return null;
    if (saved.value !== 'granted' && saved.value !== 'denied') return null;
    return saved.value;
  } catch {
    /* Private mode or blocked storage: treat it as "no choice yet". */
    return null;
  }
}

const canRun = () =>
  Boolean(import.meta.env.PROD) &&
  /^G-[A-Z0-9]+$/.test(MEASUREMENT_ID) &&
  getConsent() === 'granted' &&
  (!isLocalHost() || localOptIn());

/* ── Tag loading ─────────────────────────────────────── */

function sendPageView() {
  if (pageViewSent) return;
  pageViewSent = true;
  window.gtag('event', 'page_view', {
    page_title: document.title,
    page_location: `${window.location.origin}${window.location.pathname}`,
    page_path: window.location.pathname,
  });
}

function startAnalytics() {
  if (!canRun()) return;

  /* Allowed again after a withdrawal: the tag is already on the page,
     so only the switch and the consent update are needed. */
  if (scriptAdded) {
    allowed = true;
    window[`ga-disable-${MEASUREMENT_ID}`] = false;
    window.gtag('consent', 'update', { analytics_storage: 'granted' });
    return;
  }

  scriptAdded = true;
  allowed = true;
  window[`ga-disable-${MEASUREMENT_ID}`] = false;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    window.dataLayer.push(arguments);
  };

  /* Consent Mode v2: everything denied first, analytics allowed second. */
  window.gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied',
  });
  window.gtag('consent', 'update', { analytics_storage: 'granted' });
  window.gtag('js', new Date());
  window.gtag('config', MEASUREMENT_ID, {
    send_page_view: false, // this page sends its own, once
    page_location: `${window.location.origin}${window.location.pathname}`,
    page_referrer: '',
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    anonymize_ip: true,
    cookie_flags: 'SameSite=Lax;Secure',
  });

  const tag = document.createElement('script');
  tag.async = true;
  tag.src = `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`;
  tag.referrerPolicy = 'no-referrer-when-downgrade';
  document.head.appendChild(tag);

  sendPageView();
}

/* Withdrawal. The tag cannot be unloaded, so it is disabled and its
   cookies are removed, and consent storage goes back to denied. */
function stopAnalytics() {
  allowed = false;
  window[`ga-disable-${MEASUREMENT_ID}`] = true;
  if (typeof window.gtag === 'function') {
    window.gtag('consent', 'update', {
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: 'denied',
    });
  }
  const { hostname } = window.location;
  const domains = ['', hostname, `.${hostname}`, `.${hostname.split('.').slice(-2).join('.')}`];
  CONSENT_COOKIE_NAMES.forEach((name) => {
    domains.forEach((domain) => {
      document.cookie = `${name}=; Max-Age=0; path=/${domain ? `; domain=${domain}` : ''}`;
    });
  });
}

/* ── Consent ─────────────────────────────────────────── */

export function setConsent(value) {
  const granted = value === 'granted';
  try {
    window.localStorage.setItem(
      CONSENT_KEY,
      JSON.stringify({ v: CONSENT_VERSION, value: granted ? 'granted' : 'denied', ts: Date.now() }),
    );
  } catch {
    /* Nothing to save; the choice still applies to this page view. */
  }
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: { value: granted ? 'granted' : 'denied' } }));
  if (granted) startAnalytics();
  else stopAnalytics();
}

/* Opens the consent card again, from the Contact hint line. */
export function openConsentPanel() {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent(OPEN_EVENT));
}

/* ── Events ──────────────────────────────────────────── */

export function track(name, params = {}) {
  if (!scriptAdded || !allowed || typeof window.gtag !== 'function') return;
  const clean = {};
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') clean[key] = value;
  });
  window.gtag('event', name, clean);
}

function onClick(event) {
  if (!scriptAdded || !allowed) return;
  const target = event.target;
  if (!(target instanceof Element)) return;
  const el = target.closest('[data-ga]');
  if (!el) return;
  const name = EVENT_BY_ATTR[el.dataset.ga];
  if (!name) return;
  /* One native click, one event: React and the browser cannot double it. */
  if (seenClicks.has(event)) return;
  seenClicks.add(event);
  track(name, {
    channel: el.dataset.gaChannel,
    location: el.dataset.gaLocation,
    project_id: el.dataset.gaProject,
  });
}

export function initAnalytics() {
  if (started) return;
  started = true;
  document.addEventListener('click', onClick, true);
  startAnalytics();
}
