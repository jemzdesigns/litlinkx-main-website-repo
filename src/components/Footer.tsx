import React from 'react';
import { Mail, Twitter, Instagram, Linkedin, ExternalLink } from 'lucide-react';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const footerLinks = [
    {
      title: 'Product',
      links: [
        { name: 'QR Check-ins', href: '#qr-section' },
        { name: 'LitPoints', href: '#litpoints-section' },
        { name: 'LitBands', href: '#nfc-section' },
        { name: 'AI Engine', href: '#ai-section' },
        { name: 'Heatmaps', href: '#heatmap-section' }
      ]
    },
    {
      title: 'Community',
      links: [
        { name: 'Subscription', href: '#subscription' },
        { name: 'Ambassadors', href: '#ambassador-section' },
        { name: 'Venues', href: '#venue-section' },
        { name: 'Investors', href: '#investor-section' },
        { name: 'Contact', href: '#contact-section' }
      ]
    }
  ];

  const socialLinks = [
    { name: 'Twitter', icon: Twitter, href: 'https://twitter.com/litlinkx', color: 'hover:text-blue-400' },
    { name: 'Instagram', icon: Instagram, href: 'https://instagram.com/litlinkx', color: 'hover:text-pink-400' },
    { name: 'LinkedIn', icon: Linkedin, href: 'https://linkedin.com/company/litlinkx', color: 'hover:text-blue-500' },
   { name: 'Email', icon: Mail, href: 'mailto:Admin@litlinkxhub.com', color: 'hover:text-cyan-400' }
  ];

  const scrollToSection = (sectionId: string) => {
    if (sectionId.startsWith('#') && sectionId !== '#') {
      const element = document.getElementById(sectionId.replace('#', ''));
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <footer className="bg-gradient-to-b from-slate-900 via-deep-space to-black relative overflow-hidden border-t border-electric-blue/20">
      {/* Background Effects */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 bg-electric-blue rounded-full animate-twinkle opacity-30"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 3}s`,
              animationDuration: `${Math.random() * 2 + 1}s`
            }}
          />
        ))}
      </div>

      <div className="relative z-10 section-container">
        {/* Main Footer Content */}
        <div className="pt-16 pb-8">
          <div className="grid lg:grid-cols-4 gap-8">
            {/* Brand Section */}
            <div className="lg:col-span-2 lg:pr-8">
              <div className="mb-6">
                <h3 className="text-3xl font-bold bg-gradient-to-r from-electric-blue to-magenta-pink bg-clip-text text-transparent mb-4">
                  LitLinkX
                </h3>
                <p className="text-cyber-gray leading-relaxed">
                  Revolutionizing nightlife through AI-powered social networking, NFC technology, and real-time venue intelligence. Join the future of how people connect and party.
                </p>
              </div>
              
              {/* Social Links */}
              <div className="flex gap-4">
                {socialLinks.map((social) => (
                  <a
                    key={social.name}
                    href={social.href}
                    target={social.href.startsWith('http') ? '_blank' : undefined}
                    rel={social.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                    className={`p-3 bg-slate-800/50 border border-slate-700 rounded-full transition-all duration-300 hover:scale-110 hover:border-electric-blue/50 ${social.color} group`}
                    aria-label={social.name}
                  >
                    <social.icon className="w-5 h-5" />
                  </a>
                ))}
              </div>
            </div>

            {/* Footer Links */}
            {footerLinks.map((section) => (
              <div key={section.title} className="lg:pl-4">
                <h4 className="text-white font-bold text-lg mb-4 relative">
                  {section.title}
                  <div className="absolute -bottom-2 left-0 w-8 h-0.5 bg-gradient-to-r from-electric-blue to-transparent rounded-full"></div>
                </h4>
                <ul className="space-y-2">
                  {section.links.map((link) => (
                    <li key={link.name}>
                      {link.href.startsWith('mailto:') || link.href.startsWith('http') ? (
                        <a
                          href={link.href}
                          target={link.href.startsWith('http') ? '_blank' : undefined}
                          rel={link.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                          className="text-cyber-gray hover:text-electric-blue transition-colors duration-300 text-sm flex items-center gap-1 group"
                        >
                          {link.name}
                          {link.href.startsWith('http') && (
                            <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                          )}
                        </a>
                      ) : (
                        <button
                          onClick={() => scrollToSection(link.href)}
                          className="text-cyber-gray hover:text-electric-blue transition-colors duration-300 text-sm text-left"
                        >
                          {link.name}
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Newsletter Signup */}
        <div className="py-8 border-t border-slate-700/50">
          <div className="max-w-2xl mx-auto text-center">
            <h4 className="text-xl font-bold text-white mb-2">Stay in the Loop</h4>
            <p className="text-cyber-gray mb-6">Get the latest updates on LitLinkX features, events, and nightlife trends.</p>
            
            <div className="flex gap-3 max-w-md mx-auto">
              <input
                type="email"
                placeholder="Enter your email"
                className="flex-1 px-4 py-3 bg-slate-800 border border-slate-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-electric-blue focus:border-transparent transition-all duration-300"
              />
              <button className="px-6 py-3 bg-gradient-to-r from-electric-blue to-cyan-500 text-white font-semibold rounded-lg hover:scale-105 hover:shadow-[0_0_20px_rgba(0,212,255,0.4)] transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-electric-blue/50">
                Subscribe
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="py-6 border-t border-slate-700/50">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="text-cyber-gray text-sm">
              © {currentYear} LitLinkX. All rights reserved. Built for the nightlife revolution.
            </div>
            
            <div className="flex items-center gap-6 text-sm">
              <span className="text-cyber-gray">Made with</span>
              <div className="flex items-center gap-1">
                <span className="text-magenta-pink animate-pulse">♥</span>
                <span className="text-cyber-gray">in NYC</span>
              </div>
            </div>
          </div>
        </div>

        {/* Decorative Elements */}
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-electric-blue to-transparent opacity-50"></div>
      </div>
    </footer>
  );
};

export default Footer;