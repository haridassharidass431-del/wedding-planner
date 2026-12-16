import type { ReelItem, VendorServiceItem, VendorSummary } from "@/types/domain";

/**
 * Reference showcase records rendered when Supabase has not yet been connected
 * or seeded with live approved vendors. Clearly flagged as preview listings.
 */
export const SHOWCASE_VENDORS: VendorSummary[] = [
  {
    id: "00000000-0000-4000-8000-000000000101",
    slug: "thiruvarur-thyagaraja-mahal",
    business_name_en: "Thyagaraja Heritage Kalyana Mahal",
    business_name_ta: "தியாகராஜா பாரம்பரிய கல்யாண மஹால்",
    category: "kalyana-mandapam",
    district: "thiruvarur",
    city_area: "South Main Street, Thiruvarur",
    description_en:
      "Thiruvarur's flagship 1,000-seat air-conditioned marriage hall near Sri Thyagarajaswamy Temple with dedicated 400-seat banana-leaf dining hall and parking.",
    description_ta:
      "திருவாரூர் ஸ்ரீ தியாகராஜசுவாமி கோவில் அருகில் 1,000 இருக்கைகள் கொண்ட குளிரூட்டப்பட்ட பிரம்மாண்ட திருமண மஹால் மற்றும் 400 இருக்கை உணவுக்கூடம்.",
    starting_price_inr: 115000,
    approval_status: "approved",
    is_featured: true,
    cover_image_url:
      "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=80",
    average_rating: 4.9,
    review_count: 92,
  },
  {
    id: "00000000-0000-4000-8000-000000000102",
    slug: "cauvery-delta-virundhu-mannargudi",
    business_name_en: "Cauvery Delta Virundhu Caterers",
    business_name_ta: "காவிரி டெல்டா விருந்து சமையல் கலைஞர்கள்",
    category: "catering-virundhu",
    district: "thiruvarur",
    city_area: "Mannargudi, Thiruvarur",
    description_en:
      "Traditional Thanjavur & Thiruvarur style Kalyana Virundhu feasts, live Kumbakonam degree coffee counters, and pure vegetarian/non-veg event catering.",
    description_ta:
      "தஞ்சாவூர் மற்றும் திருவாரூர் பாரம்பரிய கல்யாண வாழை இலை விருந்து, கும்பகோணம் டிகிரி காபி மற்றும் சுப நிகழ்வு சமையல் சேவை.",
    starting_price_inr: 550,
    approval_status: "approved",
    is_featured: true,
    cover_image_url:
      "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1200&q=80",
    average_rating: 4.8,
    review_count: 118,
  },
  {
    id: "00000000-0000-4000-8000-000000000103",
    slug: "kamalalayam-frames-cinema-thiruvarur",
    business_name_en: "Kamalalayam Frames Event Cinema",
    business_name_ta: "கமலாலயம் ஃபிரேம்ஸ் புகைப்படம் & சினிமா",
    category: "photography-cinema",
    district: "thiruvarur",
    city_area: "Vijayapuram, Thiruvarur",
    description_en:
      "4K candid wedding cinematography, drone coverage across the Cauvery Delta, birthday & engagement highlight reels, and heirloom albums.",
    description_ta:
      "4K கேன்டிட் திருமண புகைப்படம், டிரோன் படப்பிடிப்பு, பிறந்தநாள் & நிச்சயதார்த்த ஹைலைட் ரீல்ஸ்.",
    starting_price_inr: 65000,
    approval_status: "approved",
    is_featured: true,
    cover_image_url:
      "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1200&q=80",
    average_rating: 4.9,
    review_count: 64,
  },
  {
    id: "00000000-0000-4000-8000-000000000104",
    slug: "thanjavur-malligai-decor-trichy",
    business_name_en: "Thanjavur Malligai & Mandapam Decor",
    business_name_ta: "தஞ்சாவூர் மல்லிகை & மேடை அலங்காரம்",
    category: "floral-stage-decor",
    district: "thanjavur",
    city_area: "Medical College Road, Thanjavur",
    description_en:
      "Bespoke Madurai jasmine mandapams, brass lamp entrance walkways, birthday balloon & floral themes, and corporate stage backdrops.",
    description_ta:
      "மதுரை மல்லிகை மணமேடை, பித்தளை விளக்கு நுழைவாயில் மற்றும் பிறந்தநாள்/நிறுவன மேடை அலங்காரங்கள்.",
    starting_price_inr: 45000,
    approval_status: "approved",
    is_featured: true,
    cover_image_url:
      "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80",
    average_rating: 4.7,
    review_count: 51,
  },
  {
    id: "00000000-0000-4000-8000-000000000105",
    slug: "kaveri-bridal-studio-chennai",
    business_name_en: "Kaveri Bridal & Muhurtham Studio",
    business_name_ta: "காவேரி மணப்பெண் அலங்கார நிலையம்",
    category: "bridal-makeup",
    district: "chennai",
    city_area: "T. Nagar, Chennai",
    description_en:
      "HD & airbrush bridal artistry, Kanjivaram silk saree pre-pleating and draping, authentic temple poola jada hair styling.",
    description_ta:
      "காஞ்சிபுரம் பட்டுப்புடவை கட்டிவிடுதல், HD பிரைடல் மேக்கப் மற்றும் பாரம்பரிய சடை அலங்காரம்.",
    starting_price_inr: 28000,
    approval_status: "approved",
    is_featured: false,
    cover_image_url:
      "https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?auto=format&fit=crop&w=1200&q=80",
    average_rating: 4.8,
    review_count: 43,
  },
  {
    id: "00000000-0000-4000-8000-000000000106",
    slug: "thiruthuraipoondi-mangala-isai",
    business_name_en: "Delta Mangala Isai & Nadaswaram",
    business_name_ta: "டெல்டா மங்கள இசை & நாதஸ்வர குழு",
    category: "nadaswaram-music",
    district: "thiruvarur",
    city_area: "Thiruthuraipoondi, Thiruvarur",
    description_en:
      "Classical Nadaswaram & Thavil ensemble for auspicious Muhurtham rituals, plus acoustic Carnatic fusion bands and DJs for receptions.",
    description_ta:
      "முகூர்த்த நேர மங்கள நாதஸ்வரம் மற்றும் தவில் இசைக் குழு, மாலை வரவேற்புக்கான கர்நாடக இசை நிகழ்ச்சிகள்.",
    starting_price_inr: 18000,
    approval_status: "approved",
    is_featured: false,
    cover_image_url:
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80",
    average_rating: 4.9,
    review_count: 37,
  },
];

export const SHOWCASE_SERVICES: Record<string, VendorServiceItem[]> = {
  "thiruvarur-thyagaraja-mahal": [
    {
      id: "srv-101",
      vendor_id: "00000000-0000-4000-8000-000000000101",
      title_en: "Full Day Muhurtham & Reception Hall (AC)",
      title_ta: "முழு நாள் முகூர்த்தம் & வரவேற்பு மண்டபம் (AC)",
      description_en: "Main hall (1,000 capacity), 400-seat dining hall, 8 AC rooms, and power backup.",
      description_ta: "1,000 இருக்கை மண்டபம், 400 இருக்கை உணவுக்கூடம், 8 AC அறைகள் மற்றும் ஜெனரேட்டர் வசதி.",
      price_inr: 115000,
      price_unit: "per_day",
      capacity_min: 300,
      capacity_max: 1000,
      is_active: true,
    },
    {
      id: "srv-102",
      vendor_id: "00000000-0000-4000-8000-000000000101",
      title_en: "Evening Engagement / Birthday Banquet Slot",
      title_ta: "மாலை நிச்சயதார்த்தம் / பிறந்தநாள் அரங்கம்",
      description_en: "5-hour evening hall access with stage lighting and guest parking.",
      description_ta: "5 மணி நேர மாலை அரங்க வசதி மற்றும் மேடை விளக்குகள்.",
      price_inr: 58000,
      price_unit: "per_event",
      capacity_min: 100,
      capacity_max: 500,
      is_active: true,
    },
  ],
};

export const SHOWCASE_REELS: ReelItem[] = [
  {
    id: "reel-1",
    vendor_id: "00000000-0000-4000-8000-000000000104",
    vendor_name_en: "Thanjavur Malligai & Mandapam Decor",
    vendor_name_ta: "தஞ்சாவூர் மல்லிகை & மேடை அலங்காரம்",
    vendor_slug: "thanjavur-malligai-decor-trichy",
    title_en: "Sunrise Jasmine Mandapam Transformation",
    title_ta: "அதிகாலை மல்லிகை மணமேடை அலங்காரம்",
    thumbnail_url:
      "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80",
    video_storage_path: "showcase/jasmine-mandapam.mp4",
    district: "thanjavur",
    category: "floral-stage-decor",
    views_count: 14200,
    likes_count: 1840,
  },
  {
    id: "reel-2",
    vendor_id: "00000000-0000-4000-8000-000000000103",
    vendor_name_en: "Kamalalayam Frames Event Cinema",
    vendor_name_ta: "கமலாலயம் ஃபிரேம்ஸ் புகைப்படம்",
    vendor_slug: "kamalalayam-frames-cinema-thiruvarur",
    title_en: "Thiruvarur Temple Muhurtham Drone & Candid Reel",
    title_ta: "திருவாரூர் கோவில் முகூர்த்த கேன்டிட் ரீல்",
    thumbnail_url:
      "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=800&q=80",
    video_storage_path: "showcase/thiruvarur-muhurtham.mp4",
    district: "thiruvarur",
    category: "photography-cinema",
    views_count: 28900,
    likes_count: 3420,
  },
  {
    id: "reel-3",
    vendor_id: "00000000-0000-4000-8000-000000000102",
    vendor_name_en: "Cauvery Delta Virundhu Caterers",
    vendor_name_ta: "காவிரி டெல்டா விருந்து சமையல் கலைஞர்கள்",
    vendor_slug: "cauvery-delta-virundhu-mannargudi",
    title_en: "24-Item Royal Banana Leaf Kalyana Virundhu",
    title_ta: "24 வகை அறுசுவை வாழை இலை கல்யாண விருந்து",
    thumbnail_url:
      "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=800&q=80",
    video_storage_path: "showcase/virundhu-feast.mp4",
    district: "thiruvarur",
    category: "catering-virundhu",
    views_count: 19600,
    likes_count: 2510,
  },
  {
    id: "reel-4",
    vendor_id: "00000000-0000-4000-8000-000000000101",
    vendor_name_en: "Thyagaraja Heritage Kalyana Mahal",
    vendor_name_ta: "தியாகராஜா பாரம்பரிய கல்யாண மஹால்",
    vendor_slug: "thiruvarur-thyagaraja-mahal",
    title_en: "Heritage Hall Grand Lighting Walkthrough",
    title_ta: "பாரம்பரிய மஹால் ஒளி அமைப்பு",
    thumbnail_url:
      "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=800&q=80",
    video_storage_path: "showcase/heritage-hall.mp4",
    district: "thiruvarur",
    category: "kalyana-mandapam",
    views_count: 11300,
    likes_count: 1290,
  },
];
