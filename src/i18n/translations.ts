export type Language = 'en' | 'ta';

export interface Translations {
  // Navigation & Core
  home: string;
  explore: string;
  weddingHalls: string;
  partyHalls: string;
  photography: string;
  catering: string;
  decoration: string;
  makeup: string;
  location: string;
  bookHall: string;
  profile: string;
  editProfile: string;
  myBookings: string;
  login: string;
  signup: string;
  logout: string;
  switchRole: string;

  // Search & Filter
  search: string;
  searchPlaceholder: string;
  filter: string;
  filters: string;
  applyFilters: string;
  clearAll: string;
  reset: string;
  sortBy: string;
  showingResults: string;
  noResultsFound: string;
  activeFilters: string;

  // Filter Categories & Criteria
  budget: string;
  price: string;
  startingPrice: string;
  rating: string;
  capacity: string;
  availability: string;
  available: string;
  unavailable: string;
  availableOnly: string;
  targetDate: string;
  facilities: string;
  essentialFacilities: string;
  ac: string;
  parking: string;
  dining: string;
  rooms: string;
  stage: string;
  decorationAvailable: string;
  allLocations: string;
  allBudgets: string;
  anyCapacity: string;
  anyRating: string;

  // Specialized Filters
  photographyType: string;
  foodType: string;
  serviceType: string;
  decorationType: string;
  candid: string;
  traditional: string;
  drone: string;
  cinematic: string;
  pureVeg: string;
  vegAndNonVeg: string;
  bananaLeaf: string;
  buffet: string;
  floral: string;
  traditionalTemple: string;
  themeLighting: string;

  saveChanges: string;
  cancel: string;
  viewDetails: string;
  checkAndEnquire: string;
  services: string;
  customerAccount: string;
  vendorAccount: string;
  adminPortal: string;
  verifiedVendor: string;
  startingFrom: string;
  perDay: string;
  perPlate: string;
  perEvent: string;
  fullName: string;
  phoneNumber: string;
  addressLabel: string;
  businessName: string;
  ownerName: string;
  categoryTitle: string;
  descriptionLabel: string;
  photosLabel: string;
  emailProtectedNotice: string;

  // New Profile Keys
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  city: string;
  district: string;
  pincode: string;
  preferredLanguage: string;
  uploadPhoto: string;
  removePhoto: string;
  emailCannotBeChanged: string;
  ownerFirstName: string;
  ownerLastName: string;
  mapCoordinates: string;
  priceRange: string;

  // Calendar & Booking
  selectBookingDate: string;
  bookHallTitle: string;
  availableStatus: string;
  unavailableStatus: string;
  pastDateStatus: string;
  thisDateUnavailable: string;
  timeSlot: string;
  fullDay: string;
  morningSlot: string;
  eveningSlot: string;
  estimatedGuests: string;
  specialRequirements: string;
  submitBookingRequest: string;
  bookingPendingNotice: string;

  // Vendor Decisions
  bookingRequests: string;
  acceptBooking: string;
  declineBooking: string;
  declineReason: string;
  confirmDecline: string;
  bookingConfirmedAlert: string;
  duplicateBookingPrevented: string;

  // Booking Statuses
  statusPending: string;
  statusConfirmed: string;
  statusDeclined: string;
  statusCancelled: string;
  statusCompleted: string;
  cancelBooking: string;
  confirmCancelBooking: string;

  // Notifications
  notifications: string;
  markAllAsRead: string;
  noNotifications: string;

  // AI Assistant
  aiAssistant: string;
  aiWeddingAssistant: string;
  aiDecisionSupport: string;
  aiDisclaimer: string;
  askAiPlaceholder: string;
  summarizeRequest: string;
}

export const translations: Record<Language, Translations> = {
  en: {
    home: 'Home',
    explore: 'Explore Services',
    weddingHalls: 'Wedding Halls',
    partyHalls: 'Party Halls',
    photography: 'Photography',
    catering: 'Catering',
    decoration: 'Decoration',
    makeup: 'Bridal Makeup',
    location: 'Location',
    bookHall: 'Book Hall',
    profile: 'Profile',
    editProfile: 'Edit Profile',
    myBookings: 'My Bookings',
    login: 'Login',
    signup: 'Sign Up',
    logout: 'Logout',
    switchRole: 'Switch Role',

    search: 'Search',
    searchPlaceholder: 'Search by venue name, service, or locality...',
    filter: 'Filter',
    filters: 'Filters',
    applyFilters: 'Apply Filters',
    clearAll: 'Clear All',
    reset: 'Reset',
    sortBy: 'Sort By',
    showingResults: 'Showing Results',
    noResultsFound: 'No matching vendors found for this criteria.',
    activeFilters: 'Active Filters',

    budget: 'Budget',
    price: 'Price',
    startingPrice: 'Starting Price',
    rating: 'Rating',
    capacity: 'Guest Capacity',
    availability: 'Availability',
    available: 'Available',
    unavailable: 'Unavailable',
    availableOnly: 'Available Dates Only',
    targetDate: 'Event / Wedding Date',
    facilities: 'Facilities',
    essentialFacilities: 'Essential Facilities',
    ac: 'Centralized AC',
    parking: 'Car Parking',
    dining: 'Dining Hall',
    rooms: 'Guest Rooms',
    stage: 'Elevated Stage',
    decorationAvailable: 'In-house Decoration',
    allLocations: 'All Locations',
    allBudgets: 'All Budgets',
    anyCapacity: 'Any Capacity',
    anyRating: 'Any Rating',

    photographyType: 'Photography Style',
    foodType: 'Food Type',
    serviceType: 'Service Style',
    decorationType: 'Decoration Style',
    candid: 'Candid Photography',
    traditional: 'Traditional Video & Photo',
    drone: 'Drone Aerial Shoot',
    cinematic: 'Cinematic Film',
    pureVeg: 'Pure Vegetarian',
    vegAndNonVeg: 'Vegetarian & Non-Veg',
    bananaLeaf: 'Traditional Banana Leaf',
    buffet: 'Buffet Setup',
    floral: 'Fresh Floral Mandapam',
    traditionalTemple: 'Temple Heritage Setup',
    themeLighting: 'Palace Theme & LED',

    saveChanges: 'Save Changes',
    cancel: 'Cancel',
    viewDetails: 'View Details',
    checkAndEnquire: 'Check & Enquire',
    services: 'Services',
    customerAccount: 'Customer Account',
    vendorAccount: 'Vendor Account',
    adminPortal: 'Admin Portal',
    verifiedVendor: 'Verified Partner',
    startingFrom: 'Starting from',
    perDay: 'per day',
    perPlate: 'per plate',
    perEvent: 'per event',
    fullName: 'Full Name',
    phoneNumber: 'Phone Number',
    addressLabel: 'Address',
    businessName: 'Business / Venue Name',
    ownerName: 'Owner / Contact Person',
    categoryTitle: 'Service Category',
    descriptionLabel: 'Business Description',
    photosLabel: 'Photos & Gallery',
    emailProtectedNotice: 'Email is protected and tied to account credentials.',

    firstName: 'First Name',
    lastName: 'Last Name',
    dateOfBirth: 'Date of Birth',
    city: 'City / Town',
    district: 'District',
    pincode: 'Pincode',
    preferredLanguage: 'Preferred Language',
    uploadPhoto: 'Upload / Change Photo',
    removePhoto: 'Remove Photo',
    emailCannotBeChanged: 'Email address cannot be changed after account creation.',
    ownerFirstName: 'Owner First Name',
    ownerLastName: 'Owner Last Name',
    mapCoordinates: 'Map Location / Coordinates',
    priceRange: 'Price / Budget Range',

    selectBookingDate: 'Select Booking Date',
    bookHallTitle: 'Book Wedding Hall',
    availableStatus: 'Available',
    unavailableStatus: 'Unavailable',
    pastDateStatus: 'Past Date',
    thisDateUnavailable: 'This date is unavailable or already booked.',
    timeSlot: 'Event Time Slot',
    fullDay: 'Full Day (24 Hours)',
    morningSlot: 'Morning Muhurtham (6 AM - 2 PM)',
    eveningSlot: 'Evening Reception (4 PM - 11 PM)',
    estimatedGuests: 'Estimated Guest Count',
    specialRequirements: 'Special Requirements / Notes',
    submitBookingRequest: 'Submit Booking Request',
    bookingPendingNotice: 'Your booking request is submitted with status PENDING. The venue manager will review and confirm.',

    bookingRequests: 'Booking Requests',
    acceptBooking: 'Accept Booking',
    declineBooking: 'Decline Booking',
    declineReason: 'Reason for declining (Optional)',
    confirmDecline: 'Confirm Decline',
    bookingConfirmedAlert: 'Booking has been successfully confirmed and the date is locked!',
    duplicateBookingPrevented: 'Conflict: Another booking has already confirmed this date.',

    statusPending: 'Pending Review',
    statusConfirmed: 'Confirmed',
    statusDeclined: 'Declined',
    statusCancelled: 'Cancelled',
    statusCompleted: 'Completed',
    cancelBooking: 'Cancel Booking',
    confirmCancelBooking: 'Are you sure you want to cancel this booking?',

    notifications: 'Notifications',
    markAllAsRead: 'Mark all as read',
    noNotifications: 'No notifications yet',

    aiAssistant: 'AI Assistant',
    aiWeddingAssistant: 'AI Wedding Assistant',
    aiDecisionSupport: 'AI Decision-Support System',
    aiDisclaimer: 'AI provides recommendations based on live application data. Final booking decisions must be confirmed manually.',
    askAiPlaceholder: 'Ask about wedding halls, budgets, availability, or compare options...',
    summarizeRequest: 'AI Request Summary',
  },

  ta: {
    home: 'முகப்பு',
    explore: 'சேவைகள்',
    weddingHalls: 'திருமண மண்டபம்',
    partyHalls: 'பார்ட்டி ஹால்',
    photography: 'புகைப்படம் & வீடியோ',
    catering: 'உணவு கேட்டரிங்',
    decoration: 'அலங்காரம்',
    makeup: 'மணப்பெண் அலங்காரம்',
    location: 'இடம்',
    bookHall: 'மண்டபம் புக் செய்ய',
    profile: 'சுயவிவரம்',
    editProfile: 'சுயவிவரம் திருத்து',
    myBookings: 'எனது முன்பதிவுகள்',
    login: 'உள்நுழை',
    signup: 'பதிவு செய்',
    logout: 'வெளியேறு',
    switchRole: 'பங்கு மாற்று',

    search: 'தேடு',
    searchPlaceholder: 'மண்டபப் பெயர், சேவை அல்லது ஊர் தேடவும்...',
    filter: 'வடிகட்டி',
    filters: 'வடிகட்டிகள்',
    applyFilters: 'வடிகட்டியைப் பயன்படுத்து',
    clearAll: 'அனைத்தையும் நீக்கு',
    reset: 'மீட்டமை',
    sortBy: 'வரிசைப்படுத்து',
    showingResults: 'காட்டப்படும் முடிவுகள்',
    noResultsFound: 'உங்கள் வடிகட்டிக்கு ஏற்ற நிறுவனங்கள் கிடைக்கவில்லை.',
    activeFilters: 'செயலில் உள்ள வடிகட்டிகள்',

    budget: 'பட்ஜெட்',
    price: 'விலை',
    startingPrice: 'தொடக்க விலை',
    rating: 'மதிப்பீடு',
    capacity: 'விருந்தினர் கொள்ளளவு',
    availability: 'தேதி இருப்பு',
    available: 'கிடைக்கும்',
    unavailable: 'முன்பதிவு முடிந்தது',
    availableOnly: 'கிடைக்கும் மண்டபங்கள் மட்டும்',
    targetDate: 'திருமண / நிகழ்ச்சி தேதி',
    facilities: 'வசதிகள்',
    essentialFacilities: 'முக்கிய வசதிகள்',
    ac: 'ஏசி வசதி',
    parking: 'கார் பார்க்கிங்',
    dining: 'உணவுக்கூடம்',
    rooms: 'தங்கும் அறைகள்',
    stage: 'மேடை அமைப்பு',
    decorationAvailable: 'அலங்கார வசதி',
    allLocations: 'அனைத்து ஊர்களும்',
    allBudgets: 'அனைத்து பட்ஜெட்',
    anyCapacity: 'எல்லா கொள்ளளவும்',
    anyRating: 'அனைத்து மதிப்பீடு',

    photographyType: 'புகைப்பட பாணி',
    foodType: 'உணவு வகை',
    serviceType: 'பரிமாறும் முறை',
    decorationType: 'அலங்கார வகை',
    candid: 'கேண்டிட் போட்டோகிராபி',
    traditional: 'பாரம்பரிய வீடியோ',
    drone: 'ட்ரோன் படப்பிடிப்பு',
    cinematic: 'சினிமாடிக் படம்',
    pureVeg: 'தூய சைவ உணவு',
    vegAndNonVeg: 'சைவம் மற்றும் அசைவம்',
    bananaLeaf: 'பாரம்பரிய வாழை இலை விருந்து',
    buffet: 'பஃபே முறை',
    floral: 'இயற்கை மலர் அலங்காரம்',
    traditionalTemple: 'கோவில் பாரம்பரிய மேடை',
    themeLighting: 'அரண்மனை தீம் & எல்இடி',

    saveChanges: 'மாற்றங்களைச் சேமி',
    cancel: 'ரத்து செய்',
    viewDetails: 'விவரங்கள் பார்க்க',
    checkAndEnquire: 'விசாரித்துப் பதிவு செய்',
    services: 'சேவைகள்',
    customerAccount: 'வாடிக்கையாளர் கணக்கு',
    vendorAccount: 'விற்பனையாளர் கணக்கு',
    adminPortal: 'நிர்வாக தளம்',
    verifiedVendor: 'சரிபார்க்கப்பட்ட கூட்டாளர்',
    startingFrom: 'ஆரம்ப விலை',
    perDay: 'ஒரு நாளைக்கு',
    perPlate: 'ஒரு நபருக்கு',
    perEvent: 'நிகழ்ச்சிக்கு',
    fullName: 'முழு பெயர்',
    phoneNumber: 'தொலைபேசி எண்',
    addressLabel: 'முகவரி',
    businessName: 'வணிக / மண்டபப் பெயர்',
    ownerName: 'உரிமையாளர் / தொடர்பு நபர்',
    categoryTitle: 'சேவை வகை',
    descriptionLabel: 'வணிக விளக்கம்',
    photosLabel: 'புகைப்படங்கள் & கேலரி',
    emailProtectedNotice: 'மின்னஞ்சல் கணக்கு சான்றுகளுடன் இணைக்கப்பட்டு பாதுகாக்கப்பட்டுள்ளது.',

    firstName: 'முதல் பெயர்',
    lastName: 'கடைசி பெயர்',
    dateOfBirth: 'பிறந்த தேதி',
    city: 'நகரம் / ஊர்',
    district: 'மாவட்டம்',
    pincode: 'அஞ்சல் குறியீடு',
    preferredLanguage: 'விருப்ப மொழி',
    uploadPhoto: 'புகைப்படம் மாற்ற / பதிவேற்ற',
    removePhoto: 'புகைப்படத்தை நீக்கு',
    emailCannotBeChanged: 'கணக்கு உருவாக்கிய பின் மின்னஞ்சலை மாற்ற முடியாது.',
    ownerFirstName: 'உரிமையாளர் முதல் பெயர்',
    ownerLastName: 'உரிமையாளர் கடைசி பெயர்',
    mapCoordinates: 'வரைபட அமைவிடம் / ஜிபிஎஸ்',
    priceRange: 'விலை / பட்ஜெட் வரம்பு',

    selectBookingDate: 'முன்பதிவு தேதியைத் தேர்ந்தெடுக்கவும்',
    bookHallTitle: 'திருமண மண்டபம் முன்பதிவு',
    availableStatus: 'கிடைக்கும்',
    unavailableStatus: 'கிடைக்காது',
    pastDateStatus: 'கடந்த தேதி',
    thisDateUnavailable: 'இந்த தேதி கிடைக்காது அல்லது ஏற்கனவே முன்பதிவு செய்யப்பட்டுள்ளது.',
    timeSlot: 'நிகழ்ச்சி நேரம்',
    fullDay: 'முழு நாள் (24 மணிநேரம்)',
    morningSlot: 'காலை முகூர்த்தம் (காலை 6 - மதியம் 2)',
    eveningSlot: 'மாலை வரவேற்பு (மாலை 4 - இரவு 11)',
    estimatedGuests: 'எதிர்பார்க்கப்படும் விருந்தினர் எண்ணிக்கை',
    specialRequirements: 'சிறப்பு தேவைகள் / குறிப்புகள்',
    submitBookingRequest: 'முன்பதிவு கோரிக்கையை சமர்ப்பிக்கவும்',
    bookingPendingNotice: 'உங்கள் கோரிக்கை PENDING நிலையில் சமர்ப்பிக்கப்பட்டுள்ளது. மண்டப நிர்வாகி சரிபார்த்து உறுதி செய்வார்.',

    bookingRequests: 'முன்பதிவு கோரிக்கைகள்',
    acceptBooking: 'முன்பதிவை ஏற்கவும்',
    declineBooking: 'முன்பதிவை நிராகரிக்கவும்',
    declineReason: 'நிராகரிப்பதற்கான காரணம் (விருப்பத்தேர்வு)',
    confirmDecline: 'நிராகரிப்பை உறுதிசெய்',
    bookingConfirmedAlert: 'முன்பதிவு வெற்றிகரமாக உறுதி செய்யப்பட்டு தேதி பூட்டப்பட்டது!',
    duplicateBookingPrevented: 'முரண்பாடு: இந்த தேதியை மற்றொரு முன்பதிவு ஏற்கனவே உறுதி செய்துவிட்டது.',

    statusPending: 'பரிசீலனையில் உள்ளது',
    statusConfirmed: 'உறுதி செய்யப்பட்டது',
    statusDeclined: 'நிராகரிக்கப்பட்டது',
    statusCancelled: 'ரத்து செய்யப்பட்டது',
    statusCompleted: 'நிறைவடைந்தது',
    cancelBooking: 'முன்பதிவை ரத்துசெய்',
    confirmCancelBooking: 'இந்த முன்பதிவை நிச்சயமாக ரத்து செய்ய விரும்புகிறீர்களா?',

    notifications: 'அறிவிப்புகள்',
    markAllAsRead: 'அனைத்தையும் படித்ததாகக் குறிக்க',
    noNotifications: 'தற்போது அறிவிப்புகள் இல்லை',

    aiAssistant: 'AI உதவியாளர்',
    aiWeddingAssistant: 'AI திருமண உதவியாளர்',
    aiDecisionSupport: 'AI முடிவெடுக்கும் ஆதரவு அமைப்பு',
    aiDisclaimer: 'நேரடி பயன்பாட்டுத் தரவுகளின் அடிப்படையில் AI பரிந்துரைகளை வழங்குகிறது. இறுதி முன்பதிவு முடிவுகள் கைமுறையாக உறுதி செய்யப்பட வேண்டும்.',
    askAiPlaceholder: 'மண்டபங்கள், பட்ஜெட், தேதிகள் அல்லது ஒப்பீடு பற்றி கேளுங்கள்...',
    summarizeRequest: 'AI கோரிக்கை சுருக்கம்',
  },
};
