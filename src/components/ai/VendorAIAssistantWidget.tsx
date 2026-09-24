import React, { useState } from 'react';
import { aiAssistantService } from '../../services/aiAssistantService';
import { useLanguage } from '../../context/LanguageContext';
import { 
  Sparkles, 
  AlertTriangle, 
  HelpCircle, 
  ChevronDown, 
  ChevronUp, 
  Users, 
  Calendar,
  CheckCircle,
  MessageSquare,
  ShieldCheck
} from 'lucide-react';

interface VendorAIAssistantWidgetProps {
  vendorId: string;
}

export const VendorAIAssistantWidget: React.FC<VendorAIAssistantWidgetProps> = ({ vendorId }) => {
  const { language } = useLanguage();
  const [isExpanded, setIsExpanded] = useState(true);
  const [activeQuestionTab, setActiveQuestionTab] = useState<string | null>(null);

  const summary = aiAssistantService.analyzeVendorRequests(vendorId);

  return (
    <div className="bg-gradient-to-br from-plum-950 via-[#300548] to-[#1e0231] rounded-3xl p-5 sm:p-6 text-white shadow-lg border border-plum-800/60 space-y-4">
      {/* Header Bar */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gold-400 text-plum-950 flex items-center justify-center font-bold shadow-md">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-display font-bold text-base sm:text-lg text-white">
                {language === 'ta' ? 'ஹாவேண்ட்ரா AI வழிகாட்டி' : 'Haventra AI Booking Intelligence'}
              </h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-gold-400/20 text-gold-300 border border-gold-400/30">
                Decision Support
              </span>
            </div>
            <p className="text-xs text-plum-200">
              {language === 'ta' 
                ? 'முன்பதிவு கோரிக்கைகள் பகுப்பாய்வு & தேதி முரண்பாடு கண்டறிதல்' 
                : 'Automated booking request audit, capacity overview & conflict alerts'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          className="p-2 rounded-xl text-plum-300 hover:text-white hover:bg-white/10 transition-colors"
          aria-label="Toggle AI analysis"
        >
          {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </button>
      </div>

      {isExpanded && (
        <div className="space-y-4 pt-2 border-t border-white/10 animate-in fade-in">
          {/* Quick Stats Pill Row */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
              <span className="text-[10px] uppercase font-bold text-plum-300 block">Pending Enquiries</span>
              <span className="text-xl font-bold font-display text-gold-300">{summary.totalPending}</span>
            </div>
            <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
              <span className="text-[10px] uppercase font-bold text-plum-300 block">Estimated Guests</span>
              <span className="text-xl font-bold font-display text-white">{summary.totalGuests}</span>
            </div>
            <div className="col-span-2 sm:col-span-1 p-3 rounded-2xl bg-white/5 border border-white/10">
              <span className="text-[10px] uppercase font-bold text-plum-300 block">Scheduling Conflicts</span>
              <span className={`text-xl font-bold font-display ${summary.conflicts.length > 0 ? 'text-amber-400' : 'text-emerald-400'}`}>
                {summary.conflicts.length} {summary.conflicts.length > 0 ? 'Detected' : 'None'}
              </span>
            </div>
          </div>

          {/* Conflict Warning Alerts if Any */}
          {summary.conflicts.length > 0 && (
            <div className="space-y-2">
              {summary.conflicts.map((conflict, idx) => (
                <div 
                  key={idx}
                  className="p-3.5 rounded-2xl bg-amber-500/20 border border-amber-400/40 text-amber-200 text-xs flex items-start gap-3"
                >
                  <AlertTriangle className="w-5 h-5 text-amber-400 flex-shrink-0 mt-0.5" />
                  <div className="space-y-1">
                    <p className="font-bold text-amber-300">
                      Scheduling Conflict on {conflict.dateFormatted}!
                    </p>
                    <p className="text-xs text-amber-100/90 leading-relaxed">
                      You have <strong>{conflict.requestCount} competing enquiries</strong> for this date from: <em>{conflict.customerNames.join(', ')}</em>.
                      Accepting one will confirm that booking and lock the date. The other request should be reviewed or declined with a reason.
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Key Insights List */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-gold-300 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-gold-400" />
              <span>{language === 'ta' ? 'முக்கிய குறிப்புகள்' : 'Key Booking Insights'}</span>
            </h4>
            <div className="space-y-1.5 text-xs text-plum-100">
              {(language === 'ta' ? summary.insightsTa : summary.insights).map((insight, idx) => (
                <div key={idx} className="flex items-start gap-2 bg-white/5 p-2.5 rounded-xl border border-white/5">
                  <span className="text-gold-400 font-bold">•</span>
                  <span>{insight}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Suggested Customer Follow-up Questions */}
          {summary.suggestedQuestions.length > 0 && (
            <div className="space-y-2 pt-2">
              <h4 className="text-xs font-bold text-gold-300 uppercase tracking-wider flex items-center gap-1.5">
                <HelpCircle className="w-4 h-4 text-gold-400" />
                <span>Suggested Questions to Clarify with Customers:</span>
              </h4>

              <div className="space-y-2">
                {summary.suggestedQuestions.map((sq) => {
                  const isTabOpen = activeQuestionTab === sq.bookingId;
                  return (
                    <div key={sq.bookingId} className="rounded-2xl bg-white/5 border border-white/10 overflow-hidden">
                      <button
                        type="button"
                        onClick={() => setActiveQuestionTab(isTabOpen ? null : sq.bookingId)}
                        className="w-full p-3 text-left flex items-center justify-between text-xs font-bold hover:bg-white/5 transition-colors"
                      >
                        <span className="flex items-center gap-2">
                          <MessageSquare className="w-3.5 h-3.5 text-gold-400" />
                          <span>For: {sq.customerName}</span>
                        </span>
                        <span className="text-[10px] text-plum-300 font-normal">
                          {isTabOpen ? 'Hide' : 'Show 3 Questions'}
                        </span>
                      </button>

                      {isTabOpen && (
                        <div className="p-3 pt-0 space-y-1.5 text-xs text-plum-100 border-t border-white/5">
                          {(language === 'ta' ? sq.questionsTa : sq.questions).map((q, qIdx) => (
                            <div key={qIdx} className="flex items-start gap-2 pl-2">
                              <span className="text-gold-400 font-bold">{qIdx + 1}.</span>
                              <span>{q}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Safety Notice */}
          <div className="pt-2 text-[10px] text-plum-300 text-center italic border-t border-white/5">
            Haventra AI acts strictly as decision-support. All final decisions to Accept or Decline remain under vendor authority.
          </div>
        </div>
      )}
    </div>
  );
};
