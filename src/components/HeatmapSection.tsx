import React, { useEffect, useState, useRef } from 'react';
import { MapPin, TrendingUp, Users, Flame, Filter, Eye, Zap } from 'lucide-react';

const HeatmapSection = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [selectedBorough, setSelectedBorough] = useState('Manhattan');
  const [activeFilter, setActiveFilter] = useState('all');
  const sectionRef = useRef<HTMLElement>(null);

  const boroughs = ['NYC'];
  const filters = [
    { id: 'all', label: 'All', icon: '🎭' },
    { id: 'dj', label: 'DJ', icon: '🎧' },
    { id: 'lounge', label: 'Lounge', icon: '🍸' },
    { id: 'rooftop', label: 'Rooftop', icon: '🏙️' },
    { id: 'dance', label: 'Dance', icon: '💃' }
  ];

  const venues = [
    { name: "Club Neon", x: 25, y: 35, intensity: 95, attendees: 450, borough: 'Manhattan', type: 'dance' },
    { name: "Rooftop 360", x: 60, y: 20, intensity: 78, attendees: 320, borough: 'Manhattan', type: 'rooftop' },
    { name: "Underground", x: 45, y: 65, intensity: 88, attendees: 280, borough: 'Brooklyn', type: 'dj' },
    { name: "Sky Lounge", x: 75, y: 45, intensity: 70, attendees: 190, borough: 'Manhattan', type: 'lounge' },
    { name: "Pulse", x: 35, y: 80, intensity: 92, attendees: 380, borough: 'Brooklyn', type: 'dance' },
    { name: "The Loft", x: 80, y: 30, intensity: 85, attendees: 260, borough: 'Queens', type: 'lounge' }
  ];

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

  const getIntensityColor = (intensity: number) => {
    if (intensity > 90) return { bg: 'bg-red-500', glow: 'rgba(239, 68, 68, 0.6)' };
    if (intensity > 80) return { bg: 'bg-orange-500', glow: 'rgba(249, 115, 22, 0.5)' };
    return { bg: 'bg-yellow-500', glow: 'rgba(234, 179, 8, 0.4)' };
  };

  const filteredVenues = venues.filter(venue => 
    activeFilter === 'all' || venue.type === activeFilter
  );

  return (
    <section
      ref={sectionRef} 
      id="heatmap-section"
      className="section-base section-shadow section-fade-in section-fade-out dark-tint-overlay bg-slate-900 relative overflow-hidden section-separator"
      style={{
        backgroundImage: 'url("ChatGPT Image Aug 2, 2025, 06_59_39 PM.png")',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      <div className="absolute inset-0 bg-gradient-to-b from-orange-900/10 via-transparent to-red-900/10"></div>
      
      <div className="relative z-10 section-container">
        <div className={`text-center section-spacing-xl transform transition-all duration-1000 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'}`}>
          <h2 id="heatmap-section-heading" className="section-title bg-gradient-to-r from-orange-400 to-red-500 bg-clip-text text-transparent">
            🌆 Real-Time Heatmaps
          </h2>
          <p className="section-subtitle">
            Let users see where the party's poppin'—live and across all five boroughs.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 mb-12">
          <div className={`transform transition-all duration-1000 delay-200 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'}`}>
            <div className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-2xl p-6 border border-orange-500/20 hover:border-orange-500/40 transition-all duration-300">
              <div className="flex items-center gap-4 mb-4">
                <div className="p-3 bg-orange-500/20 rounded-full">
                  <TrendingUp className="text-orange-400 w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">NYC Borough Breakdown</h3>
                  <p className="text-gray-400">All five boroughs mapped</p>
                </div>
              </div>
              <p className="text-gray-300">Manhattan, Brooklyn, Queens, Bronx, Staten Island</p>
            </div>
          </div>

          <div className={`transform transition-all duration-1000 delay-400 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'}`}>
            <div className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-2xl p-6 border border-red-500/20 hover:border-red-500/40 transition-all duration-300">
              <div className="flex items-center gap-4 mb-4">
                <div className="p-3 bg-red-500/20 rounded-full">
                  <Flame className="text-red-400 w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">Color-Coded Activity</h3>
                  <p className="text-gray-400">Red = high, blue = chill, purple = heating up</p>
                </div>
              </div>
              <p className="text-gray-300">Real-time intensity visualization</p>
            </div>
          </div>

          <div className={`transform transition-all duration-1000 delay-600 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'}`}>
            <div className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-2xl p-6 border border-purple-500/20 hover:border-purple-500/40 transition-all duration-300">
              <div className="flex items-center gap-4 mb-4">
                <div className="p-3 bg-purple-500/20 rounded-full">
                  <Zap className="text-purple-400 w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">AI Predictive Trends</h3>
                  <p className="text-gray-400">Forecast crowd shifts</p>
                </div>
              </div>
              <p className="text-gray-300">Based on previous data patterns</p>
            </div>
          </div>
        </div>

        {/* Interactive Map Section */}
        <div className={`transform transition-all duration-1000 delay-800 ${isVisible ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}`}>
          <div className="bg-gradient-to-br from-slate-800 to-slate-700 rounded-3xl p-8 border border-red-500/20">
            {/* Borough Selector */}
            <div className="flex justify-center mb-6">
              <div className="flex gap-2 bg-slate-900 p-2 rounded-full">
                {boroughs.map((borough) => (
                  <button
                    key={borough}
                    onClick={() => setSelectedBorough(borough)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                      selectedBorough === borough
                        ? 'bg-red-500 text-white'
                        : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    {borough}
                  </button>
                ))}
              </div>
            </div>

            {/* Filter Toggle Bar */}
            <div className="mb-8 px-2 sm:px-4">
              <div className="heatmap-filters-mobile bg-slate-900 p-2 rounded-2xl overflow-x-auto">
                {filters.map((filter) => (
                  <button
                    key={filter.id}
                    onClick={() => setActiveFilter(filter.id)}
                    className={`filter-btn flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-medium transition-all duration-300 whitespace-nowrap ${
                      activeFilter === filter.id
                        ? 'bg-orange-500 text-white scale-105'
                        : 'text-gray-400 hover:text-white hover:bg-slate-700'
                    }`}
                  >
                    <span className="text-sm">{filter.icon}</span>
                    <span>{filter.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <h3 className="text-2xl font-bold text-white mb-6 text-center">Live New York CIty Heatmap</h3>
            
            <div className="relative bg-slate-900 rounded-2xl p-4 lg:p-8 h-64 lg:h-96 overflow-hidden">
              {/* NYC Heatmap Background Image */}
              <div 
                className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-95"
                style={{
                  backgroundImage: 'url("/images/LitLinkX_NYC_Heatmap_8K_fast.jpg")',
                  mixBlendMode: 'screen',
                  backgroundSize: 'cover',
                  backgroundPosition: 'center'
                }}
              />
              
              {/* Dark overlay for better contrast */}
              <div className="absolute inset-0 bg-gradient-to-br from-slate-900/70 via-transparent to-slate-900/50" />

              {/* City Grid Background */}
              <div className="absolute inset-0 opacity-10">
                <div className="grid grid-cols-12 grid-rows-8 h-full gap-1">
                  {[...Array(96)].map((_, i) => (
                    <div key={i} className="bg-gray-600 rounded-sm"></div>
                  ))}
                </div>
              </div>

              {/* Moving dots animation */}
              <div className="absolute inset-0">
                {[...Array(8)].map((_, i) => (
                  <div
                    key={i}
                    className="absolute w-1 h-1 bg-orange-400 rounded-full opacity-60"
                    style={{
                      left: `${Math.random() * 100}%`,
                      top: `${Math.random() * 100}%`,
                      animation: `float ${3 + Math.random() * 2}s ease-in-out infinite`,
                      animationDelay: `${Math.random() * 2}s`
                    }}
                  />
                ))}
              </div>

              {/* Venue Markers */}
              {filteredVenues.map((venue, index) => {
                const colors = getIntensityColor(venue.intensity);
                return (
                  <div
                    key={index}
                    className="absolute transform -translate-x-1/2 -translate-y-1/2 group cursor-pointer"
                    style={{
                      left: `${venue.x}%`,
                      top: `${venue.y}%`,
                      animationDelay: `${index * 200}ms`
                    }}
                  >
                    {/* Heat Glow */}
                    <div
                      className={`absolute inset-0 rounded-full blur-xl animate-pulse`}
                      style={{
                        width: `${venue.intensity / 2}px`,
                        height: `${venue.intensity / 2}px`,
                        marginLeft: `-${venue.intensity / 4}px`,
                        marginTop: `-${venue.intensity / 4}px`,
                        backgroundColor: colors.glow,
                        boxShadow: `0 0 20px ${colors.glow}`
                      }}
                    />
                    
                    {/* Venue Pin */}
                    <div className={`relative z-10 p-2 rounded-full border-2 ${colors.bg} border-white animate-bounce`}>
                      <MapPin className="w-4 h-4 text-white" />
                    </div>

                    {/* Tooltip */}
                    <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                      <div className="bg-slate-800 text-white px-3 py-2 rounded-lg text-sm whitespace-nowrap border border-gray-600">
                        <div className="font-bold">{venue.name}</div>
                        <div className="text-gray-300">{venue.attendees} people</div>
                        <div className={`font-semibold ${
                          venue.intensity > 90 ? 'text-red-400' : venue.intensity > 80 ? 'text-orange-400' : 'text-yellow-400'
                        }`}>
                          {venue.intensity}% lit 🔥
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Legend */}
              <div className="absolute bottom-2 right-2 lg:bottom-4 lg:right-4 bg-slate-800/90 rounded-lg p-2 lg:p-3 border border-gray-600">
                <div className="text-white text-sm font-semibold mb-2 flex items-center gap-2">
                  <Eye className="w-4 h-4" />
                  Heat Level
                </div>
                <div className="space-y-1 text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                    <span className="text-gray-300">90%+ Lit 🔥</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                    <span className="text-gray-300">80-89% Hot</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                    <span className="text-gray-300">70-79% Warm</span>
                  </div>
                </div>
              </div>

              {/* Interactive CTA */}
              <div className="absolute top-2 left-2 lg:top-4 lg:left-4 bg-orange-500/20 backdrop-blur-sm rounded-lg p-2 lg:p-3 border border-orange-500/30">
                <div className="flex items-center gap-2 text-orange-400">
                  <Filter className="w-4 h-4" />
                  <span className="text-sm font-medium">Explore the Map</span>
                </div>
                <p className="text-xs text-gray-300 mt-1">Click venues for details</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeatmapSection;