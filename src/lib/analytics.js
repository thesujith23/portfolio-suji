/* GA4 loads automatically in production. Local previews require ?ga=1. */
const MEASUREMENT_ID = import.meta.env.VITE_GA_MEASUREMENT_ID?.trim() || 'G-MXDDPEMK7H';

const EVENT_BY_ATTR = {
  resume: 'resume_download',
  contact: 'contact_click',
  linkedin: 'linkedin_click',
  github: 'github_click',
  live_site: 'live_site_click',
};

let started = false;

function canRun() {
  if (!import.meta.env.PROD || !/^G-[A-Z0-9]+$/.test(MEASUREMENT_ID)) return false;
  const host = window.location.hostname;
  const local = ['localhost', '127.0.0.1', '::1', '[::1]', '0.0.0.0'].includes(host) ||
    host.endsWith('.local');
  return !local || new URLSearchParams(window.location.search).get('ga') === '1';
}

export function track(name, params = {}) {
  if (!started || typeof window.gtag !== 'function') return;
  const clean = Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== ''),
  );
  window.gtag('event', name, clean);
}

function onClick(event) {
  const target = event.target;
  if (!(target instanceof Element)) return;
  const el = target.closest('[data-ga]');
  const name = el && EVENT_BY_ATTR[el.dataset.ga];
  if (!name) return;
  track(name, {
    channel: el.dataset.gaChannel,
    location: el.dataset.gaLocation,
    project_id: el.dataset.gaProject,
  });
}

export function initAnalytics() {
  if (started || !canRun()) return;
  started = true;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    window.dataLayer.push(arguments);
  };
  window.gtag('consent', 'default', {
    analytics_storage: 'granted',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
  });
  window.gtag('js', new Date());
  const pageLocation = `${window.location.origin}${window.location.pathname}`;
  window.gtag('config', MEASUREMENT_ID, {
    send_page_view: false,
    page_location: pageLocation,
    page_referrer: '',
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    anonymize_ip: true,
    cookie_flags: 'SameSite=Lax;Secure',
  });
  const tag = document.createElement('script');
  tag.async = true;
  tag.src = `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`;
  document.head.appendChild(tag);
  window.gtag('event', 'page_view', {
    page_title: document.title,
    page_location: pageLocation,
    page_path: window.location.pathname,
  });
  document.addEventListener('click', onClick, true);
}
