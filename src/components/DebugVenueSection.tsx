import React, { useEffect, useState } from 'react';

const DebugVenueSection = () => {
  const [debugInfo, setDebugInfo] = useState({
    isVisible: false,
    scrollY: 0,
    sectionTop: 0,
    sectionHeight: 0,
    viewportHeight: 0,
    intersectionRatio: 0
  });

  useEffect(() => {
    const updateDebugInfo = () => {
      const venueSection = document.querySelector('[data-section="venue"]') as HTMLElement;
      if (venueSection) {
        const rect = venueSection.getBoundingClientRect();
        const scrollY = window.scrollY;
        const viewportHeight = window.innerHeight;
        
        setDebugInfo({
          isVisible: rect.top < viewportHeight && rect.bottom > 0,
          scrollY: scrollY,
          sectionTop: rect.top + scrollY,
          sectionHeight: rect.height,
          viewportHeight: viewportHeight,
          intersectionRatio: Math.max(0, Math.min(1, 
            (Math.min(rect.bottom, viewportHeight) - Math.max(rect.top, 0)) / Math.min(rect.height, viewportHeight)
          ))
        });
      }
    };

    const handleScroll = () => {
      updateDebugInfo();
    };

    const handleResize = () => {
      updateDebugInfo();
    };

    updateDebugInfo();
    window.addEventListener('scroll', handleScroll);
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Only show debug panel in development
  if (process.env.NODE_ENV !== 'development') {
    return null;
  }

  return (
    <div style={{
      position: 'fixed',
      top: '10px',
      left: '10px',
      background: 'rgba(0, 0, 0, 0.8)',
      color: 'white',
      padding: '10px',
      borderRadius: '5px',
      fontSize: '12px',
      zIndex: 9999,
      fontFamily: 'monospace',
      maxWidth: '300px'
    }}>
      <h4>Venue Section Debug</h4>
      <div>Visible: {debugInfo.isVisible ? '✅' : '❌'}</div>
      <div>Scroll Y: {Math.round(debugInfo.scrollY)}px</div>
      <div>Section Top: {Math.round(debugInfo.sectionTop)}px</div>
      <div>Section Height: {Math.round(debugInfo.sectionHeight)}px</div>
      <div>Viewport Height: {debugInfo.viewportHeight}px</div>
      <div>Intersection: {Math.round(debugInfo.intersectionRatio * 100)}%</div>
      
      <div style={{ marginTop: '10px' }}>
        <strong>Quick Tests:</strong>
        <button onClick={() => {
          const section = document.querySelector('[data-section="venue"]') as HTMLElement;
          if (section) {
            section.style.visibility = 'visible';
            section.style.opacity = '1';
            section.style.display = 'block';
          }
        }} style={{ display: 'block', margin: '5px 0', padding: '2px 5px' }}>
          Force Show Section
        </button>
        <button onClick={() => {
          document.querySelectorAll('.venue-section .cyberpunk-card').forEach(card => {
            (card as HTMLElement).style.visibility = 'visible';
            (card as HTMLElement).style.opacity = '1';
            (card as HTMLElement).style.transform = 'translateY(0)';
          });
        }} style={{ display: 'block', margin: '5px 0', padding: '2px 5px' }}>
          Force Show Cards
        </button>
      </div>
    </div>
  );
};

export default DebugVenueSection;