/**
 * Internationalization (i18n) translation dictionary
 * 
 * Structured so Tamil (ta) or other Indian languages can easily be added
 * without modifying UI components.
 */

export type Language = 'en' | 'ta';

export const translations = {
  en: {
    // Brand
    brandName: 'HAVENTRA',
    productName: 'Wedding Planner',
    tagline: 'Plan Your Wedding, All in One Place',
    subtagline: 'Discover, compare and plan wedding services with Haventra.',
    demoNotice: 'Demo Vendor — Sample Data',
    demoNoticeFull: 'This is a fictional demo vendor created for development & MVP evaluation. No real personal data or fake reviews are used.',

    // Navigation
    navHome: 'Home',
    navExplore: 'Explore',
    navCategories: 'Categories',
    navWeddingHalls: 'Wedding Halls',
    navPartyHalls: 'Party Halls',
    navBookings: 'My Bookings',
    navProfile: 'Profile',
    navVendorPortal: 'Vendor Portal',
    navAdmin: 'Admin Dashboard',
    navLogin: 'Login / Sign Up',
    navLogout: 'Sign Out',

    // Search & Filters
    searchLocation: 'Location',
    searchDate: 'Wedding Date',
    searchService: 'Service Category',
    searchButton: 'Search Services',
    filterTitle: 'Filter Results',
    filterClear: 'Clear All',
    filterAvailableOnly: 'Show Available Only',
    filterPriceRange: 'Price Range',
    filterCapacity: 'Guest Capacity',
    filterHallType: 'Hall Type',
    filterAmenities: 'Facilities & Amenities',
    filterAll: 'All',

    // Pricing
    startingFrom: 'Starting from',
    capacityLabel: 'Capacity',
    guests: 'guests',
    viewDetails: 'View Details',
    sendEnquiry: 'Send Enquiry',
    checkAvailability: 'Check Availability',

    // Availability statuses
    statusAvailable: 'Available',
    statusBooked: 'Booked',
    statusBlocked: 'Blocked',

    // Roles
    roleCustomer: 'Customer',
    roleVendor: 'Vendor',
    roleAdmin: 'Admin',
  },
  ta: {
    // Tamil translation placeholders structured for future bilingual rollout
    brandName: 'ஹாவென்ட்ரா (HAVENTRA)',
    productName: 'திருமண திட்டமிடுதல்',
    tagline: 'உங்கள் திருமணத்தை ஒரே இடத்தில் திட்டமிடுங்கள்',
    subtagline: 'ஹாவென்ட்ரா மூலம் திருமண சேவைகளைக் கண்டறிந்து எளிதாக திட்டமிடுங்கள்.',
    demoNotice: 'மாதிரி விற்பனையாளர் (டெமோ தகவல்)',
    demoNoticeFull: 'இது மாதிரி சோதனைக்காக உருவாக்கப்பட்ட கற்பனை விவரம்.',

    navHome: 'முகப்பு',
    navExplore: 'ஆராயுங்கள்',
    navCategories: 'வகைகள்',
    navWeddingHalls: 'திருமண மண்டபங்கள்',
    navPartyHalls: 'பார்ட்டி ஹால்கள்',
    navBookings: 'என் முன்பதிவுகள்',
    navProfile: 'சுயவிவரம்',
    navVendorPortal: 'விற்பனையாளர் தளம்',
    navAdmin: 'நிர்வாக பலகை',
    navLogin: 'உள்நுழைய',
    navLogout: 'வெளியேறு',

    searchLocation: 'இடம் / ஊர்',
    searchDate: 'திருமண தேதி',
    searchService: 'சேவை வகை',
    searchButton: 'தேடுங்கள்',
    filterTitle: 'வடிகட்டிகள்',
    filterClear: 'அனைத்தையும் நீக்கு',
    filterAvailableOnly: 'கிடைக்கக்கூடியவை மட்டும்',
    filterPriceRange: 'விலை வரம்பு',
    filterCapacity: 'விருந்தினர் கொள்ளளவு',
    filterHallType: 'மண்டப வகை',
    filterAmenities: 'வசதிகள்',
    filterAll: 'அனைத்தும்',

    startingFrom: 'தொடக்க விலை',
    capacityLabel: 'கொள்ளளவு',
    guests: 'விருந்தினர்கள்',
    viewDetails: 'விவரங்களை காண்க',
    sendEnquiry: 'விசாரணை அனுப்பு',
    checkAvailability: 'கிடைக்குமா என சரிபார்க்க',

    statusAvailable: 'கிடைக்கும்',
    statusBooked: 'முன்பதிவு செய்யப்பட்டது',
    statusBlocked: 'தடுக்கப்பட்டது',

    roleCustomer: 'வாடிக்கையாளர்',
    roleVendor: 'விற்பனையாளர்',
    roleAdmin: 'நிர்வாகி',
  }
};

let currentLanguage: Language = 'en';

export function setLanguage(lang: Language) {
  currentLanguage = lang;
}

export function getLanguage(): Language {
  return currentLanguage;
}

export function t(key: keyof typeof translations['en']): string {
  return translations[currentLanguage]?.[key] || translations['en'][key] || key;
}
