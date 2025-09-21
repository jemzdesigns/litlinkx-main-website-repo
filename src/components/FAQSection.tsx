import React, { useState, useEffect, useRef } from 'react';
import { Search, MessageCircle, Send, ThumbsUp, ThumbsDown, Loader2, Mail, HelpCircle, Sparkles } from 'lucide-react';
import SectionBackground from './SectionBackground';
import { getFaqs, askQuestion, searchFaqs, markFAQHelpful, type FAQ, type FAQQuestion } from '../lib/supabase';
import { validateEmail, validateRequired, sanitizeInput, rateLimiter } from '../utils/validation';

const FAQSection = () => {
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [messages, setMessages] = useState<Array<{id: string, type: 'user' | 'bot', content: string, timestamp: Date}>>([]);
  const [currentQuestion, setCurrentQuestion] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [filteredFaqs, setFilteredFaqs] = useState<FAQ[]>([]);
  const [expandedFaq, setExpandedFaq] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const categories = ['All', 'General', 'LitPoints', 'LitBands', 'Safety', 'Venues', 'Subscriptions'];
  const suggestedTopics = [
    'Subscriptions', 'LitPoints', 'LitBands', 'Safety', 'Venues'
  ];

  useEffect(() => {
    loadFaqs();
  }, []);

  useEffect(() => {
    filterFaqs();
  }, [faqs, searchTerm, selectedCategory]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadFaqs = async () => {
    try {
      const data = await getFaqs({ limit: 50 });
      setFaqs(data);
    } catch (error) {
      console.error('Error loading FAQs:', error);
    }
  };

  const filterFaqs = () => {
    let filtered = faqs;

    if (selectedCategory !== 'All') {
      filtered = filtered.filter(faq => faq.category === selectedCategory);
    }

    if (searchTerm.trim()) {
      const search = searchTerm.toLowerCase();
      filtered = filtered.filter(faq => 
        faq.question.toLowerCase().includes(search) || 
        faq.answer.toLowerCase().includes(search) ||
        faq.tags?.some(tag => tag.toLowerCase().includes(search))
      );
    }

    setFilteredFaqs(filtered);
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleQuestionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!currentQuestion.trim() || currentQuestion.length < 10) {
      return;
    }

    // Rate limiting
    if (!rateLimiter.canAttempt('faq-anonymous')) {
      const userMessage = {
        id: Date.now().toString(),
        type: 'user' as const,
        content: currentQuestion,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, userMessage]);

      setTimeout(() => {
        const botMessage = {
          id: (Date.now() + 1).toString(),
          type: 'bot' as const,
          content: 'Please wait a moment before asking another question.',
          timestamp: new Date()
        };
        setMessages(prev => [...prev, botMessage]);
      }, 500);

      setCurrentQuestion('');
      return;
    }

    setIsSubmitting(true);
    setIsTyping(true);

    const userMessage = {
      id: Date.now().toString(),
      type: 'user' as const,
      content: currentQuestion,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, userMessage]);

    try {
      // Search for existing answers
      const matches = await searchFaqs(currentQuestion);
      
      if (matches && matches.length > 0) {
        // Found a match
        setTimeout(() => {
          setIsTyping(false);
          const botMessage = {
            id: (Date.now() + 1).toString(),
            type: 'bot' as const,
            content: matches[0].answer,
            timestamp: new Date()
          };
          setMessages(prev => [...prev, botMessage]);

          // Add helpful question
          setTimeout(() => {
            const helpfulMessage = {
              id: (Date.now() + 2).toString(),
              type: 'bot' as const,
              content: `Was this helpful? 👍 👎`,
              timestamp: new Date()
            };
            setMessages(prev => [...prev, helpfulMessage]);
          }, 1000);
        }, 1500);

        // Save question with matched FAQ
        await askQuestion({
          question: sanitizeInput(currentQuestion),
          matched_faq_id: matches[0].id
        });
      } else {
        // No match found - save as pending
        setTimeout(() => {
          setIsTyping(false);
          const botMessage = {
            id: (Date.now() + 1).toString(),
            type: 'bot' as const,
            content: "Got it! We'll review your question and get back to you soon. Thanks for helping us improve our FAQ!",
            timestamp: new Date()
          };
          setMessages(prev => [...prev, botMessage]);
        }, 1500);

        await askQuestion({
          question: sanitizeInput(currentQuestion),
        });
      }
    } catch (error) {
      console.error('Error submitting question:', error);
      setTimeout(() => {
        setIsTyping(false);
        const botMessage = {
          id: (Date.now() + 1).toString(),
          type: 'bot' as const,
          content: "Sorry, there was an error processing your question. Please try again.",
          timestamp: new Date()
        };
        setMessages(prev => [...prev, botMessage]);
      }, 1500);
    }

    setCurrentQuestion('');
    setIsSubmitting(false);
  };

  const handleTopicClick = (topic: string) => {
    setCurrentQuestion(`Tell me about ${topic}`);
  };

  const handleFaqHelpful = async (faqId: string) => {
    try {
      await markFAQHelpful(faqId);
      // Update local state
      setFaqs(prev => prev.map(faq => 
        faq.id === faqId 
          ? { ...faq, helpful_count: (faq.helpful_count || 0) + 1 }
          : faq
      ));
    } catch (error) {
      console.error('Error marking FAQ as helpful:', error);
    }
  };

  return (
    <section className="section-base section-shadow section-fade-in section-fade-out relative overflow-hidden min-h-screen section-separator" id="faqs">
      <SectionBackground src="/images/llx-section-bg.png" />
      
      <div className="relative z-10 section-container">
        {/* Header */}
        <div className="text-center section-spacing-xl">
          <div className="flex items-center justify-center gap-3 mb-4">
            <HelpCircle className="w-12 h-12 text-electric-blue animate-pulse" />
            <Sparkles className="w-8 h-8 text-magenta-pink animate-twinkle" />
          </div>
          <h2 className="section-title bg-gradient-to-r from-electric-blue to-magenta-pink bg-clip-text text-transparent">
            FAQs & Live Help
          </h2>
          <p className="section-subtitle">
            Ask us anything about LitLinkX. If we've answered it before, you'll see it instantly.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* FAQ Chat Widget - Left Column */}
          <div className="cyberpunk-card rounded-3xl p-8 border border-electric-blue/30 hover:border-electric-blue/50 transition-all duration-300">
            <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
              <MessageCircle className="w-6 h-6 text-electric-blue" />
              FAQ Chat
            </h3>

            {/* Messages */}
            <div className="bg-slate-900/50 rounded-2xl p-4 h-80 overflow-y-auto mb-6 space-y-4 custom-scrollbar">
              {messages.length === 0 && (
                <div className="text-center text-gray-400 mt-12">
                  <HelpCircle className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>Ask me anything about LitLinkX!</p>
                  <p className="text-sm mt-2">Try one of the suggested topics below</p>
                </div>
              )}
              
              {messages.map((message) => (
                <div key={message.id} className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-xs px-4 py-2 rounded-2xl ${
                    message.type === 'user'
                      ? 'bg-gradient-to-r from-electric-blue to-cyan-500 text-white'
                      : 'bg-slate-800 text-gray-100 border border-slate-600'
                  }`}>
                    <p className="text-sm">{message.content}</p>
                    <p className="text-xs opacity-70 mt-1">
                      {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              ))}

              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-slate-800 border border-slate-600 px-4 py-2 rounded-2xl">
                    <div className="flex items-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin text-electric-blue" />
                      <span className="text-gray-300 text-sm">Typing...</span>
                    </div>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Suggested Topics */}
            {messages.length === 0 && (
              <div className="mb-4">
                <p className="text-sm text-gray-400 mb-2">Quick topics:</p>
                <div className="flex flex-wrap gap-2">
                  {suggestedTopics.map((topic) => (
                    <button
                      key={topic}
                      onClick={() => handleTopicClick(topic)}
                      className="px-3 py-1 bg-electric-blue/20 text-electric-blue text-sm rounded-full border border-electric-blue/30 hover:bg-electric-blue/30 transition-all duration-300"
                    >
                      {topic}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Input Form */}
            <form onSubmit={handleQuestionSubmit} className="space-y-4">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={currentQuestion}
                  onChange={(e) => setCurrentQuestion(e.target.value)}
                  placeholder="Type your question…"
                  className="flex-1 px-4 py-3 bg-slate-800 border border-slate-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-electric-blue"
                  disabled={isSubmitting}
                  minLength={10}
                  maxLength={500}
                />
                <button
                  type="submit"
                  disabled={isSubmitting || !currentQuestion.trim() || currentQuestion.length < 10}
                  className="px-6 py-3 bg-gradient-to-r from-electric-blue to-cyan-500 text-white font-semibold rounded-lg hover:scale-105 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                >
                  {isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
                </button>
              </div>

              <p className="text-xs text-gray-500">
                💡 Ask anything about LitLinkX - no signup required! We typically respond within minutes.
              </p>
            </form>
          </div>

          {/* Top FAQs - Right Column */}
          <div className="cyberpunk-card rounded-3xl p-8 border border-magenta-pink/30 hover:border-magenta-pink/50 transition-all duration-300">
            <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
              <Search className="w-6 h-6 text-magenta-pink" />
              Popular Questions
            </h3>

            {/* Search and Filter */}
            <div className="space-y-4 mb-6">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search questions... e.g., 'how much does it cost?'"
                  className="w-full pl-12 pr-4 py-3 bg-slate-800 border border-slate-600 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-magenta-pink"
                />
              </div>

              <div className="flex gap-2 flex-wrap">
                {categories.map((category) => (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={`px-3 py-1 text-sm rounded-full border transition-all duration-300 ${
                      selectedCategory === category
                        ? 'bg-magenta-pink/20 text-magenta-pink border-magenta-pink/30'
                        : 'bg-slate-700 text-gray-300 border-slate-600 hover:border-slate-500'
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>

            {/* FAQ List */}
            <div className="space-y-3 max-h-96 overflow-y-auto custom-scrollbar">
              {filteredFaqs.length === 0 ? (
                <div className="text-center text-gray-400 py-8">
                  <HelpCircle className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p>No questions match your search. Try different keywords or ask us directly!</p>
                </div>
              ) : (
                filteredFaqs.map((faq) => (
                  <div key={faq.id} className="bg-slate-800/50 rounded-lg border border-slate-600">
                    <button
                      onClick={() => setExpandedFaq(expandedFaq === faq.id ? null : faq.id)}
                      className="w-full p-4 text-left hover:bg-slate-700/30 transition-all duration-300 rounded-lg"
                    >
                      <div className="flex justify-between items-start">
                        <h4 className="font-semibold text-white text-sm">{faq.question}</h4>
                        <div className="flex items-center gap-2 text-xs text-gray-400 ml-4">
                          <ThumbsUp className="w-3 h-3" />
                          <span>{faq.helpful_count || 0}</span>
                        </div>
                      </div>
                      {faq.tags && faq.tags.length > 0 && (
                        <div className="flex gap-1 mt-2">
                          {faq.tags.slice(0, 3).map((tag) => (
                            <span key={tag} className="px-2 py-1 bg-slate-700 text-xs text-gray-300 rounded">
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </button>
                    
                    {expandedFaq === faq.id && (
                      <div className="px-4 pb-4">
                        <div className="bg-slate-900 rounded p-3 mb-3">
                          <p className="text-gray-200 text-sm leading-relaxed">{faq.answer}</p>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleFaqHelpful(faq.id!)}
                              className="flex items-center gap-1 px-2 py-1 text-xs text-green-400 hover:bg-green-400/10 rounded transition-all duration-300"
                            >
                              <ThumbsUp className="w-3 h-3" />
                              Helpful
                            </button>
                            <button className="flex items-center gap-1 px-2 py-1 text-xs text-gray-400 hover:bg-gray-400/10 rounded transition-all duration-300">
                              <ThumbsDown className="w-3 h-3" />
                              Not helpful
                            </button>
                          </div>
                          <span className="text-xs text-gray-500">{faq.category}</span>
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        
      </div>
    </section>
  );
};

export default FAQSection;