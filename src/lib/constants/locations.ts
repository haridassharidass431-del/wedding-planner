export interface StateOption {
  slug: string;
  nameEn: string;
  nameTa: string;
  isActiveLaunch: boolean;
}

export interface TownLocalityOption {
  districtSlug: string;
  townEn: string;
  townTa: string;
  localities: { nameEn: string; nameTa: string; pinCode: string }[];
}

export const SUPPORTED_STATES: StateOption[] = [
  { slug: "tamil-nadu", nameEn: "Tamil Nadu", nameTa: "தமிழ்நாடு", isActiveLaunch: true },
  { slug: "puducherry", nameEn: "Puducherry (Expanding)", nameTa: "புதுச்சேரி (விரைவில்)", isActiveLaunch: false },
  { slug: "kerala", nameEn: "Kerala (Expanding)", nameTa: "கேரளா (விரைவில்)", isActiveLaunch: false },
  { slug: "karnataka", nameEn: "Karnataka (Expanding)", nameTa: "கர்நாடகா (விரைவில்)", isActiveLaunch: false },
];

export const TAMIL_NADU_TOWNS: TownLocalityOption[] = [
  {
    districtSlug: "thiruvarur",
    townEn: "Thiruvarur",
    townTa: "திருவாரூர்",
    localities: [
      { nameEn: "South Main Street", nameTa: "தெற்கு வீதி", pinCode: "610001" },
      { nameEn: "Vijayapuram", nameTa: "விஜயபுரம்", pinCode: "610001" },
      { nameEn: "Kamalalayam West", nameTa: "கமலாலயம் மேற்கு", pinCode: "610001" },
      { nameEn: "Madappuram", nameTa: "மடப்புரம்", pinCode: "610002" },
    ],
  },
  {
    districtSlug: "thiruvarur",
    townEn: "Mannargudi",
    townTa: "மன்னார்குடி",
    localities: [
      { nameEn: "Big Bazaar", nameTa: "பெரிய கடைத்தெரு", pinCode: "614001" },
      { nameEn: "Rajagopalaswamy Temple Area", nameTa: "ராஜகோபாலசாமி கோவில் பகுதி", pinCode: "614001" },
      { nameEn: "Asesham", nameTa: "அசேஷம்", pinCode: "614001" },
    ],
  },
  {
    districtSlug: "thiruvarur",
    townEn: "Thiruthuraipoondi",
    townTa: "திருத்துறைப்பூண்டி",
    localities: [
      { nameEn: "Town Center", nameTa: "நகர மையம்", pinCode: "614713" },
      { nameEn: "Mettupalayam", nameTa: "மேட்டுப்பாளையம்", pinCode: "614713" },
    ],
  },
  {
    districtSlug: "thiruvarur",
    townEn: "Nannilam",
    townTa: "நன்னிலம்",
    localities: [
      { nameEn: "Main Road", nameTa: "பிரதான சாலை", pinCode: "610105" },
      { nameEn: "Peralam", nameTa: "பேரளம்", pinCode: "609405" },
    ],
  },
  {
    districtSlug: "thiruvarur",
    townEn: "Needamangalam",
    townTa: "நீடாமங்கலம்",
    localities: [
      { nameEn: "Railway Junction", nameTa: "ரயில் நிலையம்", pinCode: "614404" },
      { nameEn: "Koothanallur", nameTa: "கூத்தாநல்லூர்", pinCode: "614101" },
    ],
  },
  {
    districtSlug: "thiruvarur",
    townEn: "Kudavasal",
    townTa: "குடவாசல்",
    localities: [
      { nameEn: "Kudavasal Town", nameTa: "குடவாசல் நகரம்", pinCode: "612601" },
      { nameEn: "Valangaiman", nameTa: "வலங்கைமான்", pinCode: "612804" },
    ],
  },
  {
    districtSlug: "thanjavur",
    townEn: "Thanjavur",
    townTa: "தஞ்சாவூர்",
    localities: [
      { nameEn: "Medical College Road", nameTa: "மருத்துவக் கல்லூரி சாலை", pinCode: "613004" },
      { nameEn: "Old Bus Stand", nameTa: "பழைய பேருந்து நிலையம்", pinCode: "613001" },
    ],
  },
  {
    districtSlug: "thanjavur",
    townEn: "Kumbakonam",
    townTa: "கும்பகோணம்",
    localities: [
      { nameEn: "Town Hall Road", nameTa: "டவுன் ஹால் சாலை", pinCode: "612001" },
      { nameEn: "Darasuram", nameTa: "தாராசுரம்", pinCode: "612702" },
    ],
  },
  {
    districtSlug: "nagapattinam",
    townEn: "Nagapattinam",
    townTa: "நாகப்பட்டினம்",
    localities: [
      { nameEn: "Public Office Road", nameTa: "பொது அலுவலக சாலை", pinCode: "611001" },
      { nameEn: "Velankanni", nameTa: "வேளாங்கண்ணி", pinCode: "611111" },
    ],
  },
  {
    districtSlug: "mayiladuthurai",
    townEn: "Mayiladuthurai",
    townTa: "மயிலாடுதுறை",
    localities: [
      { nameEn: "Koranad", nameTa: "கூறைநாடு", pinCode: "609001" },
      { nameEn: "Sirkazhi", nameTa: "சீர்காழி", pinCode: "609110" },
    ],
  },
  {
    districtSlug: "chennai",
    townEn: "Chennai",
    townTa: "சென்னை",
    localities: [
      { nameEn: "T. Nagar", nameTa: "தி. நகர்", pinCode: "600017" },
      { nameEn: "Mylapore", nameTa: "மயிலாப்பூர்", pinCode: "600004" },
      { nameEn: "Anna Nagar", nameTa: "அண்ணா நகர்", pinCode: "600040" },
    ],
  },
  {
    districtSlug: "coimbatore",
    townEn: "Coimbatore",
    townTa: "கோயம்புத்தூர்",
    localities: [
      { nameEn: "RS Puram", nameTa: "ஆர்.எஸ். புரம்", pinCode: "641002" },
      { nameEn: "Peelamedu", nameTa: "பீளமேடு", pinCode: "641004" },
    ],
  },
  {
    districtSlug: "madurai",
    townEn: "Madurai",
    townTa: "மதுரை",
    localities: [
      { nameEn: "KK Nagar", nameTa: "கே.கே. நகர்", pinCode: "625020" },
      { nameEn: "Anna Nagar", nameTa: "அண்ணா நகர்", pinCode: "625020" },
    ],
  },
  {
    districtSlug: "tiruchirappalli",
    townEn: "Tiruchirappalli",
    townTa: "திருச்சிராப்பள்ளி",
    localities: [
      { nameEn: "Thillai Nagar", nameTa: "தில்லை நகர்", pinCode: "620018" },
      { nameEn: "Srirangam", nameTa: "ஸ்ரீரங்கம்", pinCode: "620006" },
    ],
  },
];

export const MAHAL_FACILITIES = [
  { id: "ac_hall", en: "Air-Conditioned Hall", ta: "குளிரூட்டப்பட்ட மண்டபம்" },
  { id: "dining_hall", en: "Separate Dining Hall", ta: "தனி உணவுக்கூடம்" },
  { id: "parking", en: "Car & Bus Parking", ta: "கார் & பேருந்து நிறுத்துமிடம்" },
  { id: "generator", en: "Generator Backup", ta: "ஜெனரேட்டர் வசதி" },
  { id: "guest_rooms", en: "AC Guest Rooms", ta: "AC விருந்தினர் அறைகள்" },
  { id: "veg_kitchen", en: "Pure Veg Kitchen", ta: "சைவ சமையலறை" },
  { id: "stage_audio", en: "Stage & Basic Sound", ta: "மேடை & ஒலி அமைப்பு" },
  { id: "wheelchair", en: "Wheelchair Accessible", ta: "சக்கர நாற்காலி வசதி" },
] as const;

export function findLocationByPinCode(pinCode: string): {
  districtSlug: string;
  townEn: string;
  localityEn: string;
} | null {
  const clean = pinCode.trim();
  if (!/^[1-9][0-9]{5}$/.test(clean)) return null;
  for (const town of TAMIL_NADU_TOWNS) {
    const loc = town.localities.find((l) => l.pinCode === clean);
    if (loc) {
      return {
        districtSlug: town.districtSlug,
        townEn: town.townEn,
        localityEn: loc.nameEn,
      };
    }
  }
  return null;
}
