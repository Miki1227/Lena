import React, { useEffect, useState } from 'react';
import { moodleService } from '../../services/moodleService';
import { googleSheetsService } from '../../services/googleSheetsService';
import type { DashboardStats } from '../../types';
import toast from 'react-hot-toast';
import StatsCard from './StatsCard';
import ProgressChart from './ProgressChart';
import RecentActivity from './RecentActivity';
import { Users, BookOpen, UserCheck, Award, TrendingUp, Calendar, RefreshCw } from 'lucide-react';
import AtRiskStudents from './AtRiskStudents';

const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalStudents: 0,
    totalCourses: 0,
    totalTeachers: 0,
    averageGrade: 0,
    attendanceRate: 0,
    activeStudents: 0,
  });
  const [loading, setLoading] = useState(true);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      // Теперь все основные данные для статистики берем из Moodle
      const [students, courses, teachers, performance, attendance] = await Promise.all([
        moodleService.getStudents(),
        moodleService.getCourses(),
        moodleService.getTeachers(),
        moodleService.getPerformance(),
        googleSheetsService.getAttendance(),
      ]);

      const totalStudents = students.length;
      const activeStudents = students.filter(s => s.status === 'Активный').length;
      const averageGrade = performance.length > 0 
        ? performance.reduce((sum, p) => sum + p.grade, 0) / performance.length
        : 0;
      const attendanceRate = attendance.length > 0
        ? (attendance.filter(a => a.status === 'Присутствовал').length / attendance.length) * 100
        : 0;

      setStats({
        totalStudents,
        totalCourses: courses.length,
        totalTeachers: teachers.length,
        averageGrade,
        attendanceRate,
        activeStudents,
      });
    } catch (error) {
      console.error("Failed to load dashboard data:", error);
      toast.error('Не удалось загрузить данные для дашборда.');
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = () => {
    toast.promise(loadDashboardData(), {
      loading: 'Обновление данных...',
      success: 'Данные успешно обновлены!',
      error: 'Не удалось обновить данные.',
    });
  };

  useEffect(() => {
    loadDashboardData();
    // Возвращаем подписку на Google Sheets для тех данных, что еще берутся оттуда
    const unsubscribe = googleSheetsService.subscribe('attendance', loadDashboardData);
    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6 rounded-2xl shadow-lg flex-1">
          <h1 className="text-2xl sm:text-3xl font-bold mb-2">Добро пожаловать в CRM</h1>
          <p className="text-indigo-100 text-base sm:text-lg">
            Управляйте студентами, курсами и успеваемостью с помощью современной системы
          </p>
        </div>
        <button
          onClick={handleRefresh}
          className="bg-white text-gray-700 px-4 py-2.5 rounded-lg flex items-center space-x-2 shadow-sm border border-gray-200 hover:bg-gray-50 hover:shadow-md transition-all duration-200"
        >
          <RefreshCw className={`h-5 w-5 ${loading ? 'animate-spin' : ''}`} />
          <span>Обновить данные</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6">
        <StatsCard
          title="Всего студентов"
          value={stats.totalStudents}
          icon={Users}
          color="bg-gradient-to-br from-blue-500 to-blue-600"
          textColor="text-blue-600"
          bgColor="bg-blue-50"
        />
        <StatsCard
          title="Активные курсы"
          value={stats.totalCourses}
          icon={BookOpen}
          color="bg-gradient-to-br from-green-500 to-green-600"
          textColor="text-green-600"
          bgColor="bg-green-50"
        />
        <StatsCard
          title="Преподаватели"
          value={stats.totalTeachers}
          icon={UserCheck}
          color="bg-gradient-to-br from-purple-500 to-purple-600"
          textColor="text-purple-600"
          bgColor="bg-purple-50"
        />
        <StatsCard
          title="Средняя оценка"
          value={stats.averageGrade.toFixed(1)}
          icon={Award}
          color="bg-gradient-to-br from-yellow-500 to-orange-500"
          textColor="text-orange-600"
          bgColor="bg-orange-50"
        />
        <StatsCard
          title="Посещаемость"
          value={`${stats.attendanceRate.toFixed(1)}%`}
          icon={TrendingUp}
          color="bg-gradient-to-br from-cyan-500 to-teal-500"
          textColor="text-teal-600"
          bgColor="bg-teal-50"
        />
        <StatsCard
          title="Активных студентов"
          value={stats.activeStudents}
          icon={Calendar}
          color="bg-gradient-to-br from-rose-500 to-pink-500"
          textColor="text-pink-600"
          bgColor="bg-pink-50"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <div className="lg:col-span-2">
          <ProgressChart />
        </div>
        <div className="lg:col-span-3">
          <RecentActivity />
        </div>
        <div className="lg:col-span-5">
          <AtRiskStudents />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;