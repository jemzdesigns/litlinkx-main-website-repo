import ErrorBoundary from './components/ErrorBoundary';
import { ConnectionStatus } from './components/ErrorMessage';
import { useOffline } from './hooks/useOffline';
import LaunchHomepage from './components/LaunchHomepage';
import { GuestExperience, GuestWaitlist, Roadmap, SiteFooter, useSectionReveals } from './components/SiteContent';
import AmbassadorSection from './components/AmbassadorSection';
import ContactSection from './components/ContactSection';
import InvestorSection from './components/InvestorSection';
import VenueSection from './components/VenueSection';
import SkipAgentCustomizer from './components/SkipAgentCustomizer';
import './components/SiteContent.css';

function App() {
  const { isOnline, wasOffline } = useOffline();
  useSectionReveals();

  return (
    <ErrorBoundary showErrorDetails={import.meta.env.DEV}>
      <div className="llx-site">
        <SkipAgentCustomizer />
        <ConnectionStatus isOnline={isOnline} wasOffline={wasOffline} />
        <a href="#main-content" className="llx-skip">Skip to main content</a>
        <LaunchHomepage />
        <main id="main-content">
          <GuestExperience />
          <VenueSection />
          <AmbassadorSection />
          <Roadmap />
          <InvestorSection />
          <ContactSection />
          <GuestWaitlist />
        </main>
        <SiteFooter />
      </div>
    </ErrorBoundary>
  );
}

export default App;
