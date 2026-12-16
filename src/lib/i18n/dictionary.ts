import type { Locale } from "@/types/domain";

export interface Dictionary {
  nav: {
    explore: string;
    reels: string;
    bookings: string;
    vendorPortal: string;
    adminPortal: string;
    profile: string;
    signIn: string;
    partnerWithUs: string;
  };
  hero: {
    badge: string;
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    allDistricts: string;
    allCategories: string;
    searchCta: string;
    browseGuestNote: string;
  };
  sections: {
    categoriesTitle: string;
    categoriesSubtitle: string;
    featuredTitle: string;
    featuredSubtitle: string;
    viewAllVendors: string;
    reelsTitle: string;
    reelsSubtitle: string;
    viewAllReels: string;
    trustTitle: string;
    trustSubtitle: string;
    portalsTitle: string;
    portalsSubtitle: string;
  };
  trust: {
    guestTitle: string;
    guestDesc: string;
    otpTitle: string;
    otpDesc: string;
    vendorTitle: string;
    vendorDesc: string;
    rbacTitle: string;
    rbacDesc: string;
  };
  vendorCard: {
    verifiedBadge: string;
    startingFrom: string;
    viewProfile: string;
    reviews: string;
  };
  auth: {
    title: string;
    subtitle: string;
    gmailLabel: string;
    gmailPlaceholder: string;
    sendGmailOtp: string;
    mobileLabel: string;
    mobilePlaceholder: string;
    sendMobileOtp: string;
    pendingSmsTitle: string;
    pendingSmsDesc: string;
    bookingGateNotice: string;
  };
  footer: {
    tagline: string;
    poweredBy: string;
    regionMeta: string;
    customerLinks: string;
    partnerLinks: string;
    legalSecurity: string;
  };
}

const en: Dictionary = {
  nav: {
    explore: "Explore Vendors",
    reels: "Event Reels",
    bookings: "My Bookings",
    vendorPortal: "Vendor Portal",
    adminPortal: "Admin",
    profile: "Profile",
    signIn: "Sign In",
    partnerWithUs: "List Your Business",
  },
  hero: {
    badge: "Tamil Nadu's Verified Event Marketplace • INR (₹)",
    title: "Celebrate Every Tamil Nadu Milestone with Trusted Makers.",
    subtitle:
      "Discover verified Kalyana Mandapams, Virundhu caterers, candid cinematographers, and bridal artists across Chennai, Coimbatore, Madurai, Trichy, and every district.",
    searchPlaceholder: "Search mandapam, catering, photographer, decor...",
    allDistricts: "All Tamil Nadu Districts",
    allCategories: "All Event Categories",
    searchCta: "Discover Vendors",
    browseGuestNote:
      "Browse freely as a guest. Dual Gmail + Mobile OTP verification is required only when you book.",
  },
  sections: {
    categoriesTitle: "Curated Event Categories",
    categoriesSubtitle:
      "Everything you need for weddings, engagements, receptions, baby showers, and corporate galas.",
    featuredTitle: "Admin-Verified Event Partners",
    featuredSubtitle:
      "Every listed vendor undergoes Gmail, mobile, and manual HAVENTRA verification before appearing publicly.",
    viewAllVendors: "Browse All Vendors",
    reelsTitle: "HAVENTRA Reels Feed",
    reelsSubtitle:
      "Preview real mandapam setups, muhurtham entries, and culinary showcases before you shortlist.",
    viewAllReels: "Watch All Reels",
    trustTitle: "Built with Strict Security & Trust Architecture",
    trustSubtitle:
      "Row-Level Security, server-side validation, and transparent verification gates protect families and vendors alike.",
    portalsTitle: "Dedicated Workspaces for Every Role",
    portalsSubtitle:
      "Separate experiences for Customers, Event Vendors, and HAVENTRA Admin & Staff.",
  },
  trust: {
    guestTitle: "Public Guest Discovery",
    guestDesc:
      "Families can explore verified vendor profiles, INR packages, photos, and reels without creating an account.",
    otpTitle: "Dual-Factor Booking Gate",
    otpDesc:
      "Booking requests require verified Gmail OTP and Mobile OTP (marked pending where SMS gateway is unconfigured).",
    vendorTitle: "Manual Vendor Approval",
    vendorDesc:
      "New vendors verify Gmail & mobile and stay hidden until manually approved by a HAVENTRA administrator.",
    rbacTitle: "Role-Based Access & RLS",
    rbacDesc:
      "PostgreSQL Row Level Security and granular staff permissions isolate customer, vendor, and admin operations.",
  },
  vendorCard: {
    verifiedBadge: "HAVENTRA Verified",
    startingFrom: "Starting from",
    viewProfile: "View Profile & Packages",
    reviews: "reviews",
  },
  auth: {
    title: "Sign In & Verify Your HAVENTRA Account",
    subtitle:
      "Verify both Gmail and Mobile OTP before submitting event bookings or registering as a vendor.",
    gmailLabel: "Gmail Address (Required)",
    gmailPlaceholder: "yourname@gmail.com",
    sendGmailOtp: "Send Gmail OTP / Sign-In Link",
    mobileLabel: "Indian Mobile Number (+91)",
    mobilePlaceholder: "+91 98765 43210",
    sendMobileOtp: "Request Mobile OTP",
    pendingSmsTitle: "Mobile OTP: Pending SMS Provider Integration",
    pendingSmsDesc:
      "No SMS gateway is configured in this environment yet. HAVENTRA never simulates fake OTP verification; connect Twilio or MSG91 in environment variables to enable live SMS OTP.",
    bookingGateNotice:
      "Both Gmail and Mobile verification are enforced on the server before bookings are accepted.",
  },
  footer: {
    tagline: "Discover. Connect. Celebrate.",
    poweredBy: "Powered by HARIDEALERS GROUP | ARTIGENCE AI HUB",
    regionMeta: "Tamil Nadu, India • Currency: INR (₹) • Timezone: Asia/Kolkata (IST)",
    customerLinks: "Marketplace",
    partnerLinks: "Partners & Governance",
    legalSecurity: "Security Posture",
  },
};

const ta: Dictionary = {
  nav: {
    explore: "விற்பனையாளர்கள்",
    reels: "நிகழ்வு ரீல்ஸ்",
    bookings: "என் முன்பதிவுகள்",
    vendorPortal: "விற்பனையாளர் தளம்",
    adminPortal: "நிர்வாகம்",
    profile: "சுயவிவரம்",
    signIn: "உள்நுழைக",
    partnerWithUs: "வணிகம் இணைக்க",
  },
  hero: {
    badge: "தமிழ்நாட்டின் நம்பகமான நிகழ்வு தளம் • INR (₹)",
    title: "உங்கள் சுப நிகழ்வுகளை நம்பகமான கலைஞர்களுடன் கொண்டாடுங்கள்.",
    subtitle:
      "சென்னை, கோயம்புத்தூர், மதுரை, திருச்சி மற்றும் தமிழ்நாட்டின் அனைத்து மாவட்டங்களிலும் சரிபார்க்கப்பட்ட கல்யாண மண்டபங்கள், சமையல், புகைப்படம் மற்றும் அலங்கார சேவைகளைக் கண்டறியுங்கள்.",
    searchPlaceholder: "மண்டபம், சமையல், புகைப்படம், அலங்காரம் தேடுக...",
    allDistricts: "அனைத்து தமிழ்நாடு மாவட்டங்கள்",
    allCategories: "அனைத்து நிகழ்வு வகைகள்",
    searchCta: "தேடுக",
    browseGuestNote:
      "விருந்தினராக எளிதில் பார்க்கலாம். முன்பதிவுக்கு மட்டும் Gmail + மொபைல் OTP சரிபார்ப்பு அவசியம்.",
  },
  sections: {
    categoriesTitle: "சிறப்பு நிகழ்வு பிரிவுகள்",
    categoriesSubtitle:
      "திருமணம், நிச்சயதார்த்தம், வரவேற்பு, வளைகாப்பு மற்றும் அனைத்து கொண்டாட்டங்களுக்கான சேவைகள்.",
    featuredTitle: "நிர்வாகம் சரிபார்த்த விற்பனையாளர்கள்",
    featuredSubtitle:
      "ஒவ்வொரு விற்பனையாளரும் Gmail, மொபைல் மற்றும் HAVENTRA நிர்வாக சரிபார்ப்பிற்குப் பிறகே பட்டியலிடப்படுகிறார்கள்.",
    viewAllVendors: "அனைவரையும் காண்க",
    reelsTitle: "HAVENTRA நிகழ்வு ரீல்ஸ்",
    reelsSubtitle:
      "முன்பதிவு செய்வதற்கு முன் உண்மையான மண்டப அலங்காரம் மற்றும் நிகழ்வு காணொளிகளைப் பாருங்கள்.",
    viewAllReels: "அனைத்து ரீல்ஸ்",
    trustTitle: "வலுவான பாதுகாப்பு மற்றும் நம்பகத்தன்மை",
    trustSubtitle:
      "Row-Level Security, சர்வர் சரிபார்ப்பு மற்றும் தெளிவான OTP பாதுகாப்பு அமைப்பு.",
    portalsTitle: "ஒவ்வொரு பயனருக்கும் தனித்தனி தளம்",
    portalsSubtitle:
      "வாடிக்கையாளர்கள், விற்பனையாளர்கள் மற்றும் HAVENTRA நிர்வாகத்திற்கான முழுமையான கட்டுப்பாட்டுப் பகுதிகள்.",
  },
  trust: {
    guestTitle: "அனைவரும் பார்க்கும் வசதி",
    guestDesc:
      "உள்நுழையாமலேயே விற்பனையாளர் விவரங்கள், INR கட்டணங்கள், புகைப்படங்கள் மற்றும் ரீல்ஸ்களைப் பார்க்கலாம்.",
    otpTitle: "இரட்டை OTP முன்பதிவு பாதுகாப்பு",
    otpDesc:
      "முன்பதிவுக்கு Gmail OTP மற்றும் மொபைல் OTP இரண்டும் அவசியம் (SMS சேவை இணைக்கப்படாதபோது நிலை தெளிவாகக் காட்டப்படும்).",
    vendorTitle: "நேரடி நிர்வாக ஒப்புதல்",
    vendorDesc:
      "புதிய விற்பனையாளர்கள் HAVENTRA நிர்வாகத்தின் ஒப்புதலுக்குப் பிறகே பொதுப் பட்டியலில் தோன்றுவார்கள்.",
    rbacTitle: "பங்கு அடிப்படையிலான அணுகல் (RLS)",
    rbacDesc:
      "PostgreSQL Row Level Security மூலம் வாடிக்கையாளர், விற்பனையாளர் மற்றும் நிர்வாகத் தரவுகள் பாதுகாக்கப்படுகின்றன.",
  },
  vendorCard: {
    verifiedBadge: "HAVENTRA சரிபார்க்கப்பட்டது",
    startingFrom: "தொடக்க கட்டணம்",
    viewProfile: "விவரம் & கட்டணங்கள்",
    reviews: "மதிப்பீடுகள்",
  },
  auth: {
    title: "HAVENTRA கணக்கில் உள்நுழைந்து சரிபார்க்கவும்",
    subtitle:
      "நிகழ்வு முன்பதிவு செய்ய அல்லது விற்பனையாளராக இணைய Gmail மற்றும் மொபைல் OTP சரிபார்ப்பு தேவை.",
    gmailLabel: "Gmail முகவரி (அவசியம்)",
    gmailPlaceholder: "yourname@gmail.com",
    sendGmailOtp: "Gmail OTP / இணைப்பை அனுப்புக",
    mobileLabel: "இந்திய மொபைல் எண் (+91)",
    mobilePlaceholder: "+91 98765 43210",
    sendMobileOtp: "மொபைல் OTP கோருக",
    pendingSmsTitle: "மொபைல் OTP: SMS சேவை இணைப்பு நிலுவையில் உள்ளது",
    pendingSmsDesc:
      "தற்போது SMS சேவை அமைக்கப்படவில்லை. HAVENTRA போலி OTP சரிபார்ப்பை ஒருபோதும் செய்யாது; நேரடி SMS OTP-க்கு Twilio அல்லது MSG91 அமைக்கவும்.",
    bookingGateNotice:
      "முன்பதிவு ஏற்கப்படுவதற்கு முன் சர்வரில் Gmail மற்றும் மொபைல் சரிபார்ப்பு உறுதி செய்யப்படும்.",
  },
  footer: {
    tagline: "தேடுங்கள். இணையுங்கள். கொண்டாடுங்கள்.",
    poweredBy: "Powered by HARIDEALERS GROUP | ARTIGENCE AI HUB",
    regionMeta: "தமிழ்நாடு, இந்தியா • நாணயம்: INR (₹) • நேரமண்டலம்: Asia/Kolkata (IST)",
    customerLinks: "சந்தை இணைப்புகள்",
    partnerLinks: "கூட்டாளர் & நிர்வாகம்",
    legalSecurity: "பாதுகாப்பு நிலை",
  },
};

export function getDictionary(locale: Locale): Dictionary {
  return locale === "ta" ? ta : en;
}
