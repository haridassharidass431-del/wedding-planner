import React, { createContext, useContext, useState, useEffect } from 'react';
import { InAppNotification } from '../types/notification';
import { notificationService } from '../services/notificationService';
import { useAuth } from './AuthContext';

interface NotificationContextType {
  notifications: InAppNotification[];
  unreadCount: number;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  sendNotification: (item: Omit<InAppNotification, 'id' | 'createdAt' | 'isRead'>) => InAppNotification;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, role } = useAuth();
  const [notifications, setNotifications] = useState<InAppNotification[]>(() => {
    const currentUserId = user?.id || (role === 'vendor' ? (user?.vendorId || 'hall-thiruvarur-royal') : 'cust-demo-1');
    const currentRole = role || 'customer';
    return notificationService.getByUser(currentUserId, currentRole);
  });

  useEffect(() => {
    const currentUserId = user?.id || (role === 'vendor' ? (user?.vendorId || 'hall-thiruvarur-royal') : 'cust-demo-1');
    const currentRole = role || 'customer';

    const update = () => {
      setNotifications(notificationService.getByUser(currentUserId, currentRole));
    };

    update();
    const unsubscribe = notificationService.subscribe(update);
    return () => unsubscribe();
  }, [user, role]);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const markAsRead = (id: string) => {
    notificationService.markAsRead(id);
  };

  const markAllAsRead = () => {
    const currentUserId = user?.id || (role === 'vendor' ? (user?.vendorId || 'hall-thiruvarur-royal') : 'cust-demo-1');
    const currentRole = role || 'customer';
    notificationService.markAllAsRead(currentUserId, currentRole);
  };

  const sendNotification = (item: Omit<InAppNotification, 'id' | 'createdAt' | 'isRead'>) => {
    return notificationService.addNotification(item);
  };

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        markAsRead,
        markAllAsRead,
        sendNotification,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = (): NotificationContextType => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};
