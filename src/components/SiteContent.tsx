import { useEffect } from 'react';
import { ArrowUp, Brain, Compass, Gift, Radio, ScanLine, Ticket } from 'lucide-react';
import { guestSignupUrl } from './LaunchHomepage';

const steps = [
  {
    id: 'heatmap-section',
    icon: Compass,
    title: 'Find your kind of night.',
    description: 'Explore NYC events by neighborhood and vibe. See what’s happening and send your crew a plan worth leaving the house for.',
    image: '/launch/discover.webp',
  },
  {
    id: 'qr-section',
    icon: ScanLine,
    title: 'Scan in when you arrive.',
    description: 'At participating events, scan the event QR code to verify your check-in. You’re linked to the night the moment you get there.',
    image: '/launch/check-in.webp',
  },
  {
    id: 'litpoints-section',
    icon: Gift,
    title: 'Make the night count.',
    description: 'Earn LitPoints on eligible activities and see which rewards are available through participating events and venues.',
    image: '/launch/litpoints.webp',
  },
];

const roadmap = [
  { id: 'ai-section', icon: Brain, title: 'Personalized discovery', description: 'Event suggestions based on the neighborhoods and music you’re into.' },
  { id: 'subscription', icon: Ticket, title: 'Membership', description: 'Explore optional membership perks as the venue network grows.' },
  { id: 'nfc-section', icon: Radio, title: 'LitBands', description: 'An optional wearable concept for future pilots. Guests can check in by phone.' },
];

export function useSectionReveals() {
  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          entry.target.setAttribute('data-revealed', '');
        }
        observer.unobserve(entry.target);
      }
    }, { rootMargin: '0px 0px -8% 0px' });

    document.querySelectorAll('[data-reveal]').forEach((panel) => observer.observe(panel));
    return () => observer.disconnect();
  }, []);
}

export function GuestExperience() {
  return (
    <section className="llx-section llx-section-glow" aria-labelledby="guest-heading">
      <div className="launch-width">
        <div className="llx-section-heading" data-reveal>
          <p className="llx-eyebrow">For guests</p>
          <h2 id="guest-heading">Your night, linked.</h2>
          <p>Find the move, check in with your crew, and make it count.</p>
        </div>
        <div className="llx-step-grid">
          {steps.map(({ id, icon: Icon, title, description, image }) => (
            <article key={id} className="llx-card llx-step" id={id} data-reveal>
              <img src={image} width="480" height="300" loading="lazy" decoding="async" alt="" />
              <div className="llx-step-content">
                <Icon className="llx-icon" size={21} aria-hidden="true" />
                <h3>{title}</h3>
                <p>{description}</p>
              </div>
            </article>
          ))}
        </div>
        <a className="launch-button launch-button-primary llx-section-action" href={guestSignupUrl}>Join the NYC waitlist</a>
      </div>
    </section>
  );
}

export function Roadmap() {
  return (
    <section className="llx-section" aria-labelledby="roadmap-heading">
      <div className="launch-width">
        <div className="llx-section-heading" data-reveal>
          <p className="llx-eyebrow">Roadmap</p>
          <h2 id="roadmap-heading">What we’re exploring next.</h2>
        </div>
        <div className="llx-step-grid">
          {roadmap.map(({ id, icon: Icon, title, description }) => (
            <article className="llx-card llx-roadmap-card" id={id} key={id} data-reveal>
              <Icon className="llx-icon" size={22} aria-hidden="true" />
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function SiteFooter() {
  return (
    <footer className="llx-footer">
      <div className="launch-width">
        <div className="llx-footer-top" data-reveal>
          <div>
            <a className="launch-brand" href="#hero" aria-label="LitLinkX home">LitLink<span>X</span></a>
            <p>Get Lit. Stay Linked.</p>
          </div>
          <nav aria-label="Footer navigation">
            <a href="#guest-experience">Guests</a>
            <a href="#venue-section">Venues</a>
            <a href="#ambassador-section">Ambassadors</a>
            <a href="#investor-section">Investors</a>
            <a href="#contact-section">Contact</a>
            <a href="https://instagram.com/litlinkx">Instagram</a>
            <a href="https://twitter.com/litlinkx">X</a>
            <a href="https://linkedin.com/company/litlinkx">LinkedIn</a>
          </nav>
        </div>
        <div className="llx-footer-bottom">
          <small>© {new Date().getFullYear()} LitLinkX LLC · New York City</small>
          <a href="#hero"><ArrowUp size={15} aria-hidden="true" /> Back to top</a>
        </div>
      </div>
    </footer>
  );
}
