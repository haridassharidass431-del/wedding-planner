import type { ReelItem, VendorServiceItem, VendorSummary } from "@/types/domain";

/**
 * Reference showcase records rendered during Phase 1 preview when Supabase
 * is not yet connected or has not been seeded with live approved vendors.
 * These are clearly badged in the UI as showcase listings.
 */
export const SHOWCASE_VENDORS: VendorSummary[] = [
  {
    id: "00000000-0000-4000-8000-000000000101",
    slug: "meenakshi-palace-mandapam-madurai",
    business_name_en: "Meenakshi Palace Kalyana Mandapam",
    business_name_ta: "மீனாட்சி பேலஸ் கல்யாண மண்டபம்",
    category: "kalyana-mandapam",
    district: "madurai",
    city_area: "KK Nagar, Madurai",
    description_en:
      "Grand 1,200-seat centrally air-conditioned wedding hall with traditional Chettinad pillar facade, dedicated dining hall for 450 guests, and valeted parking.",
    description_ta:
      "1,200 இருக்கைகள் கொண்ட குளிரூட்டப்பட்ட பிரம்மாண்ட திருமண மண்டபம், பாரம்பரிய செட்டிநாடு முகப்பு மற்றும் 450 நபர்களுக்கான உணவுக்கூடம்.",
    starting_price_inr: 145000,
    approval_status: "approved",
    is_featured: true,
    cover_image_url:
      "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=80",
    average_rating: 4.9,
    review_count: 84,
  },
  {
    id: "00000000-0000-4000-8000-000000000102",
    slug: "kongu-virundhu-caterers-coimbatore",
    business_name_en: "Kongu Virundhu Heritage Caterers",
    business_name_ta: "கொங்கு விருந்து சமையல் கலைஞர்கள்",
    category: "catering-virundhu",
    district: "coimbatore",
    city_area: "RS Puram, Coimbatore",
    description_en:
      "Authentic Tamil Kalyana Sadya & Kongu banana-leaf feasts prepared in hygienic central kitchens with live filter coffee and traditional palaharam counters.",
    description_ta:
      "பாரம்பரிய தமிழ் கல்யாண வாழை இலை விருந்து, கொங்கு உணவு வகைகள் மற்றும் சுத்தமான சமையல் சேவை.",
    starting_price_inr: 650,
    approval_status: "approved",
    is_featured: true,
    cover_image_url:
      "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1200&q=80",
    average_rating: 4.8,
    review_count: 112,
  },
  {
    id: "00000000-0000-4000-8000-000000000103",
    slug: "marina-frames-cinema-chennai",
    business_name_en: "Marina Frames Event Cinema",
    business_name_ta: "மெரினா ஃபிரேம்ஸ் புகைப்படம் & சினிமா",
    category: "photography-cinema",
    district: "chennai",
    city_area: "Mylapore, Chennai",
    description_en:
      "4K candid wedding storytelling, same-day muhurtham highlight reels, drone coverage, and heirloom handcrafted photo albums across Tamil Nadu.",
    description_ta:
      "4K கேன்டிட் திருமண புகைப்படம், முகூர்த்த ஹைலைட் ரீல்ஸ், டிரோன் படப்பிடிப்பு மற்றும் தரமான ஆல்பம் சேவை.",
    starting_price_inr: 85000,
    approval_status: "approved",
    is_featured: true,
    cover_image_url:
      "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1200&q=80",
    average_rating: 4.9,
    review_count: 69,
  },
  {
    id: "00000000-0000-4000-8000-000000000104",
    slug: "thanjavur-malligai-decor-trichy",
    business_name_en: "Thanjavur Malligai & Mandapam Decor",
    business_name_ta: "தஞ்சாவூர் மல்லிகை & மேடை அலங்காரம்",
    category: "floral-stage-decor",
    district: "tiruchirappalli",
    city_area: "Thillai Nagar, Trichy",
    description_en:
      "Bespoke Madurai jasmine mandapams, brass lamp entrance walkways, lotus backdrops, and eco-friendly floral installations.",
    description_ta:
      "மதுரை மல்லிகை மணமேடை, பித்தளை விளக்கு நுழைவாயில் மற்றும் தாமரை மலர் பின்னணி அலங்காரங்கள்.",
    starting_price_inr: 55000,
    approval_status: "approved",
    is_featured: true,
    cover_image_url:
      "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80",
    average_rating: 4.7,
    review_count: 51,
  },
  {
    id: "00000000-0000-4000-8000-000000000105",
    slug: "kaveri-bridal-studio-salem",
    business_name_en: "Kaveri Bridal & Muhurtham Studio",
    business_name_ta: "காவேரி மணப்பெண் அலங்கார நிலையம்",
    category: "bridal-makeup",
    district: "salem",
    city_area: "Fairlands, Salem",
    description_en:
      "HD & airbrush bridal artistry, Kanjivaram silk saree pre-pleating and draping, authentic Madurai poola jada floral hair styling.",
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
    slug: "nellai-mangala-isai-tirunelveli",
    business_name_en: "Nellai Mangala Isai & Nadaswaram",
    business_name_ta: "நெல்லை மங்கள இசை & நாதஸ்வர குழு",
    category: "nadaswaram-music",
    district: "tirunelveli",
    city_area: "Palayamkottai, Tirunelveli",
    description_en:
      "Classical Nadaswaram & Thavil ensemble for auspicious Muhurtham rituals, plus acoustic Carnatic fusion bands for evening receptions.",
    description_ta:
      "முகூர்த்த நேர மங்கள நாதஸ்வரம் மற்றும் தவில் இசைக் குழு, மாலை வரவேற்புக்கான கர்நாடக இசை நிகழ்ச்சிகள்.",
    starting_price_inr: 22000,
    approval_status: "approved",
    is_featured: false,
    cover_image_url:
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80",
    average_rating: 4.9,
    review_count: 37,
  },
];

export const SHOWCASE_SERVICES: Record<string, VendorServiceItem[]> = {
  "meenakshi-palace-mandapam-madurai": [
    {
      id: "srv-101",
      vendor_id: "00000000-0000-4000-8000-000000000101",
      title_en: "Full Day Muhurtham & Reception Hall (AC)",
      title_ta: "முழு நாள் முகூர்த்தம் & வரவேற்பு மண்டபம் (AC)",
      description_en: "Includes main hall, 450-seat dining hall, 6 AC guest rooms, and generator backup.",
      description_ta: "முதன்மை மண்டபம், 450 இருக்கை உணவுக்கூடம், 6 AC அறைகள் மற்றும் ஜெனரேட்டர் வசதி.",
      price_inr: 145000,
      price_unit: "per_day",
      capacity_min: 300,
      capacity_max: 1200,
      is_active: true,
    },
    {
      id: "srv-102",
      vendor_id: "00000000-0000-4000-8000-000000000101",
      title_en: "Evening Engagement / Reception Slot",
      title_ta: "மாலை நிச்சயதார்த்தம் / வரவேற்பு நேரம்",
      description_en: "5-hour evening hall access with stage lighting and valet parking.",
      description_ta: "5 மணி நேர மாலை மண்டப வசதி மற்றும் மேடை விளக்குகள்.",
      price_inr: 78000,
      price_unit: "per_event",
      capacity_min: 150,
      capacity_max: 600,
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
    title_en: "Sunrise Madurai Jasmine Mandapam Transformation",
    title_ta: "அதிகாலை மதுரை மல்லிகை மணமேடை அலங்காரம்",
    thumbnail_url:
      "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=800&q=80",
    video_storage_path: "showcase/jasmine-mandapam.mp4",
    district: "tiruchirappalli",
    category: "floral-stage-decor",
    views_count: 14200,
    likes_count: 1840,
  },
  {
    id: "reel-2",
    vendor_id: "00000000-0000-4000-8000-000000000103",
    vendor_name_en: "Marina Frames Event Cinema",
    vendor_name_ta: "மெரினா ஃபிரேம்ஸ் புகைப்படம்",
    vendor_slug: "marina-frames-cinema-chennai",
    title_en: "Mylapore Temple Muhurtham Drone & Candid Reel",
    title_ta: "மயிலாப்பூர் கோவில் முகூர்த்த கேன்டிட் ரீல்",
    thumbnail_url:
      "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=800&q=80",
    video_storage_path: "showcase/mylapore-muhurtham.mp4",
    district: "chennai",
    category: "photography-cinema",
    views_count: 28900,
    likes_count: 3420,
  },
  {
    id: "reel-3",
    vendor_id: "00000000-0000-4000-8000-000000000102",
    vendor_name_en: "Kongu Virundhu Heritage Caterers",
    vendor_name_ta: "கொங்கு விருந்து சமையல் கலைஞர்கள்",
    vendor_slug: "kongu-virundhu-caterers-coimbatore",
    title_en: "24-Item Royal Banana Leaf Kalyana Virundhu",
    title_ta: "24 வகை அறுசுவை வாழை இலை கல்யாண விருந்து",
    thumbnail_url:
      "https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=800&q=80",
    video_storage_path: "showcase/virundhu-feast.mp4",
    district: "coimbatore",
    category: "catering-virundhu",
    views_count: 19600,
    likes_count: 2510,
  },
  {
    id: "reel-4",
    vendor_id: "00000000-0000-4000-8000-000000000101",
    vendor_name_en: "Meenakshi Palace Kalyana Mandapam",
    vendor_name_ta: "மீனாட்சி பேலஸ் கல்யாண மண்டபம்",
    vendor_slug: "meenakshi-palace-mandapam-madurai",
    title_en: "Chettinad Pillar Hall Lighting Walkthrough",
    title_ta: "செட்டிநாடு தூண் மண்டப ஒளி அமைப்பு",
    thumbnail_url:
      "https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=800&q=80",
    video_storage_path: "showcase/chettinad-hall.mp4",
    district: "madurai",
    category: "kalyana-mandapam",
    views_count: 11300,
    likes_count: 1290,
  },
];
