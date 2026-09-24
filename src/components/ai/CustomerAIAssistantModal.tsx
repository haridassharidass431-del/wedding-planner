import React, { useState, useRef, useEffect } from 'react';
import { aiAssistantService, CustomerAiResponse } from '../../services/aiAssistantService';
import { useLanguage } from '../../context/LanguageContext';
import { Link } from 'react-router-dom';
import { formatINR } from '../../utils/currency';
import { 
  Sparkles, 
  X, 
  Send, 
  Bot, 
  User as UserIcon, 
  ArrowRight, 
  Building2, 
  HelpCircle,
  Minimize2,
  Maximize2
} from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  data?: CustomerAiResponse;
  timestamp: string;
}

export const CustomerAIAssistantModal: React.FC = () => {
  const { language, t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [inputQuery, setInputQuery] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const welcome = aiAssistantService.askCustomerAssistant('hello', language);
    return [
      {
        id: 'msg-welcome',
        sender: 'ai',
        text: language === 'ta' ? welcome.answerTa : welcome.answer,
        data: welcome,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ];
  });

  const chatBottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSend = (queryText?: string) => {
    const textToSend = queryText || inputQuery;
    if (!textToSend.trim()) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: textToSend.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    const aiRes = aiAssistantService.askCustomerAssistant(textToSend, language);
    const aiMsg: ChatMessage = {
      id: `ai-${Date.now()}`,
      sender: 'ai',
      text: language === 'ta' ? aiRes.answerTa : aiRes.answer,
      data: aiRes,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg, aiMsg]);
    setInputQuery('');
  };

  const QUICK_QUESTIONS = language === 'ta' ? [
    'திருவாரூரில் உள்ள சிறந்த மண்டபங்கள்',
    'ராயல் திருவாரூர் மஹால் மற்றும் காவேரி டெல்டா ஒப்பிடு',
    'ரூ.1,00,000க்கு கீழ் உள்ள திருமண மண்டபங்கள்',
    '1000க்கும் மேற்பட்ட விருந்தினர் கொள்ளளவு கொண்ட இடங்கள்'
  ] : [
    'Best wedding halls in Thiruvarur',
    'Compare Royal Thiruvarur and Cauvery Delta Grand',
    'Wedding halls under ₹1,00,000 per day',
    'Venues with 1000+ guest capacity'
  ];

  return (
    <>
      {/* Floating Action Bubble */}
      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-40 flex items-center gap-2.5 px-4 py-3 bg-gradient-to-r from-plum-900 to-plum-950 text-white rounded-full shadow-2xl hover:scale-105 transition-all border border-gold-400/40 group active:scale-95"
          aria-label="Open AI Wedding Assistant"
        >
          <div className="relative">
            <div className="w-8 h-8 rounded-full bg-gold-400 text-plum-950 flex items-center justify-center font-bold shadow-md">
              <Sparkles className="w-4 h-4" />
            </div>
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-400 rounded-full ring-2 ring-plum-950 animate-ping" />
          </div>
          <div className="text-left hidden sm:block">
            <span className="text-xs font-bold text-white block leading-tight">
              {t('aiAssistant')}
            </span>
            <span className="text-[10px] text-gold-300 block">
              {language === 'ta' ? 'உதவிக்கு தட்டவும்' : 'Ask anything'}
            </span>
          </div>
        </button>
      )}

      {/* Floating Chat Modal */}
      {isOpen && (
        <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 w-[calc(100vw-2rem)] sm:w-[420px] h-[550px] bg-white rounded-3xl shadow-2xl border border-plum-100 flex flex-col overflow-hidden animate-in zoom-in-95">
          {/* Header */}
          <div className="p-4 bg-gradient-to-r from-plum-950 via-plum-900 to-plum-950 text-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-2xl bg-gold-400 text-plum-950 flex items-center justify-center shadow-md">
                <Sparkles className="w-4.5 h-4.5" />
              </div>
              <div>
                <h3 className="font-display font-bold text-sm text-white flex items-center gap-1.5">
                  <span>{t('aiWeddingAssistant')}</span>
                  <span className="text-[9px] px-1.5 py-0.5 rounded bg-gold-400/20 text-gold-300 font-mono">AI 2.0</span>
                </h3>
                <p className="text-[10px] text-plum-200">
                  {language === 'ta' ? 'நேரடி மண்டப தரவு வழிகாட்டி' : 'Grounded venue intelligence & comparisons'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="p-1.5 rounded-xl text-plum-300 hover:text-white hover:bg-white/10 transition-colors"
              aria-label="Close assistant"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Chat Messages */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-50/50">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex gap-2.5 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {m.sender === 'ai' && (
                  <div className="w-7 h-7 rounded-xl bg-plum-100 text-plum-900 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] rounded-2xl p-3.5 text-xs sm:text-[13px] leading-relaxed space-y-3 ${
                    m.sender === 'user'
                      ? 'bg-plum-900 text-white rounded-tr-xs shadow-xs'
                      : 'bg-white border border-plum-100/80 text-slate-800 rounded-tl-xs shadow-xs'
                  }`}
                >
                  <div className="whitespace-pre-line">
                    {m.text}
                  </div>

                  {/* Comparison Highlights if provided */}
                  {m.data?.comparison && (
                    <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-2 text-[11px]">
                      <div className="p-2.5 rounded-xl bg-plum-50 border border-plum-100 space-y-1">
                        <span className="font-bold text-plum-950 block truncate">{m.data.comparison.vendorA.name}</span>
                        <ul className="text-[10px] text-slate-600 space-y-0.5 list-disc pl-3">
                          {m.data.comparison.highlightsA.map((h, idx) => (
                            <li key={idx}>{h}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="p-2.5 rounded-xl bg-gold-50 border border-gold-200/60 space-y-1">
                        <span className="font-bold text-amber-950 block truncate">{m.data.comparison.vendorB.name}</span>
                        <ul className="text-[10px] text-slate-600 space-y-0.5 list-disc pl-3">
                          {m.data.comparison.highlightsB.map((h, idx) => (
                            <li key={idx}>{h}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}

                  {/* Recommended Venues Mini Cards */}
                  {m.data?.recommendedVendors && m.data.recommendedVendors.length > 0 && (
                    <div className="pt-2 border-t border-slate-100 space-y-1.5">
                      <span className="text-[10px] font-bold uppercase text-slate-400 block">
                        Quick Venue Links:
                      </span>
                      <div className="space-y-1.5">
                        {m.data.recommendedVendors.slice(0, 3).map((v) => (
                          <Link
                            key={v.id}
                            to={`/vendor/${v.id}`}
                            onClick={() => setIsOpen(false)}
                            className="flex items-center justify-between p-2 rounded-xl bg-slate-50 hover:bg-plum-50 border border-slate-200/60 transition-colors group"
                          >
                            <div className="flex items-center gap-2 overflow-hidden">
                              <img
                                src={v.primaryImage}
                                alt={v.name}
                                className="w-8 h-8 rounded-lg object-cover flex-shrink-0"
                              />
                              <div className="truncate">
                                <span className="font-bold text-slate-900 block truncate group-hover:text-plum-900 text-xs">
                                  {v.name}
                                </span>
                                <span className="text-[10px] text-slate-500">
                                  {v.location} • {formatINR(v.startingPrice)}
                                </span>
                              </div>
                            </div>
                            <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-plum-900 flex-shrink-0 ml-1" />
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Suggested Follow-up chips */}
                  {m.data?.suggestedFollowUps && (
                    <div className="pt-2 flex flex-wrap gap-1">
                      {(language === 'ta' && m.data.suggestedFollowUpsTa 
                        ? m.data.suggestedFollowUpsTa 
                        : m.data.suggestedFollowUps
                      ).map((chip, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleSend(chip)}
                          className="text-[10px] bg-plum-50 hover:bg-plum-100 text-plum-900 px-2.5 py-1 rounded-lg font-medium border border-plum-200/60 transition-colors text-left"
                        >
                          + {chip}
                        </button>
                      ))}
                    </div>
                  )}

                  <span className={`text-[9px] block text-right ${m.sender === 'user' ? 'text-plum-200' : 'text-slate-400'}`}>
                    {m.timestamp}
                  </span>
                </div>

                {m.sender === 'user' && (
                  <div className="w-7 h-7 rounded-xl bg-plum-900 text-white flex items-center justify-center flex-shrink-0 mt-0.5">
                    <UserIcon className="w-4 h-4" />
                  </div>
                )}
              </div>
            ))}
            <div ref={chatBottomRef} />
          </div>

          {/* Quick Starter Chips */}
          <div className="px-3 py-2 bg-white border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto scrollbar-none">
            {QUICK_QUESTIONS.map((q, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleSend(q)}
                className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-plum-50 text-slate-700 hover:text-plum-900 text-[11px] whitespace-nowrap transition-colors flex-shrink-0 border border-slate-200"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input Footer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-3 bg-white border-t border-slate-100 flex items-center gap-2"
          >
            <input
              type="text"
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              placeholder={language === 'ta' ? 'மண்டபம் அல்லது பட்ஜெட் பற்றி கேட்கவும்...' : 'Ask about halls, budget, dates or comparisons...'}
              className="flex-1 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:bg-white focus:ring-2 focus:ring-plum-600 focus:outline-none"
            />
            <button
              type="submit"
              disabled={!inputQuery.trim()}
              className="p-2.5 bg-plum-900 hover:bg-plum-950 disabled:bg-slate-200 text-white rounded-xl shadow-sm transition-all flex-shrink-0"
              aria-label="Send query"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};
