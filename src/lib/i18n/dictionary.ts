import type { Locale } from "@/types/domain";

export interface Dictionary {
  nav: {
    home: string;
    explore: string;
    reels: string;
    customerPortal: string;
    bookings: string;
    favorites: string;
    saved: string;
    reviews: string;
    notifications: string;
    support: string;
    help: string;
    vendorPortal: string;
    vendorDashboard: string;
    vendorEnquiries: string;
    vendorServices: string;
    adminPortal: string;
    profile: string;
    settings: string;
    signIn: string;
    logout: string;
    partnerWithUs: string;
  };
  modeSwitcher: {
    myAccount: string;
    customerMode: string;
    switchToVendor: string;
    switchToCustomer: string;
    becomeVendor: string;
    pendingApproval: string;
    myProfile: string;
    settings: string;
    logout: string;
    activeModeBadgeCustomer: string;
    activeModeBadgeVendor: string;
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
    occasionsTitle: string;
    categoriesTitle: string;
    categoriesSubtitle: string;
    featuredTitle: string;
    featuredSubtitle: string;
    popularMahalsTitle: string;
    popularMahalsSubtitle: string;
    recommendedServicesTitle: string;
    recommendedServicesSubtitle: string;
    viewAllVendors: string;
    reelsTitle: string;
    reelsSubtitle: string;
    viewAllReels: string;
    trustTitle: string;
    trustSubtitle: string;
    portalsTitle: string;
    portalsSubtitle: string;
    recommendedTitle: string;
    recommendedSubtitle: string;
    thiruvarurLaunchTitle: string;
    thiruvarurLaunchDesc: string;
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
    saveFavorite: string;
    savedFavorite: string;
    reviews: string;
  };
  auth: {
    title: string;
    subtitle: string;
    passwordTab: string;
    otpTab: string;
    emailLabel: string;
    passwordLabel: string;
    fullNameLabel: string;
    signInBtn: string;
    signUpBtn: string;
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
  customer: {
    dashboardTitle: string;
    dashboardSubtitle: string;
    bookingsTitle: string;
    bookingsSubtitle: string;
    favoritesTitle: string;
    favoritesSubtitle: string;
    notificationsTitle: string;
    supportTitle: string;
    settingsTitle: string;
    noBookings: string;
    noFavorites: string;
  };
  vendorPortal: {
    title: string;
    subtitle: string;
    registerCta: string;
    approvalNotice: string;
    tabs: {
      overview: string;
      profile: string;
      services: string;
      availability: string;
      bookings: string;
      earnings: string;
      reviews: string;
      support: string;
    };
  };
  adminPortal: {
    title: string;
    subtitle: string;
    tabs: {
      analytics: string;
      approvals: string;
      customers: string;
      vendors: string;
      bookings: string;
      categories: string;
      payments: string;
      commissions: string;
      reviews: string;
      audit: string;
      settings: string;
    };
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
    home: "Home",
    explore: "Explore",
    reels: "Reels",
    customerPortal: "Customer Hub",
    bookings: "Bookings",
    favorites: "Favorites",
    saved: "Saved",
    reviews: "Reviews",
    notifications: "Alerts",
    support: "Support",
    help: "Help",
    vendorPortal: "Vendor Studio",
    vendorDashboard: "Dashboard",
    vendorEnquiries: "Enquiries",
    vendorServices: "Services",
    adminPortal: "Admin Console",
    profile: "Profile",
    settings: "Settings",
    signIn: "Sign In",
    logout: "Logout",
    partnerWithUs: "Become a Vendor",
  },
  modeSwitcher: {
    myAccount: "My Account",
    customerMode: "Customer Mode",
    switchToVendor: "Switch to Vendor Mode",
    switchToCustomer: "Switch to Customer Mode",
    becomeVendor: "Become a Vendor",
    pendingApproval: "Vendor Review Pending",
    myProfile: "My Profile",
    settings: "Settings",
    logout: "Logout",
    activeModeBadgeCustomer: "Customer Mode",
    activeModeBadgeVendor: "Vendor Mode",
  },
  hero: {
    badge: "Launching in Thiruvarur, Tamil Nadu • INR (₹)",
    title: "Celebrate Every Milestone with Trusted Tamil Nadu Makers.",
    subtitle:
      "Discover verified Kalyana Mandapams, Virundhu caterers, candid cinematographers, and bridal artists starting in Thiruvarur and expanding across Tamil Nadu.",
    searchPlaceholder: "Search vendors or services...",
    allDistricts: "All Districts",
    allCategories: "All Categories",
    searchCta: "Search",
    browseGuestNote:
      "Browse freely as a guest. Verified authentication is required before booking.",
  },
  sections: {
    occasionsTitle: "Browse by Event Type",
    categoriesTitle: "Curated Event Services",
    categoriesSubtitle:
      "Wedding, Reception, Engagement, Birthday, Baby Shower, Corporate Events & Other Functions.",
    featuredTitle: "Featured Verified Vendors",
    featuredSubtitle:
      "Every listed vendor completes identity verification and manual HAVENTRA admin approval.",
    popularMahalsTitle: "Popular Marriage Halls (Mahals)",
    popularMahalsSubtitle:
      "Verified marriage halls with capacity, facilities, genuine photos, and Google Maps directions.",
    recommendedServicesTitle: "Recommended Event Services",
    recommendedServicesSubtitle:
      "Transparent INR packages published by approved Tamil Nadu event professionals.",
    viewAllVendors: "See all",
    reelsTitle: "Event Reels",
    reelsSubtitle:
      "Real mandapam setups, muhurtham entries, and culinary showcases in vertical motion.",
    viewAllReels: "Open Reels Feed",
    trustTitle: "Built with Strict Security & Trust",
    trustSubtitle:
      "PostgreSQL Row-Level Security, server-side validation, and separate role portals.",
    portalsTitle: "One Platform. Three Dedicated Portals.",
    portalsSubtitle:
      "Seamless Customer & Vendor mode switching plus a protected Admin Command Console.",
    recommendedTitle: "Recommended Vendors",
    recommendedSubtitle: "Verified local partners across Tamil Nadu",
    thiruvarurLaunchTitle: "Tamil Nadu Launch • Thiruvarur Hub",
    thiruvarurLaunchDesc:
      "Discover verified marriage halls and event specialists across Thiruvarur and every Tamil Nadu district.",
  },
  trust: {
    guestTitle: "Public Guest Discovery",
    guestDesc:
      "Families explore vendor profiles, INR packages, photos, and reels without login.",
    otpTitle: "Server-Verified Auth",
    otpDesc:
      "Booking requests require authenticated verification (Mobile SMS OTP transparently marked pending until gateway keys are attached).",
    vendorTitle: "Manual Vendor Approval",
    vendorDesc:
      "Vendor applications remain pending until manually reviewed and approved by HAVENTRA Admin.",
    rbacTitle: "Role-Based Access & RLS",
    rbacDesc:
      "PostgreSQL Row Level Security isolates customer, vendor, and admin records.",
  },
  vendorCard: {
    verifiedBadge: "Verified",
    startingFrom: "From",
    viewProfile: "View Studio",
    saveFavorite: "Save",
    savedFavorite: "Saved",
    reviews: "reviews",
  },
  auth: {
    title: "Sign In or Create Your HAVENTRA Account",
    subtitle:
      "One unified HAVENTRA identity lets you book events in Customer Mode and manage your business in Vendor Mode once approved.",
    passwordTab: "Email & Password",
    otpTab: "Gmail OTP & Mobile",
    emailLabel: "Email Address",
    passwordLabel: "Password",
    fullNameLabel: "Full Name",
    signInBtn: "Sign In",
    signUpBtn: "Create Customer Account",
    gmailLabel: "Gmail Address",
    gmailPlaceholder: "yourname@gmail.com",
    sendGmailOtp: "Send Gmail OTP / Link",
    mobileLabel: "Indian Mobile Number (+91)",
    mobilePlaceholder: "+919876543210",
    sendMobileOtp: "Request Mobile OTP",
    pendingSmsTitle: "Mobile OTP: Pending SMS Gateway Integration",
    pendingSmsDesc:
      "SMS provider credentials (Twilio / MSG91) are not configured in this environment. HAVENTRA never fakes OTP verification.",
    bookingGateNotice:
      "All bookings and role switches are validated on the server.",
  },
  customer: {
    dashboardTitle: "Customer Hub",
    dashboardSubtitle:
      "Manage your shortlisted vendors, active event bookings, alerts, and support.",
    bookingsTitle: "My Event Bookings",
    bookingsSubtitle: "Track request statuses, event items, and INR payment records.",
    favoritesTitle: "Saved Vendors & Shortlist",
    favoritesSubtitle: "Quick access to your favorite mandapams, caterers, and studios.",
    notificationsTitle: "Notifications",
    supportTitle: "Customer Support",
    settingsTitle: "Account & Language Settings",
    noBookings: "No bookings yet. Explore Thiruvarur & Tamil Nadu vendors to request a date.",
    noFavorites: "No saved vendors yet. Tap Save on any vendor card to shortlist.",
  },
  vendorPortal: {
    title: "Vendor Studio",
    subtitle:
      "Manage your business verification, INR packages, calendar availability, bookings, and earnings.",
    registerCta: "Vendor Application",
    approvalNotice:
      "Vendor accounts stay pending until manually approved by an authorized HAVENTRA administrator.",
    tabs: {
      overview: "Overview",
      profile: "Profile & KYC",
      services: "Services & Packages",
      availability: "Availability",
      bookings: "Bookings",
      earnings: "Earnings & Plan",
      reviews: "Reviews",
      support: "Support",
    },
  },
  adminPortal: {
    title: "Admin Command Console",
    subtitle:
      "Protected governance portal for approvals, categories, commissions, monitoring, and audit logs.",
    tabs: {
      analytics: "Analytics",
      approvals: "Approvals",
      customers: "Customers",
      vendors: "Vendors",
      bookings: "Bookings",
      categories: "Categories",
      payments: "Payments",
      commissions: "Commissions",
      reviews: "Reviews & Tickets",
      audit: "Audit Logs",
      settings: "Settings",
    },
  },
  footer: {
    tagline: "Discover. Connect. Celebrate.",
    poweredBy: "Powered by HARIDEALERS GROUP | ARTIGENCE AI HUB",
    regionMeta: "Thiruvarur Launch • Tamil Nadu, India • INR (₹) • IST (Asia/Kolkata)",
    customerLinks: "Customer",
    partnerLinks: "Partners & Governance",
    legalSecurity: "Security",
  },
};

const ta: Dictionary = {
  nav: {
    home: "முகப்பு",
    explore: "தேடுக",
    reels: "ரீல்ஸ்",
    customerPortal: "வாடிக்கையாளர்",
    bookings: "முன்பதிவுகள்",
    favorites: "பிடித்தவை",
    saved: "சேமித்தவை",
    reviews: "மதிப்பாய்வுகள்",
    notifications: "அறிவிப்புகள்",
    support: "உதவி",
    help: "உதவி",
    vendorPortal: "விற்பனையாளர்",
    vendorDashboard: "முகப்பு",
    vendorEnquiries: "விசாரணைகள்",
    vendorServices: "சேவைகள்",
    adminPortal: "நிர்வாகம்",
    profile: "சுயவிவரம்",
    settings: "அமைப்புகள்",
    signIn: "உள்நுழைக",
    logout: "வெளியேறு",
    partnerWithUs: "விற்பனையாளராக இணைய",
  },
  modeSwitcher: {
    myAccount: "என் கணக்கு",
    customerMode: "வாடிக்கையாளர் முறை",
    switchToVendor: "விற்பனையாளர் முறைக்கு மாறு",
    switchToCustomer: "வாடிக்கையாளர் முறைக்கு மாறு",
    becomeVendor: "விற்பனையாளராக இணையுங்கள்",
    pendingApproval: "நிர்வாக ஒப்புதல் நிலுவையில்",
    myProfile: "என் சுயவிவரம்",
    settings: "அமைப்புகள்",
    logout: "வெளியேறு",
    activeModeBadgeCustomer: "வாடிக்கையாளர்",
    activeModeBadgeVendor: "விற்பனையாளர்",
  },
  hero: {
    badge: "திருவாரூர், தமிழ்நாட்டில் தொடக்கம் • INR (₹)",
    title: "நம்பகமான கலைஞர்களுடன் ஒவ்வொரு நிகழ்வையும் கொண்டாடுங்கள்.",
    subtitle:
      "திருவாரூர் மற்றும் தமிழ்நாடு முழுவதும் சரிபார்க்கப்பட்ட கல்யாண மண்டபங்கள், விருந்து சமையல், புகைப்படம் மற்றும் அலங்கார சேவைகளைக் கண்டறியுங்கள்.",
    searchPlaceholder: "விற்பனையாளர் அல்லது சேவையைத் தேடுக...",
    allDistricts: "அனைத்து மாவட்டங்கள்",
    allCategories: "அனைத்து பிரிவுகள்",
    searchCta: "தேடு",
    browseGuestNote:
      "விருந்தினராக எளிதில் பார்க்கலாம். முன்பதிவுக்கு மட்டும் உள்நுழைவு அவசியம்.",
  },
  sections: {
    occasionsTitle: "நிகழ்வு வகைகள்",
    categoriesTitle: "சிறப்பு நிகழ்வு சேவைகள்",
    categoriesSubtitle:
      "திருமணம், வரவேற்பு, நிச்சயதார்த்தம், பிறந்தநாள், வளைகாப்பு, நிறுவன நிகழ்வுகள் மற்றும் பிற விழாக்கள்.",
    featuredTitle: "சிறப்பு விற்பனையாளர்கள்",
    featuredSubtitle:
      "ஒவ்வொரு விற்பனையாளரும் HAVENTRA நிர்வாக ஒப்புதலுக்குப் பிறகே பட்டியலிடப்படுகிறார்கள்.",
    popularMahalsTitle: "பிரபல திருமண மண்டபங்கள் (மஹால்கள்)",
    popularMahalsSubtitle:
      "கொள்ளளவு, வசதிகள், உண்மையான புகைப்படங்கள் மற்றும் Google Maps வழிகாட்டியுடன் சரிபார்க்கப்பட்ட மஹால்கள்.",
    recommendedServicesTitle: "பரிந்துரைக்கப்படும் நிகழ்வு சேவைகள்",
    recommendedServicesSubtitle:
      "அங்கீகரிக்கப்பட்ட விற்பனையாளர்களின் தெளிவான INR கட்டண சேவைகள்.",
    viewAllVendors: "அனைத்தும்",
    reelsTitle: "நிகழ்வு ரீல்ஸ்",
    reelsSubtitle:
      "உண்மையான மண்டப அலங்காரம் மற்றும் விருந்து காணொளிகளைப் பாருங்கள்.",
    viewAllReels: "அனைத்து ரீல்ஸ்",
    trustTitle: "வலுவான பாதுகாப்பு & நம்பகத்தன்மை",
    trustSubtitle:
      "PostgreSQL RLS, சர்வர் சரிபார்ப்பு மற்றும் தனித்தனி பயனர் தளங்கள்.",
    portalsTitle: "ஒரே தளம். மூன்று தனித்தனி பகுதிகள்.",
    portalsSubtitle:
      "வாடிக்கையாளர் & விற்பனையாளர் முறை மாற்றம் மற்றும் பாதுகாப்பான நிர்வாக மையம்.",
    recommendedTitle: "பரிந்துரைக்கப்பட்ட விற்பனையாளர்கள்",
    recommendedSubtitle: "தமிழ்நாடு முழுவதும் உள்ள சரிபார்க்கப்பட்ட சேவையாளர்கள்",
    thiruvarurLaunchTitle: "தமிழ்நாடு தொடக்கம் • திருவாரூர்",
    thiruvarurLaunchDesc:
      "திருவாரூர் மற்றும் தமிழ்நாட்டின் அனைத்து மாவட்டங்களிலும் சரிபார்க்கப்பட்ட மஹால் மற்றும் நிகழ்வு சேவைகள்.",
  },
  trust: {
    guestTitle: "அனைவரும் பார்க்கும் வசதி",
    guestDesc:
      "உள்நுழையாமலேயே விற்பனையாளர் விவரங்கள், INR கட்டணங்கள் மற்றும் ரீல்ஸ்களைப் பார்க்கலாம்.",
    otpTitle: "சர்வர் சரிபார்க்கப்பட்ட உள்நுழைவு",
    otpDesc:
      "முன்பதிவுக்கு அங்கீகரிக்கப்பட்ட சரிபார்ப்பு தேவை (SMS இணைக்கப்படாதபோது நிலை தெளிவாகக் காட்டப்படும்).",
    vendorTitle: "நேரடி நிர்வாக ஒப்புதல்",
    vendorDesc:
      "விற்பனையாளர் விண்ணப்பங்கள் நிர்வாக ஒப்புதலுக்குப் பிறகே பொதுப் பட்டியலில் தோன்றும்.",
    rbacTitle: "பங்கு அடிப்படையிலான பாதுகாப்பு (RLS)",
    rbacDesc:
      "வாடிக்கையாளர், விற்பனையாளர் மற்றும் நிர்வாகத் தரவுகள் பாதுகாப்பாகப் பிரிக்கப்பட்டுள்ளன.",
  },
  vendorCard: {
    verifiedBadge: "சரிபார்க்கப்பட்டது",
    startingFrom: "தொடக்கம்",
    viewProfile: "விவரம் காண்க",
    saveFavorite: "சேமி",
    savedFavorite: "சேமிக்கப்பட்டது",
    reviews: "மதிப்பீடுகள்",
  },
  auth: {
    title: "HAVENTRA கணக்கில் உள்நுழைக அல்லது இணையுங்கள்",
    subtitle:
      "ஒரே கணக்கின் மூலம் வாடிக்கையாளராக முன்பதிவு செய்யலாம்; ஒப்புதலுக்குப் பின் விற்பனையாளர் முறைக்கு மாறலாம்.",
    passwordTab: "மின்னஞ்சல் & கடவுச்சொல்",
    otpTab: "Gmail OTP & மொபைல்",
    emailLabel: "மின்னஞ்சல் முகவரி",
    passwordLabel: "கடவுச்சொல்",
    fullNameLabel: "முழு பெயர்",
    signInBtn: "உள்நுழைக",
    signUpBtn: "புதிய கணக்கு தொடங்கு",
    gmailLabel: "Gmail முகவரி",
    gmailPlaceholder: "yourname@gmail.com",
    sendGmailOtp: "Gmail OTP அனுப்புக",
    mobileLabel: "மொபைல் எண் (+91)",
    mobilePlaceholder: "+919876543210",
    sendMobileOtp: "மொபைல் OTP கோருக",
    pendingSmsTitle: "மொபைல் OTP: SMS சேவை இணைப்பு நிலுவையில் உள்ளது",
    pendingSmsDesc:
      "SMS சேவை இன்னும் இணைக்கப்படவில்லை. HAVENTRA போலி OTP சரிபார்ப்பைச் செய்யாது.",
    bookingGateNotice:
      "அனைத்து முன்பதிவுகளும் சர்வரில் பாதுகாப்பாகச் சரிபார்க்கப்படும்.",
  },
  customer: {
    dashboardTitle: "வாடிக்கையாளர் மையம்",
    dashboardSubtitle:
      "உங்கள் பிடித்த விற்பனையாளர்கள், முன்பதிவுகள், அறிவிப்புகள் மற்றும் உதவியை நிர்வகிக்கவும்.",
    bookingsTitle: "என் நிகழ்வு முன்பதிவுகள்",
    bookingsSubtitle: "முன்பதிவு நிலை, சேவைகள் மற்றும் INR கட்டண விவரங்கள்.",
    favoritesTitle: "சேமித்த விற்பனையாளர்கள்",
    favoritesSubtitle: "நீங்கள் தேர்ந்தெடுத்த மண்டபங்கள் மற்றும் கலைஞர்கள்.",
    notificationsTitle: "அறிவிப்புகள்",
    supportTitle: "வாடிக்கையாளர் உதவி",
    settingsTitle: "கணக்கு & மொழி அமைப்புகள்",
    noBookings: "முன்பதிவுகள் இல்லை. திருவாரூர் மற்றும் தமிழ்நாடு விற்பனையாளர்களைப் பாருங்கள்.",
    noFavorites: "சேமித்த விற்பனையாளர்கள் இல்லை.",
  },
  vendorPortal: {
    title: "விற்பனையாளர் தளம்",
    subtitle:
      "வணிக சரிபார்ப்பு, INR சேவைகள், தேதிகள், முன்பதிவுகள் மற்றும் வருமானத்தை நிர்வகிக்கவும்.",
    registerCta: "விற்பனையாளர் விண்ணப்பம்",
    approvalNotice:
      "HAVENTRA நிர்வாகியின் ஒப்புதல் கிடைக்கும் வரை விற்பனையாளர் கணக்கு நிலுவையில் இருக்கும்.",
    tabs: {
      overview: "சுருக்கம்",
      profile: "வணிக விவரம்",
      services: "சேவைகள் & கட்டணம்",
      availability: "கிடைக்கும் தேதிகள்",
      bookings: "முன்பதிவுகள்",
      earnings: "வருமானம் & திட்டம்",
      reviews: "மதிப்பீடுகள்",
      support: "உதவி",
    },
  },
  adminPortal: {
    title: "நிர்வாக கட்டுப்பாட்டு மையம்",
    subtitle:
      "விற்பனையாளர் ஒப்புதல், பிரிவுகள், கமிஷன், கட்டண கண்காணிப்பு மற்றும் தணிக்கை பதிவுகள்.",
    tabs: {
      analytics: "பகுப்பாய்வு",
      approvals: "ஒப்புதல்கள்",
      customers: "வாடிக்கையாளர்கள்",
      vendors: "விற்பனையாளர்கள்",
      bookings: "முன்பதிவுகள்",
      categories: "பிரிவுகள்",
      payments: "கட்டணங்கள்",
      commissions: "கமிஷன்",
      reviews: "புகார்கள் & மதிப்பீடு",
      audit: "தணிக்கை பதிவு",
      settings: "அமைப்புகள்",
    },
  },
  footer: {
    tagline: "தேடுங்கள். இணையுங்கள். கொண்டாடுங்கள்.",
    poweredBy: "Powered by HARIDEALERS GROUP | ARTIGENCE AI HUB",
    regionMeta: "திருவாரூர் தொடக்கம் • தமிழ்நாடு, இந்தியா • INR (₹) • IST (Asia/Kolkata)",
    customerLinks: "வாடிக்கையாளர்",
    partnerLinks: "கூட்டாளர் & நிர்வாகம்",
    legalSecurity: "பாதுகாப்பு",
  },
};

export function getDictionary(locale: Locale): Dictionary {
  return locale === "ta" ? ta : en;
}
