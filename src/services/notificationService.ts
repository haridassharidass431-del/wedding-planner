import { InAppNotification, NotificationType } from '../types/notification';
import { getStorageItem, setStorageItem, subscribeStorage } from './storageService';

const STORAGE_KEY = 'haventra_notifications_data';

const SEED_NOTIFICATIONS: InAppNotification[] = [
  {
    id: 'notif-seed-001',
    recipientId: 'cust-demo-1',
    recipientRole: 'customer',
    title: 'Booking Confirmed!',
    titleTa: 'முன்பதிவு உறுதி செய்யப்பட்டது!',
    message: 'Brihadeeswara Heritage Palace confirmed your event booking for 20th November 2026.',
    messageTa: 'பிரகதீஸ்வரர் ஹெரிடேஜ் பேலஸ் உங்கள் நவம்பர் 20, 2026 நிகழ்ச்சி முன்பதிவை உறுதி செய்தது.',
    bookingId: 'enq-seed-002',
    bookingReference: 'HV-2026-0941',
    vendorName: 'Brihadeeswara Heritage Palace',
    customerName: 'Karthik & Priya',
    eventDate: '2026-11-20',
    isRead: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 3).toISOString(),
    type: 'booking_confirmed'
  },
  {
    id: 'notif-seed-002',
    recipientId: 'hall-thiruvarur-royal',
    recipientRole: 'vendor',
    title: 'New Booking Request Received',
    titleTa: 'புதிய முன்பதிவு கோரிக்கை வந்துள்ளது',
    message: 'Karthik & Priya requested Royal Cauvery Grand Mahal for 15th December 2026 (800 Guests).',
    messageTa: 'கார்த்திக் & பிரியா 15 டிசம்பர் 2026 அன்று உங்கள் மண்டபத்தை (800 விருந்தினர்கள்) கோரியுள்ளனர்.',
    bookingId: 'enq-seed-001',
    bookingReference: 'HV-2026-1082',
    vendorName: 'Royal Cauvery Grand Mahal',
    customerName: 'Karthik & Priya',
    eventDate: '2026-12-15',
    isRead: false,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 5).toISOString(),
    type: 'booking_request'
  },
  {
    id: 'notif-seed-003',
    recipientId: 'cust-demo-1',
    recipientRole: 'customer',
    title: 'Booking Request Under Review',
    titleTa: 'முன்பதிவு கோரிக்கை பரிசீலனையில் உள்ளது',
    message: 'Your booking request for Royal Cauvery Grand Mahal has been submitted and is awaiting venue approval.',
    messageTa: 'ராயல் காவேரி கிராண்ட் மஹாலுக்கான உங்கள் கோரிக்கை சமர்ப்பிக்கப்பட்டு மண்டப ஒப்புதலுக்காக காத்திருக்கிறது.',
    bookingId: 'enq-seed-001',
    bookingReference: 'HV-2026-1082',
    vendorName: 'Royal Cauvery Grand Mahal',
    customerName: 'Karthik & Priya',
    eventDate: '2026-12-15',
    isRead: true,
    createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    type: 'booking_request'
  }
];

export const notificationService = {
  init(): void {
    const existing = getStorageItem<InAppNotification[] | null>(STORAGE_KEY, null);
    if (!existing || existing.length === 0) {
      setStorageItem(STORAGE_KEY, SEED_NOTIFICATIONS);
    }
  },

  getAll(): InAppNotification[] {
    this.init();
    return getStorageItem<InAppNotification[]>(STORAGE_KEY, SEED_NOTIFICATIONS);
  },

  getByUser(userId: string, role: 'customer' | 'vendor' | 'admin'): InAppNotification[] {
    const all = this.getAll();
    return all.filter(n => {
      if (role === 'admin') return true;
      if (role === 'vendor') {
        // Matches vendor ID or recipient role
        return n.recipientId === userId || n.recipientRole === 'vendor';
      }
      return n.recipientId === userId || n.recipientRole === 'customer';
    });
  },

  addNotification(
    item: Omit<InAppNotification, 'id' | 'createdAt' | 'isRead'>
  ): InAppNotification {
    const all = this.getAll();
    const newNotif: InAppNotification = {
      ...item,
      id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      isRead: false,
      createdAt: new Date().toISOString()
    };

    setStorageItem(STORAGE_KEY, [newNotif, ...all]);
    return newNotif;
  },

  markAsRead(notificationId: string): void {
    const all = this.getAll();
    const updated = all.map(n => n.id === notificationId ? { ...n, isRead: true } : n);
    setStorageItem(STORAGE_KEY, updated);
  },

  markAllAsRead(userId: string, role: 'customer' | 'vendor' | 'admin'): void {
    const all = this.getAll();
    const updated = all.map(n => {
      const match = (role === 'admin') ||
                    (role === 'vendor' && (n.recipientId === userId || n.recipientRole === 'vendor')) ||
                    (role === 'customer' && (n.recipientId === userId || n.recipientRole === 'customer'));
      return match ? { ...n, isRead: true } : n;
    });
    setStorageItem(STORAGE_KEY, updated);
  },

  getUnreadCount(userId: string, role: 'customer' | 'vendor' | 'admin'): number {
    return this.getByUser(userId, role).filter(n => !n.isRead).length;
  },

  subscribe(callback: (items: InAppNotification[]) => void): () => void {
    return subscribeStorage(STORAGE_KEY, callback);
  }
};
