import React, { useEffect } from 'react';

const SkipAgentCustomizer = () => {
  useEffect(() => {
    // Wait for Skip agent to load
    const initializeSkipAgent = () => {
      // Check if Skip agent is available
      if (typeof window !== 'undefined' && (window as any).SkipAgent) {
        const skipAgent = (window as any).SkipAgent;
        
        // Customize the agent appearance to match cyberpunk theme
        skipAgent.customize({
          // Theme configuration
          theme: {
            primaryColor: '#00D4FF', // Electric blue
            secondaryColor: '#FF0080', // Magenta pink
            backgroundColor: 'rgba(10, 5, 43, 0.95)', // Deep space with transparency
            textColor: '#FFFFFF',
            borderRadius: '16px',
            fontFamily: 'Orbitron, Exo 2, Rajdhani, system-ui, sans-serif',
            
            // Cyberpunk styling
            backdropFilter: 'blur(16px)',
            border: '1px solid rgba(0, 212, 255, 0.3)',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4), 0 0 20px rgba(0, 212, 255, 0.2)',
            
            // Button styling
            buttonStyle: {
              background: 'linear-gradient(135deg, #FF0080, #8B5CF6)',
              border: 'none',
              borderRadius: '8px',
              color: '#FFFFFF',
              fontWeight: '600',
              textTransform: 'uppercase',
              letterSpacing: '0.05em',
              transition: 'all 0.3s ease',
              boxShadow: '0 0 15px rgba(255, 0, 128, 0.3)'
            },
            
            // Input styling
            inputStyle: {
              backgroundColor: 'rgba(30, 27, 60, 0.8)',
              border: '1px solid rgba(139, 92, 246, 0.3)',
              borderRadius: '8px',
              color: '#FFFFFF',
              padding: '12px 16px',
              fontSize: '14px'
            }
          },
          
          // Position and behavior
          position: 'bottom-left', // Changed from bottom-right to avoid conflict with back-to-top
          offset: {
            x: 24,
            y: 24
          },
          
          // Agent personality and context
          context: {
            businessName: 'LitLinkX',
            businessType: 'Nightlife Technology Platform',
            description: 'AI-powered nightlife discovery, NFC technology, and real-time social networking platform',
            features: [
              'QR Code Check-ins with LitPoints rewards',
              'NFC LitBands for contactless venue access',
              'Real-time venue heatmaps and crowd analytics',
              'AI-powered event recommendations',
              'Subscription tiers from Free to Diamond ($5K/month)',
              'Ambassador program for content creators',
              'Venue partnership opportunities',
              'Investment opportunities available'
            ],
            tone: 'friendly, knowledgeable, and excited about nightlife technology',
            specialInstructions: [
              'Use nightlife and tech terminology naturally',
              'Mention LitPoints rewards when relevant',
              'Suggest appropriate subscription tiers based on user needs',
              'Direct users to relevant sections of the website',
              'Be enthusiastic about the future of nightlife'
            ]
          },
          
          // Welcome message
          welcomeMessage: "Hey! 👋 I'm your LitLinkX guide. Ask me anything about our nightlife tech, LitBands, subscription tiers, or how to get started!",
          
          // Suggested questions
          suggestedQuestions: [
            "What are LitPoints and how do I earn them?",
            "Tell me about the LitBand NFC devices",
            "What subscription tier is right for me?",
            "How do I become a venue partner?",
            "What's the ambassador program about?",
            "Are there investment opportunities?"
          ],
          
          // Appearance customization
          appearance: {
            chatBubbleStyle: {
              background: 'rgba(30, 27, 60, 0.9)',
              border: '1px solid rgba(0, 212, 255, 0.3)',
              borderRadius: '16px',
              backdropFilter: 'blur(12px)',
              boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3), 0 0 20px rgba(0, 212, 255, 0.1)',
              color: '#FFFFFF',
              fontSize: '14px',
              lineHeight: '1.5'
            },
            
            agentAvatarStyle: {
              background: 'linear-gradient(135deg, #00D4FF, #FF0080)',
              border: '2px solid rgba(255, 255, 255, 0.2)',
              borderRadius: '50%',
              boxShadow: '0 0 20px rgba(0, 212, 255, 0.4)',
              width: '48px',
              height: '48px'
            },
            
            chatWindowStyle: {
              background: 'rgba(10, 5, 43, 0.95)',
              border: '1px solid rgba(139, 92, 246, 0.3)',
              borderRadius: '20px',
              backdropFilter: 'blur(16px)',
              boxShadow: '0 12px 48px rgba(0, 0, 0, 0.5), 0 0 30px rgba(139, 92, 246, 0.2)',
              maxWidth: '380px',
              maxHeight: '500px'
            }
          },
          
          // Mobile optimizations
          mobile: {
            position: 'bottom-left',
            offset: { x: 16, y: 16 },
            maxWidth: 'calc(100vw - 32px)',
            maxHeight: 'calc(100vh - 100px)',
            fontSize: '14px'
          }
        });
        
        // Add custom CSS for additional styling
        const customStyles = document.createElement('style');
        customStyles.textContent = `
          /* Skip Agent Cyberpunk Customization */
          .skip-agent-container {
            font-family: 'Orbitron', 'Exo 2', 'Rajdhani', system-ui, sans-serif !important;
          }
          
          .skip-agent-button {
            background: linear-gradient(135deg, #00D4FF, #FF0080) !important;
            border: 2px solid rgba(255, 255, 255, 0.2) !important;
            box-shadow: 0 0 20px rgba(0, 212, 255, 0.4) !important;
            transition: all 0.3s ease !important;
          }
          
          .skip-agent-button:hover {
            transform: scale(1.05) !important;
            box-shadow: 0 0 30px rgba(0, 212, 255, 0.6) !important;
          }
          
          .skip-agent-chat {
            background: rgba(10, 5, 43, 0.95) !important;
            border: 1px solid rgba(139, 92, 246, 0.3) !important;
            backdrop-filter: blur(16px) !important;
            box-shadow: 0 12px 48px rgba(0, 0, 0, 0.5), 0 0 30px rgba(139, 92, 246, 0.2) !important;
          }
          
          .skip-agent-message {
            background: rgba(30, 27, 60, 0.8) !important;
            border: 1px solid rgba(0, 212, 255, 0.2) !important;
            color: #FFFFFF !important;
          }
          
          .skip-agent-input {
            background: rgba(30, 27, 60, 0.8) !important;
            border: 1px solid rgba(139, 92, 246, 0.3) !important;
            color: #FFFFFF !important;
          }
          
          .skip-agent-input:focus {
            border-color: rgba(0, 212, 255, 0.6) !important;
            box-shadow: 0 0 15px rgba(0, 212, 255, 0.3) !important;
          }
          
          .skip-agent-send-button {
            background: linear-gradient(135deg, #FF0080, #8B5CF6) !important;
            border: none !important;
            color: #FFFFFF !important;
            font-weight: 600 !important;
            text-transform: uppercase !important;
            letter-spacing: 0.05em !important;
          }
          
          .skip-agent-send-button:hover {
            box-shadow: 0 0 20px rgba(255, 0, 128, 0.5) !important;
            transform: scale(1.02) !important;
          }
          
          /* Mobile responsiveness for Skip agent */
          @media (max-width: 768px) {
            .skip-agent-chat {
              max-width: calc(100vw - 32px) !important;
              max-height: calc(100vh - 120px) !important;
              margin: 16px !important;
            }
            
            .skip-agent-button {
              width: 56px !important;
              height: 56px !important;
            }
          }
          
          /* Ensure agent doesn't conflict with back-to-top button */
          .skip-agent-container {
            z-index: 45 !important; /* Lower than back-to-top (50) */
          }
          
          /* Neon glow animation for agent */
          .skip-agent-button {
            animation: agentGlow 3s ease-in-out infinite alternate !important;
          }
          
          @keyframes agentGlow {
            0% {
              box-shadow: 0 0 20px rgba(0, 212, 255, 0.4) !important;
            }
            100% {
              box-shadow: 0 0 30px rgba(0, 212, 255, 0.6), 0 0 40px rgba(255, 0, 128, 0.3) !important;
            }
          }
        `;
        document.head.appendChild(customStyles);
        
        console.log('Skip agent customized with cyberpunk theme');
      } else {
        // Retry after a short delay if agent isn't loaded yet
        setTimeout(initializeSkipAgent, 500);
      }
    };
    
    // Initialize when component mounts
    initializeSkipAgent();
    
    // Cleanup function
    return () => {
      // Remove custom styles if component unmounts
      const customStyles = document.querySelector('style[data-skip-agent-custom]');
      if (customStyles) {
        customStyles.remove();
      }
    };
  }, []);

  return null; // This component doesn't render anything visible
};

export default SkipAgentCustomizer;