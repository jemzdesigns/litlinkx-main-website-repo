import React from 'react';
import ErrorBoundary from './components/ErrorBoundary';
import { ConnectionStatus } from './components/ErrorMessage';
import { useOffline } from './hooks/useOffline';
import Navigation from './components/Navigation';
import Hero from './components/Hero';
import QRSection from './components/QRSection';
import LitPointsSection from './components/LitPointsSection';
import NFCSection from './components/NFCSection';
import AISection from './components/AISection';
import HeatmapSection from './components/HeatmapSection';
import SubscriptionSection from './components/SubscriptionSection';
import AmbassadorSection from './components/AmbassadorSection';
import WaitlistSection from './components/WaitlistSection';
import ContactSection from './components/ContactSection';
import FAQSection from './components/FAQSection';
import InvestorSection from './components/InvestorSection';
import VenueSection from './components/VenueSection';
import Footer from './components/Footer';
import BackToTopButton from './components/BackToTopButton';
import SkipAgentCustomizer from './components/SkipAgentCustomizer';

function App() {
  const { isOnline, isOffline, wasOffline } = useOffline();

  return (
    <ErrorBoundary showErrorDetails={import.meta.env.DEV}>
      <div className="bg-black min-h-screen" role="document">
        {/* Skip AI Agent Integration */}
        <SkipAgentCustomizer />
        
        {/* Connection Status Indicator */}
        <ConnectionStatus isOnline={isOnline} wasOffline={wasOffline} />
        
        {/* Skip Navigation Links for Keyboard Users */}
        <a 
          href="#main-content" 
          className="skip-link sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-electric-blue focus:text-black focus:rounded-lg focus:font-semibold"
          aria-label="Skip to main content"
        >
          Skip to main content
        </a>
        
        {/* Primary Navigation Banner */}
        <header role="banner" aria-label="Site header and primary navigation">
          <Navigation />
        </header>
        
        {/* Hero Section */}
        <section role="region" aria-labelledby="hero-heading" id="hero">
          <Hero />
        </section>
        
        {/* Main Content Area */}
        <main role="main" id="main-content" aria-label="Main content">
          {/* Feature Sections */}
          <div className="void-transition" aria-hidden="true"></div>
          <section role="region" aria-labelledby="qr-heading">
            <QRSection />
          </section>
          
          <div className="void-transition" aria-hidden="true"></div>
          <section role="region" aria-labelledby="litpoints-heading">
            <LitPointsSection />
          </section>
          
          <div className="void-transition" aria-hidden="true"></div>
          <section role="region" aria-labelledby="nfc-heading">
            <NFCSection />
          </section>
          
          <div className="void-transition" aria-hidden="true"></div>
          <section role="region" aria-labelledby="ai-heading">
            <AISection />
          </section>
          
          <div className="void-transition" aria-hidden="true"></div>
          <section role="region" aria-labelledby="heatmap-heading">
            <HeatmapSection />
          </section>
          
          <div className="void-transition" aria-hidden="true"></div>
          <section role="region" aria-labelledby="subscription-heading">
            <SubscriptionSection />
          </section>
          
          <div className="void-transition" aria-hidden="true"></div>
          <section role="region" aria-labelledby="ambassador-heading">
            <AmbassadorSection />
          </section>
          
          <div className="void-transition" aria-hidden="true"></div>
          <section role="region" aria-labelledby="waitlist-heading">
            <WaitlistSection />
          </section>
          
          <div className="void-transition" aria-hidden="true"></div>
          <section role="region" aria-labelledby="contact-heading">
            <ContactSection />
          </section>
          
        </main>
        
        {/* Supporting Content */}
        <div className="void-transition" aria-hidden="true"></div>
        <aside role="complementary" aria-labelledby="investor-heading">
          <InvestorSection />
        </aside>
        
        <div className="void-transition" aria-hidden="true"></div>
        <section role="region" aria-labelledby="venue-heading">
          <VenueSection />
        </section>
        
        {/* Site Footer */}
        <footer role="contentinfo" aria-label="Site footer with contact and legal information">
          <Footer />
        </footer>
        
        {/* Back to Top Button */}
        <BackToTopButton />
      </div>
    </ErrorBoundary>
  );
}

export default App;