import React, { useEffect, useState, useRef } from 'react';
import { QrCode, Smartphone, Zap, Clock, BarChart3, Share2 } from 'lucide-react';

const QRSection = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [scanAnimation, setScanAnimation] = useState(false);
  const [checkInCount, setCheckInCount] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const targetCheckIns = 1247;

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          setScanAnimation(true);
        }
      },
      { threshold: 0.3 }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (isVisible) {
      const duration = 2000;
      const steps = 50;
      const increment = targetCheckIns / steps;
      let current = 0;
      
      const timer = setInterval(() => {
        current += increment;
        if (current >= targetCheckIns) {
          setCheckInCount(targetCheckIns);
          clearInterval(timer);
        } else {
          setCheckInCount(Math.floor(current));
        }
      }, duration / steps);

      return () => clearInterval(timer);
    }
  }, [isVisible]);

  return (
    <section
      ref={sectionRef} 
      id="qr-section"
      className="section-base section-shadow section-fade-in section-fade-out dark-tint-overlay bg-deep-space relative overflow-hidden flowing-lines section-separator"
      style={{
        backgroundImage: 'url("ChatGPT Image Aug 2, 2025, 10_25_33 PM.png")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-purple-900/20 to-transparent"></div>
      
      <div className="relative z-10 section-container">
        <div className={`text-center section-spacing-xl transform transition-all duration-700 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'}`}>
          <h2 id="qr-section-heading" className="section-title neon-text">
            🎟 QR Code Check-Ins
          </h2>
          <p className="section-subtitle">
            Make event entry seamless, social, and smart—while earning rewards and letting venues track real-time data.
          </p>
          <div className="flex justify-center items-center gap-8 mb-8">
            <div className="text-center">
              <div className="text-4xl font-bold text-electric-blue" style={{ textShadow: '0 0 20px #00D4FF' }}>
                {checkInCount.toLocaleString()}
              </div>
              <p className="text-cyber-gray">Check-ins tonight</p>
            </div>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-center mb-16">
          <div className={`transform transition-all duration-1000 delay-300 ${isVisible ? 'translate-x-0 opacity-100' : '-translate-x-20 opacity-0'}`}>
            <div className="space-y-6">
              <div className="cyberpunk-card rounded-2xl p-6 neon-border-blue hover:border-blue-500/60 transition-all duration-300 geometric-accent">
                <div className="flex items-center gap-4 mb-4">
                  <div className="p-3 bg-blue-500/20 rounded-full neon-border-blue">
                    <QrCode className="text-electric-blue w-6 h-6" style={{ filter: 'drop-shadow(0 0 10px #00D4FF)' }} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">Dynamic QR Generator</h3>
                    <p className="text-cyber-gray">Personalized, time-sensitive codes per event</p>
                  </div>
                </div>
              </div>

              <div className="cyberpunk-card rounded-2xl p-6 border border-green-500/30 hover:border-green-500/60 transition-all duration-300">
                <div className="flex items-center gap-4 mb-4">
                  <div className="p-3 bg-green-500/20 rounded-full" style={{ border: '2px solid #10B981', boxShadow: '0 0 10px rgba(16, 185, 129, 0.4)' }}>
                    <Zap className="text-green-400 w-6 h-6" style={{ filter: 'drop-shadow(0 0 8px #10B981)' }} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">One-Scan Check-In</h3>
                    <p className="text-cyber-gray">Fast, secure entrance access</p>
                  </div>
                </div>
              </div>

              <div className="cyberpunk-card rounded-2xl p-6 neon-border-pink hover:border-pink-500/60 transition-all duration-300">
                <div className="flex items-center gap-4 mb-4">
                  <div className="p-3 bg-pink-500/20 rounded-full neon-border-pink">
                    <Share2 className="text-pink-400 w-6 h-6" style={{ filter: 'drop-shadow(0 0 10px #FF0080)' }} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">Social Activation</h3>
                    <p className="text-cyber-gray">Auto-links profile to event's live feed</p>
                  </div>
                </div>
              </div>

              <div className="cyberpunk-card rounded-2xl p-6 border border-purple-500/30 hover:border-purple-500/60 transition-all duration-300">
                <div className="flex items-center gap-4 mb-4">
                  <div className="p-3 bg-purple-500/20 rounded-full" style={{ border: '2px solid #8B5CF6', boxShadow: '0 0 15px rgba(139, 92, 246, 0.5)' }}>
                    <BarChart3 className="text-purple-400 w-6 h-6" style={{ filter: 'drop-shadow(0 0 10px #8B5CF6)' }} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">Venue Analytics</h3>
                    <p className="text-cyber-gray">Track volume, times, and peak hours</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className={`transform transition-all duration-1000 delay-500 ${isVisible ? 'translate-x-0 opacity-100' : 'translate-x-20 opacity-0'}`}>
            <div className="relative cyberpunk-card rounded-2xl p-8 border border-purple-500/30 hover:border-purple-500/60 transition-all duration-300" style={{ boxShadow: '0 0 20px rgba(16, 185, 129, 0.2)' }}>
              <div className="text-center">
                <div className="relative mx-auto w-64 h-64 mb-6">
                  <div className="absolute inset-0 bg-gradient-to-br from-purple-400 to-cyan-500 rounded-xl opacity-30" style={{ boxShadow: '0 0 30px rgba(16, 185, 129, 0.3)' }}></div>
                  <div className="relative bg-black rounded-xl p-6 m-6 h-52 w-52 mx-auto flex items-center justify-center">
                    <img 
                      src="/images/glowing-litlinkx-qr-code.png" 
                      alt="LitLinkX Glowing QR Code" 
                      className="w-full h-full object-contain rounded-lg"
                      onError={(e) => {
                        console.error('QR code image failed to load');
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  </div>
                </div>
              </div>
              
              <div className="space-y-4">
                <p className="text-2xl font-bold text-purple-400 mb-2" style={{ textShadow: '0 0 10px #10B981' }}>Scan. Link. Vibe.</p>
                <p className="text-cyber-gray">Point, scan, party – it's that simple</p>
                
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse"></div>
                  <span className="text-purple-400 font-semibold">✨ LitPoints Activated</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default QRSection;