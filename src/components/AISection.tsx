import React, { useEffect, useState, useRef } from 'react';
import { Brain, Music, MapPin, Clock, Users, Heart, Bell, TrendingUp } from 'lucide-react';

const AISection = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [currentEvent, setCurrentEvent] = useState(0);
  const [currentMood, setCurrentMood] = useState(0);
  const sectionRef = useRef<HTMLElement>(null);

  const events = [
    { name: "Rooftop Vibes", genre: "House", distance: "0.3 mi", attendees: 247, match: 95, mood: "Energetic" },
    { name: "Underground Session", genre: "Techno", distance: "0.7 mi", attendees: 156, match: 88, mood: "Dark & Deep" },
    { name: "Neon Nights", genre: "Electronic", distance: "1.2 mi", attendees: 392, match: 92, mood: "Party" }
  ];

  const moods = ["🎉 Party", "😌 Chill", "🔥 Energetic", "🌙 Late Night"];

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
      const eventInterval = setInterval(() => {
        setCurrentEvent((prev) => (prev + 1) % events.length);
      }, 3000);

      const moodInterval = setInterval(() => {
        setCurrentMood((prev) => (prev + 1) % moods.length);
      }, 2000);

      return () => {
        clearInterval(eventInterval);
        clearInterval(moodInterval);
      };
    }
  }, [isVisible]);

  return (
    <section
      ref={sectionRef} 
      id="ai-section"
      className="section-base section-shadow section-fade-in section-fade-out dark-tint-overlay bg-gradient-to-br from-indigo-900 via-slate-900 to-purple-900 relative overflow-hidden section-separator"
      style={{
        backgroundImage: 'url("ChatGPT Image Aug 2, 2025, 10_39_00 PM.png")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      <div className="absolute inset-0">
        {[...Array(10)].map((_, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 bg-indigo-400 rounded-full animate-float opacity-30"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 5}s`,
              animationDuration: `${Math.random() * 3 + 4}s`
            }}
          />
        ))}
      </div>

      <div className="relative z-10 section-container">
        <div className={`text-center section-spacing-xl transform transition-all duration-1000 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'}`}>
          <h2 id="ai-section-heading" className="section-title bg-gradient-to-r from-indigo-400 to-purple-500 bg-clip-text text-transparent">
            🤖 AI Personalization Engine
          </h2>
          <p className="section-subtitle">
            Deliver hyper-personalized nightlife experiences powered by user behavior, preferences, and vibe scoring.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-center mb-16">
          <div className={`transform transition-all duration-1000 delay-300 ${isVisible ? 'translate-x-0 opacity-100' : '-translate-x-20 opacity-0'}`}>
            <div className="space-y-6">
              <div className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-2xl p-6 border border-indigo-500/20 hover:border-indigo-500/40 transition-all duration-300">
                <div className="flex items-center gap-4 mb-4">
                  <div className="p-3 bg-indigo-500/20 rounded-full">
                    <Brain className="text-indigo-400 w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">Event Curation Engine</h3>
                    <p className="text-gray-400">Based on check-ins, vibes, and friend trends</p>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-2xl p-6 border border-purple-500/20 hover:border-purple-500/40 transition-all duration-300">
                <div className="flex items-center gap-4 mb-4">
                  <div className="p-3 bg-purple-500/20 rounded-full">
                    <Users className="text-purple-400 w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">Friend & Connection Suggestions</h3>
                    <p className="text-gray-400">Users with similar vibe profiles</p>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-2xl p-6 border border-blue-500/20 hover:border-blue-500/40 transition-all duration-300">
                <div className="flex items-center gap-4 mb-4">
                  <div className="p-3 bg-blue-500/20 rounded-full">
                    <TrendingUp className="text-blue-400 w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">Dynamic Explore Feed</h3>
                    <p className="text-gray-400">Hot venues tailored to mood, location, time</p>
                  </div>
                </div>
              </div>

              <div className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-2xl p-6 border border-pink-500/20 hover:border-pink-500/40 transition-all duration-300">
                <div className="flex items-center gap-4 mb-4">
                  <div className="p-3 bg-pink-500/20 rounded-full">
                    <Bell className="text-pink-400 w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white">Smart Notifications</h3>
                    <p className="text-gray-400">Alerts when venues get lit or friends check in</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className={`transform transition-all duration-1000 delay-500 ${isVisible ? 'translate-x-0 opacity-100' : 'translate-x-20 opacity-0'}`}>
            <div className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-3xl p-8 border border-purple-500/20 hover:border-purple-500/40 transition-all duration-300">
              <h3 className="text-2xl font-bold text-white mb-6 text-center">Tonight's Picks</h3>
              
              {/* Mood Selector */}
              <div className="mb-6 text-center">
                <p className="text-sm text-gray-400 mb-2">Your mood tonight:</p>
                <div className="text-2xl font-bold text-purple-400 transition-all duration-500">
                  {moods[currentMood]}
                </div>
                <div className="text-sm text-green-400 mt-1">✨ Vibe Matched to You</div>
              </div>
              
              <div className="relative h-80 overflow-hidden rounded-2xl">
                {events.map((event, index) => (
                  <div
                    key={index}
                    className={`absolute inset-0 transition-all duration-500 ${
                      index === currentEvent ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
                    }`}
                  >
                    <div className="bg-gradient-to-br from-indigo-600 to-purple-600 rounded-2xl p-6 h-full">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <h4 className="text-xl font-bold text-white">{event.name}</h4>
                          <div className="flex items-center gap-2 text-gray-200">
                            <Music className="w-4 h-4" />
                            <span>{event.genre}</span>
                          </div>
                          <div className="flex items-center gap-2 text-gray-200 mt-1">
                            <Heart className="w-4 h-4" />
                            <span>{event.mood}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-3xl font-bold text-green-400">{event.match}%</div>
                          <div className="text-sm text-gray-200">match</div>
                        </div>
                      </div>
                      
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 text-gray-200">
                          <MapPin className="w-4 h-4" />
                          <span>{event.distance} away</span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-200">
                          <Users className="w-4 h-4" />
                          <span>{event.attendees} going</span>
                        </div>
                        <div className="flex items-center gap-2 text-gray-200">
                          <Clock className="w-4 h-4" />
                          <span>Starting at 10 PM</span>
                        </div>
                      </div>
                      
                      <button className="w-full mt-6 py-3 bg-white/20 hover:bg-white/30 text-white font-semibold rounded-full transition-all duration-300">
                        Check In Now
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="flex justify-center gap-2 mt-4">
                {events.map((_, index) => (
                  <div
                    key={index}
                    className={`w-2 h-2 rounded-full transition-all duration-300 ${
                      index === currentEvent ? 'bg-purple-400' : 'bg-gray-600'
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Adaptive Learning Section */}
        <div className={`text-center transform transition-all duration-1000 delay-700 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'}`}>
          <div className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-3xl p-8 border border-indigo-500/20 max-w-2xl mx-auto">
            <Brain className="w-12 h-12 text-indigo-400 mx-auto mb-4" />
            <h3 className="text-2xl font-bold text-white mb-4">Adaptive Learning</h3>
            <p className="text-gray-300 mb-6">
              Our AI system evolves with your behavior to offer smarter results and better recommendations over time.
            </p>
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-indigo-400">96%</div>
                <div className="text-sm text-gray-400">Accuracy Rate</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-purple-400">2.3s</div>
                <div className="text-sm text-gray-400">Response Time</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-pink-400">24/7</div>
                <div className="text-sm text-gray-400">Always Learning</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AISection;