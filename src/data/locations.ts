export interface LocationItem {
  id: string;
  name: string;
  nameTa?: string;
  district: string;
  isPopular?: boolean;
}

export const TAMIL_NADU_LOCATIONS: LocationItem[] = [
  { id: 'thiruvarur', name: 'Thiruvarur', nameTa: 'திருவாரூர்', district: 'Thiruvarur', isPopular: true },
  { id: 'thanjavur', name: 'Thanjavur', nameTa: 'தஞ்சாவூர்', district: 'Thanjavur', isPopular: true },
  { id: 'nagapattinam', name: 'Nagapattinam', nameTa: 'நாகப்பட்டினம்', district: 'Nagapattinam', isPopular: true },
  { id: 'mayiladuthurai', name: 'Mayiladuthurai', nameTa: 'மயிலாடுதுறை', district: 'Mayiladuthurai', isPopular: true },
  { id: 'kumbakonam', name: 'Kumbakonam', nameTa: 'கும்பகோணம்', district: 'Thanjavur', isPopular: true },
  { id: 'trichy', name: 'Tiruchirappalli', nameTa: 'திருச்சிராப்பள்ளி', district: 'Tiruchirappalli', isPopular: false },
  { id: 'mannargudi', name: 'Mannargudi', nameTa: 'மன்னார்குடி', district: 'Thiruvarur', isPopular: false },
];
