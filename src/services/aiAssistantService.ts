import { vendorService } from './vendorService';
import { availabilityService } from './availabilityService';
import { bookingService } from './bookingService';
import { Vendor } from '../types/vendor';
import { BookingEnquiry } from '../types/booking';
import { formatINR } from '../utils/currency';
import { formatDisplayDate } from '../utils/date';

export interface CustomerAiResponse {
  answer: string;
  answerTa: string;
  suggestedFollowUps?: string[];
  suggestedFollowUpsTa?: string[];
  recommendedVendors?: Vendor[];
  comparison?: {
    vendorA: Vendor;
    vendorB: Vendor;
    highlightsA: string[];
    highlightsB: string[];
  };
}

export interface VendorRequestSummary {
  totalPending: number;
  totalConfirmed: number;
  totalGuests: number;
  conflicts: {
    date: string;
    dateFormatted: string;
    requestCount: number;
    enquiryIds: string[];
    customerNames: string[];
  }[];
  insights: string[];
  insightsTa: string[];
  suggestedQuestions: {
    bookingId: string;
    customerName: string;
    questions: string[];
    questionsTa: string[];
  }[];
}

export const aiAssistantService = {
  /**
   * Customer AI Advisor: Answers questions regarding halls, budgets, availability, locations,
   * facilities, and comparisons using grounded live data.
   */
  askCustomerAssistant(query: string, language: 'en' | 'ta' = 'en'): CustomerAiResponse {
    const q = query.toLowerCase().trim();
    const allVendors = vendorService.getAll();
    const weddingHalls = allVendors.filter(v => v.category === 'wedding-hall' || v.category === 'party-hall');

    // 1. Comparison Queries: e.g. "compare Royal Thiruvarur and Cauvery Delta"
    if (q.includes('compare') || q.includes('versus') || q.includes('vs') || q.includes('ஒப்பிடு')) {
      const matched = weddingHalls.filter(v => 
        q.includes(v.name.toLowerCase()) || 
        q.includes(v.location.toLowerCase())
      );

      const vA = matched[0] || weddingHalls[0];
      const vB = matched[1] || weddingHalls[1] || weddingHalls[0];

      return {
        answer: `Here is a side-by-side comparison between **${vA.name}** and **${vB.name}**:\n\n` +
          `• **${vA.name}**: Seating capacity for ${vA.capacity || 800} guests, starting at ${formatINR(vA.startingPrice)}/${vA.priceUnit} in ${vA.location}. Key amenities include ${vA.facilities?.slice(0, 3).join(', ')}.\n\n` +
          `• **${vB.name}**: Seating capacity for ${vB.capacity || 600} guests, starting at ${formatINR(vB.startingPrice)}/${vB.priceUnit} in ${vB.location}. Key amenities include ${vB.facilities?.slice(0, 3).join(', ')}.\n\n` +
          `*Recommendation*: Choose **${(vA.capacity || 0) >= (vB.capacity || 0) ? vA.name : vB.name}** if expecting larger gatherings, or **${vA.startingPrice <= vB.startingPrice ? vA.name : vB.name}** for optimal budget balance.`,
        answerTa: `**${vA.name}** மற்றும் **${vB.name}** மண்டபங்களின் நேரடி ஒப்பீடு:\n\n` +
          `• **${vA.name}**: ${vA.capacity || 800} விருந்தினர்கள் அமரும் வசதி, நாள் வாடகை ${formatINR(vA.startingPrice)} (${vA.location}). முக்கிய வசதிகள்: ${vA.facilities?.slice(0, 3).join(', ')}.\n\n` +
          `• **${vB.name}**: ${vB.capacity || 600} விருந்தினர்கள் அமரும் வசதி, நாள் வாடகை ${formatINR(vB.startingPrice)} (${vB.location}). முக்கிய வசதிகள்: ${vB.facilities?.slice(0, 3).join(', ')}.\n\n` +
          `*பரிந்துரை*: அதிக விருந்தினர்களுக்கு **${(vA.capacity || 0) >= (vB.capacity || 0) ? vA.name : vB.name}** சிறந்த தேர்வு. சிக்கனமான திட்டமிடலுக்கு **${vA.startingPrice <= vB.startingPrice ? vA.name : vB.name}** பரிந்துரைக்கப்படுகிறது.`,
        recommendedVendors: [vA, vB],
        comparison: {
          vendorA: vA,
          vendorB: vB,
          highlightsA: [`Capacity: ${vA.capacity} guests`, `Price: ${formatINR(vA.startingPrice)}`, `Location: ${vA.location}`],
          highlightsB: [`Capacity: ${vB.capacity} guests`, `Price: ${formatINR(vB.startingPrice)}`, `Location: ${vB.location}`]
        },
        suggestedFollowUps: [
          `Check live date availability for ${vA.name}`,
          `Check live date availability for ${vB.name}`,
          `Show catering options in ${vA.location}`
        ],
        suggestedFollowUpsTa: [
          `${vA.name} மண்டபத்தின் தேதிகள் இருப்பு பார்க்கவும்`,
          `${vB.name} மண்டபத்தின் தேதிகள் இருப்பு பார்க்கவும்`,
          `${vA.location} உணவு கேட்டரிங் சேவைகளை பார்க்கவும்`
        ]
      };
    }

    // 2. Budget Specific Queries: e.g. "budget under 1 lakh", "affordable", "cheap"
    if (q.includes('budget') || q.includes('cheap') || q.includes('price') || q.includes('lakh') || q.includes('கட்டணம்') || q.includes('விலை')) {
      const budgetHalls = [...weddingHalls].sort((a, b) => a.startingPrice - b.startingPrice);
      const top3 = budgetHalls.slice(0, 3);

      return {
        answer: `Here are the most cost-effective wedding and banquet halls available on Haventra:\n\n` +
          top3.map(h => `• **${h.name}** (${h.location}): Starting from **${formatINR(h.startingPrice)}** per day. Seating: ${h.capacity} guests.`).join('\n') +
          `\n\nAll pricing is transparent with direct booking request options. You can click on any venue to inspect date availability.`,
        answerTa: `ஹாவேண்ட்ராவில் மிகவும் நியாயமான வாடகையில் உள்ள சிறந்த திருமண மற்றும் பார்ட்டி மண்டபங்கள்:\n\n` +
          top3.map(h => `• **${h.name}** (${h.location}): ஆரம்ப வாடகை **${formatINR(h.startingPrice)}** ஒரு நாளுக்கு. கொள்ளளவு: ${h.capacity} விருந்தினர்கள்.`).join('\n') +
          `\n\nஅனைத்து கட்டணங்களும் வெளிப்படையானவை. எந்த மண்டபத்தையும் தேர்ந்தெடுத்து காலண்டர் தேதிகளை பார்க்கலாம்.`,
        recommendedVendors: top3,
        suggestedFollowUps: [
          'Show halls with AC dining and parking',
          'Compare top two budget venues',
          'Find catering services'
        ],
        suggestedFollowUpsTa: [
          'ஏசி டைனிங் மற்றும் பார்க்கிங் உள்ள மண்டபங்கள்',
          'இரண்டு சிக்கன மண்டபங்களை ஒப்பிடுக',
          'கேட்டரிங் சேவைகளை காண்க'
        ]
      };
    }

    // 3. Location Queries: e.g. "Thiruvarur", "Thanjavur", "Nagapattinam", "Mayiladuthurai"
    const locationMatch = ['thiruvarur', 'thanjavur', 'nagapattinam', 'mayiladuthurai', 'thiruthuraipoondi', 'திருவாரூர்', 'தஞ்சாவூர்', 'நாகப்பட்டினம்'].find(loc => q.includes(loc));
    if (locationMatch) {
      const englishLocName = 
        locationMatch.includes('thiruvarur') || locationMatch.includes('திருவாரூர்') ? 'Thiruvarur' :
        locationMatch.includes('thanjavur') || locationMatch.includes('தஞ்சாவூர்') ? 'Thanjavur' :
        locationMatch.includes('nagapattinam') || locationMatch.includes('நாகப்பட்டினம்') ? 'Nagapattinam' :
        locationMatch.includes('mayiladuthurai') ? 'Mayiladuthurai' : 'Thiruthuraipoondi';

      const locHalls = weddingHalls.filter(v => v.location.toLowerCase().includes(englishLocName.toLowerCase()));

      return {
        answer: `We found **${locHalls.length} verified venues** in **${englishLocName}**:\n\n` +
          locHalls.map(h => `• **${h.name}**: ${h.capacity} capacity, ${formatINR(h.startingPrice)}/${h.priceUnit}. Address: ${h.address}`).join('\n') +
          `\n\nThese venues feature traditional delta architecture, spacious dining, and vehicle parking.`,
        answerTa: `**${englishLocName}** பகுதியில் **${locHalls.length} சரிபார்க்கப்பட்ட மண்டபங்கள்** உள்ளன:\n\n` +
          locHalls.map(h => `• **${h.name}**: ${h.capacity} விருந்தினர் கொள்ளளவு, வாடகை ${formatINR(h.startingPrice)}. முகவரி: ${h.address}`).join('\n') +
          `\n\nஇந்த மண்டபங்கள் விசாலமான சாப்பாட்டு கூடம் மற்றும் கார் பார்க்கிங் வசதியுடன் கூடியவை.`,
        recommendedVendors: locHalls,
        suggestedFollowUps: [
          `Check available dates in ${englishLocName}`,
          `Which venue in ${englishLocName} has highest capacity?`,
          `Show photography packages in ${englishLocName}`
        ],
        suggestedFollowUpsTa: [
          `${englishLocName} மண்டபங்களின் கிடைக்கும் தேதிகள்`,
          `${englishLocName} இல் அதிக கொள்ளளவு கொண்ட மண்டபம் எது?`,
          `${englishLocName} போட்டோகிராபி சேவைகள்`
        ]
      };
    }

    // 4. Capacity Queries: e.g. "1000 guests", "capacity", "large hall"
    if (q.includes('capacity') || q.includes('guest') || q.includes('1000') || q.includes('500') || q.includes('விருந்தினர்') || q.includes('கொள்ளளவு')) {
      const largeHalls = weddingHalls.filter(h => (h.capacity || 0) >= 800);
      return {
        answer: `For grand weddings with substantial guest turnout (800 to 1,500+ attendees), we recommend:\n\n` +
          largeHalls.map(h => `• **${h.name}** in ${h.location}: Capacity for **${h.capacity} guests**, AC dining, and spacious parking. Starting at ${formatINR(h.startingPrice)}/day.`).join('\n') +
          `\n\nEach of these venues has multiple air-conditioned dressing rooms and generator backup for smooth ceremonies.`,
        answerTa: `அதிக விருந்தினர்கள் (800 முதல் 1,500+ நபர்கள்) கலந்துகொள்ளும் பிரம்மாண்ட திருமணங்களுக்கு ஏற்ற மண்டபங்கள்:\n\n` +
          largeHalls.map(h => `• **${h.name}** (${h.location}): **${h.capacity} விருந்தினர்கள்** கொள்ளளவு, ஏசி டைனிங் ஹால், மற்றும் கார் பார்க்கிங் வசதி. வாடகை ${formatINR(h.startingPrice)}/நாள்.`).join('\n') +
          `\n\nஇவை அனைத்தும் தடையற்ற ஜெனரேட்டர் மற்றும் மணமகன்/மணமகள் ஓய்வு அறைகளுடன் கூடியவை.`,
        recommendedVendors: largeHalls,
        suggestedFollowUps: [
          'Check Muhurtham date availability',
          'Compare parking capacity of these halls',
          'Contact venue manager'
        ],
        suggestedFollowUpsTa: [
          'முகூர்த்த தேதிகள் உள்ளதா என சோதிக்கவும்',
          'இம்மண்டபங்களின் பார்க்கிங் வசதியை ஒப்பிடுக',
          'மண்டப நிர்வாகத்தை தொடர்பு கொள்ள'
        ]
      };
    }

    // 5. General / Default Answer with grounded options
    const popularHalls = weddingHalls.slice(0, 3);
    return {
      answer: `Hello! I am your **Haventra Wedding Assistant**. I can help you find and compare wedding halls, check available Muhurtham dates, evaluate budget options, and explore catering across Thiruvarur, Thanjavur, and Nagapattinam.\n\n` +
        `Top recommended venues for you:\n` +
        popularHalls.map(h => `• **${h.name}** (${h.location}) - Capacity: ${h.capacity} | Price: ${formatINR(h.startingPrice)}/day`).join('\n') +
        `\n\n*Note*: All booking requests undergo final review by venue owners to guarantee zero double-bookings.`,
      answerTa: `வணக்கம்! நான் உங்கள் **ஹாவேண்ட்ரா திருமண வழிகாட்டி**. திருவாரூர், தஞ்சாவூர், நாகப்பட்டினம் போன்ற டெல்டா மாவட்டங்களில் சிறந்த மண்டபங்களை தேர்ந்தெடுக்கவும், முகூர்த்த தேதிகள் மற்றும் கட்டணங்களை ஒப்பிடவும் நான் உங்களுக்கு உதவுவேன்.\n\n` +
        `பரிந்துரைக்கப்படும் முக்கிய மண்டபங்கள்:\n` +
        popularHalls.map(h => `• **${h.name}** (${h.location}) - கொள்ளளவு: ${h.capacity} | கட்டணம்: ${formatINR(h.startingPrice)}/நாள்`).join('\n') +
        `\n\n*குறிப்பு*: முன்பதிவு கோரிக்கைகள் இரட்டைப் பதிவைத் தடுக்க மண்டப நிர்வாகத்தால் நேரடியாக சரிபார்க்கப்படுகின்றன.`,
      recommendedVendors: popularHalls,
      suggestedFollowUps: [
        'Halls in Thiruvarur with AC dining',
        'Compare Royal Thiruvarur Mahal and Cauvery Delta Grand',
        'What are the best halls under ₹1,00,000 per day?'
      ],
      suggestedFollowUpsTa: [
        'திருவாரூரில் ஏசி டைனிங் உள்ள மண்டபங்கள்',
        'ராயல் திருவாரூர் மஹால் மற்றும் காவேரி டெல்டா கிராண்ட் ஒப்பிடு',
        'ஒரு நாளைக்கு ₹1,00,000 கீழ் உள்ள சிறந்த மண்டபங்கள் எவை?'
      ]
    };
  },

  /**
   * Vendor Request Advisor: Analyzes incoming customer booking requests,
   * detects conflicting requests on the same date, summarizes capacity,
   * and suggests follow-up questions for the vendor to ask.
   */
  analyzeVendorRequests(vendorId: string): VendorRequestSummary {
    const allBookings = bookingService.getByVendor(vendorId);
    const pending = allBookings.filter(b => b.status === 'pending');
    const confirmed = allBookings.filter(b => b.status === 'confirmed');

    const totalGuests = pending.reduce((acc, b) => acc + (b.guestCount || 0), 0);

    // Conflict detection: Group pending requests by eventDate
    const dateGroups: Record<string, BookingEnquiry[]> = {};
    pending.forEach(b => {
      if (!dateGroups[b.eventDate]) dateGroups[b.eventDate] = [];
      dateGroups[b.eventDate].push(b);
    });

    const conflicts: VendorRequestSummary['conflicts'] = [];
    Object.entries(dateGroups).forEach(([dateStr, list]) => {
      if (list.length > 1) {
        conflicts.push({
          date: dateStr,
          dateFormatted: formatDisplayDate(dateStr),
          requestCount: list.length,
          enquiryIds: list.map(b => b.id),
          customerNames: list.map(b => b.customerName)
        });
      }
    });

    const insights: string[] = [];
    const insightsTa: string[] = [];

    if (pending.length > 0) {
      insights.push(`You have ${pending.length} pending booking request(s) representing ${totalGuests} estimated guests.`);
      insightsTa.push(`உங்களிடம் ${pending.length} புதிய முன்பதிவு கோரிக்கைகள் (${totalGuests} எதிர்பார்க்கப்படும் விருந்தினர்கள்) உள்ளன.`);
    } else {
      insights.push('All incoming booking requests have been reviewed. No pending enquiries at this time.');
      insightsTa.push('அனைத்து முன்பதிவு கோரிக்கைகளும் பரிசீலிக்கப்பட்டுவிட்டன.');
    }

    if (conflicts.length > 0) {
      conflicts.forEach(c => {
        insights.push(`⚠️ Date Conflict on ${c.dateFormatted}: ${c.requestCount} customers (${c.customerNames.join(', ')}) requested this same date! Accepting one will automatically confirm the slot.`);
        insightsTa.push(`⚠️ ${c.dateFormatted} தேதியில் மோதல்: ${c.requestCount} வாடிக்கையாளர்கள் (${c.customerNames.join(', ')}) ஒரே தேதியை கோரியுள்ளனர்! ஒருவரை ஏற்றுக் கொண்டால் அத்தேதி உறுதி செய்யப்படும்.`);
      });
    }

    // Suggested questions for each pending booking
    const suggestedQuestions = pending.map(b => {
      const qListEn = [
        `Confirm auspicious Muhurtham timing: Morning (5:00 AM - 7:30 AM) or Evening reception?`,
        `Ask if pure vegetarian traditional banana leaf catering is required or modern buffet setup.`,
        `Clarify if bridal dressing suites or extra guest rooms are needed the previous evening.`
      ];
      const qListTa = [
        `சுப முகூர்த்த நேரம்: அதிகாலை (5:00 - 7:30) அல்லது மாலை வரவேற்பா என்பதை உறுதிப்படுத்தவும்.`,
        `பாரம்பரிய வாழை இலை விருந்து அல்லது பஃபே உணவு ஏற்பாடா என வினவவும்.`,
        `முந்தைய நாள் மாலை மணமகள் அலங்கார அறை அல்லது கூடுதல் தங்கும் அறைகள் தேவையா என கேட்கவும்.`
      ];
      return {
        bookingId: b.id,
        customerName: b.customerName,
        questions: qListEn,
        questionsTa: qListTa
      };
    });

    return {
      totalPending: pending.length,
      totalConfirmed: confirmed.length,
      totalGuests,
      conflicts,
      insights,
      insightsTa,
      suggestedQuestions
    };
  }
};
