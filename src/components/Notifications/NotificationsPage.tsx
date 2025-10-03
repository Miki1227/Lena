import React, { useEffect, useState } from 'react';
import { googleSheetsService } from '../../services/googleSheetsService';
import type { Notification } from '../../types';
import { Bell, CheckCircle, AlertTriangle, Info, Clock, Check, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';

const NotificationIcon = ({ type }: { type: string }) => {
  switch (type) {
    case 'success':
      return <CheckCircle className="h-5 w-5 text-green-500" />;
    case 'warning':
      return <AlertTriangle className="h-5 w-5 text-yellow-500" />;
    case 'info':
      return <Info className="h-5 w-5 text-blue-500" />;
    default:
      return <Bell className="h-5 w-5 text-gray-500" />;
  }
};

const NotificationCard = ({ 
  notification, 
  onMarkAsRead,
  onDelete
}: { notification: Notification, onMarkAsRead: (id: string) => void, onDelete: (id: string) => void }) => {
  const timeAgo = (date: string) => {
    const seconds = Math.floor((new Date().getTime() - new Date(date).getTime()) / 1000);
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + " г. назад";
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + " мес. назад";
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + " д. назад";
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + " ч. назад";
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + " мин. назад";
    return "только что";
  };

  return (
    <div className={`p-4 hover:bg-gray-50 transition-colors duration-200 border-l-4 ${notification.status === 'new' ? 'border-indigo-500' : 'border-transparent'}`}>
      <div className="flex items-start space-x-4">
        <div className={`p-2 rounded-lg bg-white`}>
          <NotificationIcon type={notification.type} />
        </div>
        <div className="flex-1 min-w-0">
          <p className={`text-sm font-medium ${notification.status === 'new' ? 'text-gray-900' : 'text-gray-700'}`}>{notification.message}</p>
          <div className="mt-2 flex items-center space-x-4 text-xs text-gray-500">
            <div className="flex items-center space-x-1">
              <Clock className="h-3 w-3" />
              <span>{timeAgo(notification.sentDate)}</span>
            </div>
            <div className="flex items-center space-x-3">
              {notification.status === 'new' && (
                <button onClick={() => onMarkAsRead(notification.id)} className="flex items-center space-x-1 hover:text-indigo-600">
                  <Check className="h-3 w-3" />
                  <span>Прочитано</span>
                </button>
              )}
              <button onClick={() => onDelete(notification.id)} className="flex items-center space-x-1 text-gray-400 hover:text-red-600">
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const NotificationsPage: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  const loadNotifications = async () => {
    try {
      const data = await googleSheetsService.getNotifications();
      setNotifications(data.sort((a, b) => new Date(b.sentDate).getTime() - new Date(a.sentDate).getTime()));
    } catch (error) {
      toast.error('Не удалось загрузить уведомления.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
    const unsubscribe = googleSheetsService.subscribe('notifications', loadNotifications);
    return () => unsubscribe();
  }, []);

  const handleMarkAsRead = async (id: string) => {
    const promise = googleSheetsService.updateNotificationStatus(id, 'read');
    toast.promise(promise, {
      loading: 'Обновление статуса...',
      success: 'Уведомление прочитано!',
      error: 'Не удалось обновить статус.',
    });
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Вы уверены, что хотите удалить это уведомление?')) {
      const promise = googleSheetsService.deleteNotification(id);
      toast.promise(promise, {
        loading: 'Удаление...',
        success: 'Уведомление удалено!',
        error: 'Не удалось удалить уведомление.',
      });
    }
  };

  const unreadCount = notifications.filter(n => n.status === 'new').length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Bell className="h-8 w-8 text-indigo-600" />
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Уведомления</h1>
            <p className="text-gray-600">
              Центр уведомлений и важных событий
              {unreadCount > 0 && <span className="ml-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full">{unreadCount} новых</span>}
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
        <div className="divide-y divide-gray-100">
          {loading ? (
            <div className="p-6 text-center text-gray-500">Загрузка уведомлений...</div>
          ) : notifications.length === 0 ? (
            <div className="p-6 text-center text-gray-500">У вас пока нет уведомлений.</div>
          ) : (
            notifications.map(n => n.id && <NotificationCard key={n.id} notification={n} onMarkAsRead={handleMarkAsRead} onDelete={handleDelete} />)
          )}
        </div>
      </div>
    </div>
  );
};

export default NotificationsPage;
