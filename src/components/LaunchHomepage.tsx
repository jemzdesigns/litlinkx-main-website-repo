import { ArrowDownRight, ArrowRight, CalendarDays, Compass, MapPin, ScanLine, Sparkles, Users } from 'lucide-react';
import './LaunchHomepage.css';

export const guestSignupUrl = 'https://llx-signup.vercel.app/app_workflow1';

const features = [
  { title: 'Discover', detail: 'Find your next night out.', href: '#heatmap-section', icon: Compass, image: 'card-discover.webp' },
  { title: 'Check In', detail: 'Scan in when you arrive.', href: '#qr-section', icon: ScanLine, image: 'card-checkin.webp' },
  { title: 'Earn LitPoints', detail: 'Good nights should pay off.', href: '#litpoints-section', icon: Sparkles, image: 'card-litpoints.webp' },
  {
    title: 'Become an Ambassador',
    detail: 'You bring the people. We’ll bring the link.',
    href: '#ambassador-section',
    icon: Users,
    image: 'ambassador.webp',
  },
];

function AppPreview() {
  return (
    <figure className="launch-preview">
      <div className="launch-phone" aria-hidden="true">
        <div className="launch-phone-screen">
          <div className="launch-phone-status"><span>9:41</span><span>•••</span></div>
          <div className="launch-phone-title"><strong>Explore NYC</strong><Compass size={17} /></div>
          <div className="launch-map">
            <span className="launch-map-label">MANHATTAN</span>
            <MapPin className="launch-pin launch-pin-north" fill="currentColor" />
            <MapPin className="launch-pin launch-pin-mid" fill="currentColor" />
            <MapPin className="launch-pin launch-pin-active" fill="currentColor" />
            <MapPin className="launch-pin launch-pin-south" fill="currentColor" />
          </div>
          <div className="launch-phone-event">
            <strong>Late Night in NYC</strong>
            <span>Lower East Side</span>
          </div>
          <div className="launch-phone-nav">
            <Compass size={17} /><CalendarDays size={17} /><ScanLine size={17} /><Sparkles size={17} />
          </div>
        </div>
      </div>
      <figcaption>App preview</figcaption>
    </figure>
  );
}

export default function LaunchHomepage() {
  return (
    <div className="launch-home" id="hero">
      <img className="launch-backdrop" src="/launch/nightlife.webp" width="1536" height="1024" alt="" fetchPriority="high" />
      <div className="launch-shade" />
      <header className="launch-header launch-width">
        <a className="launch-brand" href="#hero" aria-label="LitLinkX home">LitLink<span>X</span></a>
        <nav className="launch-nav" aria-label="Primary navigation">
          <a href="#guests">For Guests</a>
          <a href="#venue-section">For Venues</a>
          <a href="#ambassador-section">Ambassadors</a>
        </nav>
      </header>

      <section className="launch-hero launch-width" aria-labelledby="hero-heading">
        <div className="launch-copy">
          <h1 id="hero-heading">Get Lit.<br />Stay Linked.</h1>
          <p>Find your next night out in NYC.</p>
          <div className="launch-actions">
            <a className="launch-button launch-button-primary" href="#nyc-waitlist">
              Join the NYC waitlist <ArrowRight size={17} aria-hidden="true" />
            </a>
            <a className="launch-button launch-button-outline" href="#venue-section">Explore the venue pilot</a>
          </div>
        </div>
        <AppPreview />
      </section>

      <section className="launch-features launch-width" id="guest-experience" aria-labelledby="guest-experience-heading">
        <h2 id="guest-experience-heading">From the first plan to the last scan</h2>
        <div className="launch-feature-grid">
          {features.map(({ title, detail, href, icon: Icon, image }) => (
            <a className="launch-feature" key={title} href={href} data-reveal>
              <img src={`/launch/${image}`} alt="" width="400" height="250" decoding="async" />
              <div className="launch-feature-copy">
                <Icon size={19} aria-hidden="true" />
                <div><h3>{title}</h3><p>{detail}</p></div>
              </div>
              <ArrowDownRight className="launch-feature-arrow" size={17} aria-hidden="true" />
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
