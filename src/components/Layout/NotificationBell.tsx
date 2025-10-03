import React, { useState, useEffect } from 'react';
import { Bell } from 'lucide-react';
import { googleSheetsService } from '../../services/googleSheetsService';

interface NotificationBellProps {
  className?: string;
}

const NotificationBell: React.FC<NotificationBellProps> = ({ className }) => {
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchUnreadCount = async () => {
    try {
      const notifications = await googleSheetsService.getNotifications();
      const count = notifications.filter(n => n.status === 'new').length;
      setUnreadCount(count);
    } catch (error) {
      console.error('Failed to fetch notifications for bell:', error);
    }
  };

  useEffect(() => {
    fetchUnreadCount();
    const unsubscribe = googleSheetsService.subscribe('notifications', fetchUnreadCount);
    return () => unsubscribe();
  }, []);

  return (
    <div className="relative">
      <Bell className={className} />
      {unreadCount > 0 && (
        <div className="absolute -top-1 -right-1 h-4 w-4 bg-red-500 text-white text-xs rounded-full flex items-center justify-center border-2 border-indigo-900">
          {unreadCount}
        </div>
      )}
    </div>
  );
};

export default NotificationBell;