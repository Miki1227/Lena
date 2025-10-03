import React, { useEffect, useState } from 'react';
import { activityService } from '../../services/activityService';
import type { Activity, Notification as ActivityNotification } from '../../types';
import { Clock, Users, BookOpen, UserCheck, Plus, Edit, Trash2, LucideIcon } from 'lucide-react';

const timeAgo = (date: Date): string => {
  const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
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

const getActivityIcon = (type: Activity['type'], action: Activity['action']): { Icon: LucideIcon, color: string } => {
  const icons: Record<Activity['type'], LucideIcon> = {
    student: Users,
    course: BookOpen,
    teacher: UserCheck,
  };

  const colors: Record<Activity['action'], string> = {
    add: 'bg-green-100 text-green-600',
    edit: 'bg-blue-100 text-blue-600',
    delete: 'bg-red-100 text-red-600',
  };

  // Fallback for notification types that are not activity actions
  if (!icons[type] || !colors[action]) {
    return { Icon: Clock, color: 'bg-gray-100 text-gray-600' };
  }

  return { Icon: icons[type], color: colors[action] };
};

const RecentActivity: React.FC = () => {
  const [activities, setActivities] = useState<ActivityNotification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadActivities();
    // TODO: В будущем реализовать подписку на обновления ленты активности
    // без прямой зависимости от googleSheetsService
  }, []);

  const loadActivities = async () => {
    setLoading(true);
    const data = await activityService.getActivities();
    // @ts-ignore
    setActivities(data);
    setLoading(false);
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-800">Последние события</h3>
        <Clock className="h-5 w-5 text-gray-400" />
      </div>
      <div className="space-y-4 min-h-[300px] relative">
        {loading && activities.length === 0 ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
          </div>
        ) : activities.length > 0 ? (
          activities.map((activity) => {
            const messageParts = activity.message.split('::');
            let entityType: Activity['type'] = 'student';
            let action: Activity['action'] = 'edit';
            let description = activity.message;

            if (messageParts.length === 3) {
              [entityType, action, description] = messageParts as [Activity['type'], Activity['action'], string];
            }
            const { Icon, color } = getActivityIcon(entityType, action);
            return (
              <div key={activity.id} className="group flex items-start space-x-4 p-3 hover:bg-gray-50 rounded-lg transition-colors duration-200 relative">
                <div className={`${color} p-2 rounded-lg flex-shrink-0`}>
                  <Icon className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 mb-1">{description}</p>
                  <p className="text-xs text-gray-400">{timeAgo(new Date(activity.sentDate))}</p>
                </div>
              </div>
            );
          })
        ) : (
          <div className="text-center py-10 text-gray-500">Нет недавних событий.</div>
        )}
      </div>
      <button className="w-full mt-4 pt-4 border-t border-gray-100 text-sm text-indigo-600 hover:text-indigo-800 font-medium transition-colors duration-200">
        Показать все события
      </button>
    </div>
  );
};

export default RecentActivity;