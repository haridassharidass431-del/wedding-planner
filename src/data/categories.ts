import { ServiceCategory } from '../types/vendor';

export interface CategoryItem {
  id: ServiceCategory;
  name: string;
  nameTa?: string;
  description: string;
  iconName: string; // Lucide icon identifier
  isMVPFocus: boolean;
  route: string;
  image: string;
  bannerImage: string;
}

export const CATEGORIES: CategoryItem[] = [
  {
    id: 'wedding-hall',
    name: 'Wedding Hall',
    nameTa: 'திருமண மண்டபம்',
    description: 'Find spacious traditional and modern mandapams for your special day',
    iconName: 'Building2',
    isMVPFocus: true,
    route: '/wedding-halls',
    image: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=600&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1600&q=80',
  },
  {
    id: 'party-hall',
    name: 'Party Hall',
    nameTa: 'பார்ட்டி ஹால்',
    description: 'Perfect banquet halls for receptions, engagements, sangeet and birthdays',
    iconName: 'PartyPopper',
    isMVPFocus: true,
    route: '/party-halls',
    image: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=600&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&w=1600&q=80',
  },
  {
    id: 'catering',
    name: 'Catering',
    nameTa: 'உணவு கேட்டரிங்',
    description: 'Authentic South Indian vegetarian feasts and non-veg banquets',
    iconName: 'Utensils',
    isMVPFocus: false,
    route: '/category/catering',
    image: 'https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=600&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1555244162-803834f70033?auto=format&fit=crop&w=1600&q=80',
  },
  {
    id: 'photography',
    name: 'Photography',
    nameTa: 'புகைப்படம் & வீடியோ',
    description: 'Candid wedding photography, cinematic films, and drone coverage',
    iconName: 'Camera',
    isMVPFocus: false,
    route: '/category/photography',
    image: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=600&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1606800052052-a08af7148866?auto=format&fit=crop&w=1600&q=80',
  },
  {
    id: 'decoration',
    name: 'Decoration',
    nameTa: 'அலங்காரம்',
    description: 'Floral stage decor, entrance arches, lighting themes and mandap design',
    iconName: 'Sparkles',
    isMVPFocus: false,
    route: '/category/decoration',
    image: 'https://images.unsplash.com/photo-1545232979-8bf68ee9b1af?auto=format&fit=crop&w=600&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1545232979-8bf68ee9b1af?auto=format&fit=crop&w=1600&q=80',
  },
  {
    id: 'makeup',
    name: 'Makeup & Beauty',
    nameTa: 'ஒப்பனை & அழகு',
    description: 'Bridal makeup artists, hair styling, mehendi and grooming packages',
    iconName: 'Crown',
    isMVPFocus: false,
    route: '/category/makeup',
    image: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=600&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&w=1600&q=80',
  },
  {
    id: 'wedding-cars',
    name: 'Wedding Cars',
    nameTa: 'திருமண கார்கள்',
    description: 'Luxury vintage & modern bridal cars, decorated transport for guests',
    iconName: 'Car',
    isMVPFocus: false,
    route: '/category/wedding-cars',
    image: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=600&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=1600&q=80',
  },
  {
    id: 'wedding-shopping',
    name: 'Wedding Shopping',
    nameTa: 'திருமண ஷாப்பிங்',
    description: 'Kanchipuram silk sarees, designer lehengas, sherwanis and jewelry',
    iconName: 'ShoppingBag',
    isMVPFocus: false,
    route: '/category/wedding-shopping',
    image: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=600&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=1600&q=80',
  },
  {
    id: 'invitations',
    name: 'Invitation Services',
    nameTa: 'அழைப்பிதழ் சேவைகள்',
    description: 'Traditional printed wedding cards, digital e-invites and video invites',
    iconName: 'Mail',
    isMVPFocus: false,
    route: '/category/invitations',
    image: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=600&q=80',
    bannerImage: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1600&q=80',
  },
];
