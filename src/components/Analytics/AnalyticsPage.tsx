import React, { useEffect, useState } from 'react';
import { googleSheetsService } from '../../services/googleSheetsService';
import type { Performance } from '../../types';
import GradeChart from './GradeChart';
import PerformanceStats from './PerformanceStats';
import AttendanceChart from './AttendanceChart';
import { BarChart3, TrendingUp, Users, Award } from 'lucide-react';

const AnalyticsPage: React.FC = () => {
  const [performance, setPerformance] = useState<Performance[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const performanceData = await googleSheetsService.getPerformance();
      setPerformance(performanceData);
    } catch (error) {
      console.error('Error loading analytics data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-3">
        <BarChart3 className="h-8 w-8 text-indigo-600" />
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Аналитика</h1>
          <p className="text-gray-600">Анализ успеваемости и прогресса обучения</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <GradeChart performance={performance} />
        </div>
        <div>
          <PerformanceStats performance={performance} />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AttendanceChart />
        
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center space-x-3 mb-6">
            <TrendingUp className="h-6 w-6 text-green-500" />
            <h3 className="text-lg font-semibold text-gray-800">Рекомендации AI</h3>
          </div>
          
          <div className="space-y-4">
            <div className="p-4 bg-blue-50 rounded-lg border-l-4 border-blue-500">
              <h4 className="font-medium text-blue-800 mb-2">Повышение успеваемости</h4>
              <p className="text-blue-700 text-sm">
                Студенты группы ИС-21-2 показывают низкую успеваемость по курсу "Базы данных". 
                Рекомендуется организовать дополнительные занятия.
              </p>
            </div>
            
            <div className="p-4 bg-yellow-50 rounded-lg border-l-4 border-yellow-500">
              <h4 className="font-medium text-yellow-800 mb-2">Посещаемость</h4>
              <p className="text-yellow-700 text-sm">
                Снижение посещаемости на 15% в течение последних двух недель. 
                Необходимо проанализировать причины.
              </p>
            </div>
            
            <div className="p-4 bg-green-50 rounded-lg border-l-4 border-green-500">
              <h4 className="font-medium text-green-800 mb-2">Лучшие результаты</h4>
              <p className="text-green-700 text-sm">
                Группа ИС-21-1 показывает отличные результаты по всем курсам. 
                Можно рассмотреть ускоренную программу.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsPage;