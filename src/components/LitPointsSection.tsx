import React, { useEffect, useState, useRef } from 'react';
import { Star, Gift, Zap, Trophy, Users, Target } from 'lucide-react';

const LitPointsSection = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [points, setPoints] = useState(0);
  const [weeklyPoints, setWeeklyPoints] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);
  const targetPoints = 2580;
  const targetWeeklyPoints = 450;

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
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
      const steps = 60;
      const increment = targetPoints / steps;
      const weeklyIncrement = targetWeeklyPoints / steps;
      let current = 0;
      let weeklyCurrent = 0;
      
      const timer = setInterval(() => {
        current += increment;
        weeklyCurrent += weeklyIncrement;
        if (current >= targetPoints) {
          setPoints(targetPoints);
          setWeeklyPoints(targetWeeklyPoints);
          clearInterval(timer);
        } else {
          setPoints(Math.floor(current));
          setWeeklyPoints(Math.floor(weeklyCurrent));
        }
      }, duration / steps);

      return () => clearInterval(timer);
    }
  }, [isVisible]);

  return (
    <section
      ref={sectionRef} 
      id="litpoints-section"
      className="section-base section-shadow section-fade-in section-fade-out dark-tint-overlay bg-gradient-to-br from-purple-900 via-deep-space to-pink-900 relative overflow-hidden flowing-lines section-separator"
      style={{
        backgroundImage: 'url("ChatGPT Image Aug 2, 2025, 06_59_44 PM.png")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      <div className="absolute inset-0">
        {[...Array(12)].map((_, i) => (
          <div
            key={i}
            className="absolute w-1 h-1 rounded-full animate-twinkle"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              backgroundColor: Math.random() > 0.5 ? '#FFD700' : '#FF0080',
              boxShadow: `0 0 4px ${Math.random() > 0.5 ? '#FFD700' : '#FF0080'}`,
              animationDelay: `${Math.random() * 3}s`,
              animationDuration: `${Math.random() * 2 + 1}s`
            }}
          />
        ))}
      </div>

      <div className="relative z-10 section-container">
        <div className={`text-center section-spacing-xl transform transition-all duration-1000 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'}`}>
          <h2 id="litpoints-section-heading" className="section-title" style={{ 
            background: 'linear-gradient(135deg, #FFD700, #FF0080)', 
            WebkitBackgroundClip: 'text', 
            WebkitTextFillColor: 'transparent',
            textShadow: '0 0 30px rgba(255, 215, 0, 0.5)'
          }}>
            💰 LitPoints Rewards
          </h2>
          <p className="section-subtitle">
            Incentivize participation and retention through a gamified point system that turns nightlife into currency.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 mb-16">
          <div className={`transform transition-all duration-1000 delay-200 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'}`}>
            <div className="cyberpunk-card rounded-2xl p-8 border border-yellow-500/30 hover:border-yellow-500/60 transition-all duration-300 hover:scale-105 geometric-accent" style={{ boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3), 0 0 20px rgba(255, 215, 0, 0.1)' }}>
              <div className="text-center">
                <div className="p-4 bg-yellow-500/20 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center neon-border-pink">
                  <Star className="text-yellow-400 w-8 h-8" style={{ filter: 'drop-shadow(0 0 10px #FFD700)' }} />
                </div>
                <h3 className="title-sub text-white mb-2">Check-In Rewards</h3>
                <p className="text-cyber-gray mb-4">Earn by checking in, linking, and attending</p>
                <div className="text-3xl font-bold text-yellow-400" style={{ textShadow: '0 0 20px #FFD700' }}>+10-50</div>
                <p className="text-sm text-cyber-gray">per check-in</p>
              </div>
            </div>
          </div>

          <div className={`transform transition-all duration-1000 delay-400 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'}`}>
            <div className="cyberpunk-card rounded-2xl p-8 neon-border-pink hover:border-pink-500/60 transition-all duration-300 hover:scale-105">
              <div className="text-center">
                <div className="p-4 bg-pink-500/20 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center neon-border-blue">
                  <Gift className="text-pink-400 w-8 h-8" style={{ filter: 'drop-shadow(0 0 10px #FF0080)' }} />
                </div>
                <h3 className="title-sub text-white mb-2">Redemption Store</h3>
                <p className="text-cyber-gray mb-4">Drink credits, passes, merch, deals</p>
                <div className="text-3xl font-bold text-pink-400" style={{ textShadow: '0 0 20px #FF0080' }}>500+</div>
                <p className="text-sm text-cyber-gray">partner venues</p>
              </div>
            </div>
          </div>

          <div className={`transform transition-all duration-1000 delay-600 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'}`}>
            <div className="cyberpunk-card rounded-2xl p-8 border border-purple-500/30 hover:border-purple-500/60 transition-all duration-300 hover:scale-105" style={{ boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3), 0 0 20px rgba(139, 92, 246, 0.2)' }}>
              <div className="text-center">
                <div className="p-4 bg-purple-500/20 rounded-full w-16 h-16 mx-auto mb-4 flex items-center justify-center" style={{ border: '2px solid #8B5CF6', boxShadow: '0 0 15px rgba(139, 92, 246, 0.5)' }}>
                  <Zap className="text-purple-400 w-8 h-8" style={{ filter: 'drop-shadow(0 0 10px #8B5CF6)' }} />
                </div>
                <h3 className="title-sub text-white mb-2">Streak Bonuses</h3>
                <p className="text-cyber-gray mb-4">Consecutive weekend check-ins</p>
                <div className="text-3xl font-bold text-purple-400" style={{ textShadow: '0 0 20px #8B5CF6' }}>2x</div>
                <p className="text-sm text-cyber-gray">bonus multiplier</p>
              </div>
            </div>
          </div>
        </div>

        {/* Additional Features Row */}
        <div className="grid lg:grid-cols-2 gap-8 mb-16">
          <div className={`transform transition-all duration-1000 delay-800 ${isVisible ? 'translate-x-0 opacity-100' : '-translate-x-20 opacity-0'}`}>
            <div className="cyberpunk-card rounded-2xl p-6 border border-blue-500/30 hover:border-blue-500/60 transition-all duration-300">
              <div className="flex items-center gap-4 mb-4">
                <div className="p-3 bg-blue-500/20 rounded-full" style={{ border: '2px solid #3B82F6', boxShadow: '0 0 10px rgba(59, 130, 246, 0.4)' }}>
                  <Trophy className="text-blue-400 w-6 h-6" style={{ filter: 'drop-shadow(0 0 8px #3B82F6)' }} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">Leaderboard + Tiers</h3>
                  <p className="text-cyber-gray">Weekly top users, local top 10, VIP unlocks</p>
                </div>
              </div>
            </div>
          </div>

          <div className={`transform transition-all duration-1000 delay-1000 ${isVisible ? 'translate-x-0 opacity-100' : 'translate-x-20 opacity-0'}`}>
            <div className="cyberpunk-card rounded-2xl p-6 border border-green-500/30 hover:border-green-500/60 transition-all duration-300">
              <div className="flex items-center gap-4 mb-4">
                <div className="p-3 bg-green-500/20 rounded-full" style={{ border: '2px solid #10B981', boxShadow: '0 0 10px rgba(16, 185, 129, 0.4)' }}>
                  <Users className="text-green-400 w-6 h-6" style={{ filter: 'drop-shadow(0 0 8px #10B981)' }} />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">Referrals & Reviews</h3>
                  <p className="text-cyber-gray">Bonus points for inviting friends or rating vibes</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Points Display */}
        <div className={`grid lg:grid-cols-2 gap-8 transform transition-all duration-1000 delay-1200 ${isVisible ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}`}>
          <div className="cyberpunk-card rounded-3xl p-8 border border-yellow-500/40 animate-neon-pulse" style={{ boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3), 0 0 30px rgba(255, 215, 0, 0.2)' }}>
            <h3 className="title-sub text-white mb-4 text-center">Your LitPoints</h3>
            <div className="text-6xl font-bold mb-4 text-center" style={{ 
              background: 'linear-gradient(135deg, #FFD700, #FF6B00)', 
              WebkitBackgroundClip: 'text', 
              WebkitTextFillColor: 'transparent',
              textShadow: '0 0 40px rgba(255, 215, 0, 0.6)'
            }}>
              {points.toLocaleString()}
            </div>
            <p className="text-cyber-light text-center">Ready to redeem</p>
          </div>

          <div className="cyberpunk-card rounded-3xl p-8 border border-pink-500/40" style={{ boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3), 0 0 30px rgba(255, 0, 128, 0.2)' }}>
            <h3 className="title-sub text-white mb-4 text-center">This Week</h3>
            <div className="text-4xl font-bold mb-4 text-center text-pink-400" style={{ textShadow: '0 0 20px #FF0080' }}>
              +{weeklyPoints.toLocaleString()}
            </div>
            <p className="text-cyber-light text-center">You've earned {weeklyPoints} LitPoints this week! 🔥</p>
            <div className="mt-4 bg-pink-500/10 rounded-lg p-3 text-center">
              <p className="text-sm text-pink-300">Keep the streak going!</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default LitPointsSection;