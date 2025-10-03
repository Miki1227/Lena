import { googleSheetsService } from './googleSheetsService';

class ActivityService {
  addActivity(entityType: 'student' | 'course' | 'teacher', action: 'add' | 'edit' | 'delete', description: string) {
    // Теперь мы просто создаем уведомление, но сохраняем тип сущности в сообщении.
    // Это нужно, чтобы виджет "Последние события" мог правильно отобразить иконку.
    const message = `${entityType}::${action}::${description}`; // student::add::...
    googleSheetsService.addNotification({ studentId: null, type: action, message, channel: 'activity_feed' });
  }

  private getActionType(action: 'add' | 'edit' | 'delete'): 'success' | 'info' | 'warning' {
    switch (action) {
      case 'add': return 'success';
      case 'edit': return 'info';
      case 'delete': return 'warning';
    }
  }

  async getActivities(limit = 5) {
    // Получаем только последние 50 уведомлений, чтобы не загружать всю историю.
    const allNotifications = await googleSheetsService.getLatestNotifications(50);
    return allNotifications
      .filter(n => n.channel === 'activity_feed')
      .sort((a, b) => new Date(b.sentDate).getTime() - new Date(a.sentDate).getTime())
      .slice(0, limit);
  }
}

export const activityService = new ActivityService();
