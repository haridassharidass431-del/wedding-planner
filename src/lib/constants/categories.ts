export interface EventTypeOption {
  slug: string;
  nameEn: string;
  nameTa: string;
  badgeEn: string;
  badgeTa: string;
}

export const EVENT_OCCASIONS: EventTypeOption[] = [
  { slug: "wedding", nameEn: "Wedding", nameTa: "திருமணம்", badgeEn: "Muhurtham", badgeTa: "முகூர்த்தம்" },
  { slug: "reception", nameEn: "Reception", nameTa: "வரவேற்பு", badgeEn: "Evening Gala", badgeTa: "வரவேற்பு" },
  { slug: "engagement", nameEn: "Engagement", nameTa: "நிச்சயதார்த்தம்", badgeEn: "Nichayathartham", badgeTa: "நிச்சயம்" },
  { slug: "birthday", nameEn: "Birthday", nameTa: "பிறந்தநாள்", badgeEn: "Celebration", badgeTa: "பிறந்தநாள்" },
  { slug: "baby-shower", nameEn: "Baby Shower", nameTa: "வளைகாப்பு", badgeEn: "Valaikappu", badgeTa: "வளைகாப்பு" },
  { slug: "corporate", nameEn: "Corporate Events", nameTa: "நிறுவன நிகழ்வுகள்", badgeEn: "Business", badgeTa: "வணிகம்" },
  { slug: "other", nameEn: "Other Functions", nameTa: "பிற சுப நிகழ்வுகள்", badgeEn: "Celebrations", badgeTa: "விழாக்கள்" },
];

export interface EventCategory {
  slug: string;
  nameEn: string;
  nameTa: string;
  summaryEn: string;
  summaryTa: string;
  iconKey:
    | "building"
    | "utensils"
    | "camera"
    | "sparkles"
    | "flower"
    | "music"
    | "palette"
    | "lamp";
}

export const EVENT_CATEGORIES: EventCategory[] = [
  {
    slug: "kalyana-mandapam",
    nameEn: "Marriage Halls & Mahals",
    nameTa: "திருமண மண்டபங்கள் & மஹால்கள்",
    summaryEn: "AC marriage halls, heritage venues & banquet spaces",
    summaryTa: "குளிரூட்டப்பட்ட மண்டபங்கள் & பாரம்பரிய அரங்குகள்",
    iconKey: "building",
  },
  {
    slug: "catering-virundhu",
    nameEn: "Catering & Virundhu",
    nameTa: "சமையல் & விருந்து",
    summaryEn: "Authentic Tamil banana-leaf feasts & multi-cuisine",
    summaryTa: "பாரம்பரிய வாழை இலை விருந்து & நவீன உணவு வகைகள்",
    iconKey: "utensils",
  },
  {
    slug: "photography-cinema",
    nameEn: "Photography & Cinema",
    nameTa: "புகைப்படம் & வீடியோ",
    summaryEn: "Candid storytelling, drone reels & traditional albums",
    summaryTa: "கேன்டிட் புகைப்படம், டிரோன் ரீல்ஸ் & வீடியோ",
    iconKey: "camera",
  },
  {
    slug: "bridal-makeup",
    nameEn: "Bridal Makeup & Styling",
    nameTa: "மணப்பெண் அலங்காரம்",
    summaryEn: "Muhurtham saree draping, temple jewellery & HD makeup",
    summaryTa: "முகூர்த்த புடவை கட்டிவிடுதல் & பிரைடல் மேக்கப்",
    iconKey: "sparkles",
  },
  {
    slug: "floral-stage-decor",
    nameEn: "Floral & Stage Decor",
    nameTa: "பூ அலங்காரம் & மேடை",
    summaryEn: "Jasmine garlands, themed mandapams & entrance arches",
    summaryTa: "மல்லிகை பூ அலங்காரம் & மணமேடை வடிவமைப்பு",
    iconKey: "flower",
  },
  {
    slug: "nadaswaram-music",
    nameEn: "Nadaswaram & Live Music",
    nameTa: "நாதஸ்வரம் & இன்னிசை",
    summaryEn: "Mangala isai, carnatic fusion, DJs & chenda melam",
    summaryTa: "மங்கள இசை, கர்நாடக இசை & செண்டை மேளம்",
    iconKey: "music",
  },
  {
    slug: "mehandi-sangeet",
    nameEn: "Mehandi & Cultural Artists",
    nameTa: "மெஹந்தி & கலைஞர்கள்",
    summaryEn: "Organic henna artists, Kolam specialists & hosts",
    summaryTa: "இயற்கை மருதாணி, கோலம் & நிகழ்ச்சி தொகுப்பாளர்கள்",
    iconKey: "palette",
  },
  {
    slug: "lighting-sound",
    nameEn: "Lighting, Pandal & Sound",
    nameTa: "ஒளி, ஒலி & பந்தல்",
    summaryEn: "LED walls, temple illumination, shamiana & audio",
    summaryTa: "எல்.இ.டி திரை, வண்ண விளக்குகள் & ஒலி அமைப்பு",
    iconKey: "lamp",
  },
];
