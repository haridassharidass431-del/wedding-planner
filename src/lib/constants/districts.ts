export interface DistrictOption {
  slug: string;
  nameEn: string;
  nameTa: string;
  isLaunchHub?: boolean;
}

/**
 * All 38 districts of Tamil Nadu, prioritizing Thiruvarur as the launch district
 * while keeping the list cleanly extensible for All-India state expansion.
 */
export const TAMIL_NADU_DISTRICTS: DistrictOption[] = [
  { slug: "thiruvarur", nameEn: "Thiruvarur", nameTa: "திருவாரூர்", isLaunchHub: true },
  { slug: "thanjavur", nameEn: "Thanjavur", nameTa: "தஞ்சாவூர்" },
  { slug: "nagapattinam", nameEn: "Nagapattinam", nameTa: "நாகப்பட்டினம்" },
  { slug: "mayiladuthurai", nameEn: "Mayiladuthurai", nameTa: "மயிலாடுதுறை" },
  { slug: "ariyalur", nameEn: "Ariyalur", nameTa: "அரியலூர்" },
  { slug: "chengalpattu", nameEn: "Chengalpattu", nameTa: "செங்கல்பட்டு" },
  { slug: "chennai", nameEn: "Chennai", nameTa: "சென்னை" },
  { slug: "coimbatore", nameEn: "Coimbatore", nameTa: "கோயம்புத்தூர்" },
  { slug: "cuddalore", nameEn: "Cuddalore", nameTa: "கடலூர்" },
  { slug: "dharmapuri", nameEn: "Dharmapuri", nameTa: "தர்மபுரி" },
  { slug: "dindigul", nameEn: "Dindigul", nameTa: "திண்டுக்கல்" },
  { slug: "erode", nameEn: "Erode", nameTa: "ஈரோடு" },
  { slug: "kallakurichi", nameEn: "Kallakurichi", nameTa: "கள்ளக்குறிச்சி" },
  { slug: "kancheepuram", nameEn: "Kancheepuram", nameTa: "காஞ்சிபுரம்" },
  { slug: "kanyakumari", nameEn: "Kanyakumari", nameTa: "கன்னியாகுமரி" },
  { slug: "karur", nameEn: "Karur", nameTa: "கரூர்" },
  { slug: "krishnagiri", nameEn: "Krishnagiri", nameTa: "கிருஷ்ணகிரி" },
  { slug: "madurai", nameEn: "Madurai", nameTa: "மதுரை" },
  { slug: "namakkal", nameEn: "Namakkal", nameTa: "நாமக்கல்" },
  { slug: "nilgiris", nameEn: "The Nilgiris", nameTa: "நீலகிரி" },
  { slug: "perambalur", nameEn: "Perambalur", nameTa: "பெரம்பலூர்" },
  { slug: "pudukkottai", nameEn: "Pudukkottai", nameTa: "புதுக்கோட்டை" },
  { slug: "ramanathapuram", nameEn: "Ramanathapuram", nameTa: "இராமநாதபுரம்" },
  { slug: "ranipet", nameEn: "Ranipet", nameTa: "ராணிப்பேட்டை" },
  { slug: "salem", nameEn: "Salem", nameTa: "சேலம்" },
  { slug: "sivaganga", nameEn: "Sivaganga", nameTa: "சிவகங்கை" },
  { slug: "tenkasi", nameEn: "Tenkasi", nameTa: "தென்காசி" },
  { slug: "theni", nameEn: "Theni", nameTa: "தேனி" },
  { slug: "thoothukudi", nameEn: "Thoothukudi", nameTa: "தூத்துக்குடி" },
  { slug: "tiruchirappalli", nameEn: "Tiruchirappalli", nameTa: "திருச்சிராப்பள்ளி" },
  { slug: "tirunelveli", nameEn: "Tirunelveli", nameTa: "திருநெல்வேலி" },
  { slug: "tirupathur", nameEn: "Tirupathur", nameTa: "திருப்பத்தூர்" },
  { slug: "tiruppur", nameEn: "Tiruppur", nameTa: "திருப்பூர்" },
  { slug: "tiruvallur", nameEn: "Tiruvallur", nameTa: "திருவள்ளூர்" },
  { slug: "tiruvannamalai", nameEn: "Tiruvannamalai", nameTa: "திருவண்ணாமலை" },
  { slug: "vellore", nameEn: "Vellore", nameTa: "வேலூர்" },
  { slug: "viluppuram", nameEn: "Viluppuram", nameTa: "விழுப்புரம்" },
  { slug: "virudhunagar", nameEn: "Virudhunagar", nameTa: "விருதுநகர்" },
];
