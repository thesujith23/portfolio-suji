import { useEffect, useState } from 'react';
import { CONSENT_EVENT, OPEN_EVENT, getConsent, setConsent } from '../lib/analytics';

/* A small card, bottom-left, shown only until the visitor chooses.
   Accepting or refusing both hide it; `openConsentPanel()` from the
   Contact hint line brings it back so the choice can be changed. */
export default function AnalyticsConsent() {
  const [choice, setChoice] = useState(() => getConsent());
  const [open, setOpen] = useState(() => getConsent() === null);

  useEffect(() => {
    const onConsent = (event) => {
      setChoice(event.detail?.value ?? getConsent());
      setOpen(false);
    };
    const onOpen = () => setOpen(true);
    window.addEventListener(CONSENT_EVENT, onConsent);
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => {
      window.removeEventListener(CONSENT_EVENT, onConsent);
      window.removeEventListener(OPEN_EVENT, onOpen);
    };
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="ga-consent"
      role="dialog"
      aria-modal="false"
      aria-labelledby="ga-consent-title"
      aria-describedby="ga-consent-body"
    >
      <p className="ga-consent-title" id="ga-consent-title">
        Analytics preferences
      </p>
      <p className="ga-consent-body" id="ga-consent-body">
        {choice === 'granted'
          ? 'Analytics is on. You can withdraw your consent at any time.'
          : choice === 'denied'
            ? 'Analytics is off. You can turn it on if you want.' 
            : 'I use Google Analytics to understand page views and interactions. The analytics tag loads only if you allow it.'}
      </p>
      <div className="ga-consent-actions">
        <button type="button" className="ga-consent-yes" onClick={() => setConsent('granted')}>
          {choice === 'granted' ? 'Keep analytics on' : 'Allow analytics'}
        </button>
        <button type="button" className="ga-consent-no" onClick={() => setConsent('denied')}>
          {choice === 'granted' ? 'Turn off analytics' : 'No thanks'}
        </button>
      </div>
    </div>
  );
}
