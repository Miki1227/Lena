import { useState, useCallback } from 'react';

export type ActivityAction = 'add' | 'edit' | 'delete';
export type ActivityEntityType = 'student' | 'course' | 'teacher';

export interface Activity {
  id: number;
  type: ActivityEntityType;
  action: ActivityAction;
  title: string;
  description: string;
  timestamp: Date;
}

let nextId = 1;
let activities: Activity[] = [];
const subscribers = new Set<() => void>();

const notify = () => {
  subscribers.forEach(callback => callback());
};

export const activityService = {
  addActivity: (type: ActivityEntityType, action: ActivityAction, description: string) => {
    const titles: Record<ActivityEntityType, Record<ActivityAction, string>> = {
      student: { add: 'Добавлен студент', edit: 'Обновлен студент', delete: 'Удален студент' },
      course: { add: 'Добавлен курс', edit: 'Обновлен курс', delete: 'Удален курс' },
      teacher: { add: 'Добавлен преподаватель', edit: 'Обновлен преподаватель', delete: 'Удален преподаватель' },
    };

    const newActivity: Activity = {
      id: nextId++,
      type,
      action,
      title: titles[type][action],
      description,
      timestamp: new Date(),
    };
    
    activities.unshift(newActivity);
    if (activities.length > 20) {
      activities.pop();
    }
    notify();
  },
  getActivities: (limit: number = 5): Activity[] => {
    return activities.slice(0, limit);
  },
  subscribe: (callback: () => void): () => void => {
    subscribers.add(callback);
    return () => subscribers.delete(callback);
  },
};