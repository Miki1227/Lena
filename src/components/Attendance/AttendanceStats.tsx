import React from 'react';
import type { Attendance } from '../../types';
import { CheckCircle, XCircle, Clock, AlertTriangle, TrendingUp } from 'lucide-react';

interface AttendanceStatsProps {
  attendance: Attendance[];
}

const AttendanceStats: React.FC<AttendanceStatsProps> = ({ attendance }) => {
  const totalRecords = attendance.length;
  const present = attendance.filter(a => a.status === 'Присутствовал').length;
  const absent = attendance.filter(a => a.status === 'Отсутствовал').length;
  const late = attendance.filter(a => a.status === 'Опоздал').length;
  const excused = attendance.filter(a => a.status === 'Уважительная причина').length;

  const attendanceRate = totalRecords > 0 ? ((present + late) / totalRecords * 100) : 0;

  const stats = [
    {
      title: 'Присутствовали',
      value: present,
      percentage: totalRecords > 0 ? (present / totalRecords * 100) : 0,
      icon: CheckCircle,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200'
    },
    {
      title: 'Отсутствовали',
      value: absent,
      percentage: totalRecords > 0 ? (absent / totalRecords * 100) : 0,
      icon: XCircle,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
      borderColor: 'border-red-200'
    },
    {
      title: 'Опоздали',
      value: late,
      percentage: totalRecords > 0 ? (late / totalRecords * 100) : 0,
      icon: Clock,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-50',
      borderColor: 'border-yellow-200'
    },
    {
      title: 'Уважительная причина',
      value: excused,
      percentage: totalRecords > 0 ? (excused / totalRecords * 100) : 0,
      icon: AlertTriangle,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-200'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
      {stats.map((stat, index) => {
        const Icon = stat.icon;
        return (
          <div key={index} className={`${stat.bgColor} p-6 rounded-2xl border ${stat.borderColor} shadow-sm hover:shadow-lg transition-shadow duration-200`}>
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-xl ${stat.color} bg-white shadow-sm`}>
                <Icon className="h-6 w-6" />
              </div>
              <div className="text-right">
                <p className={`text-2xl font-bold ${stat.color}`}>{stat.value}</p>
                <p className="text-xs text-gray-600">{stat.percentage.toFixed(1)}%</p>
              </div>
            </div>
            <p className="text-sm font-medium text-gray-700">{stat.title}</p>
          </div>
        );
      })}
      
      <div className="bg-gradient-to-br from-indigo-50 to-purple-50 p-6 rounded-2xl border border-indigo-200 shadow-sm hover:shadow-lg transition-shadow duration-200">
        <div className="flex items-center justify-between mb-4">
          <div className="p-3 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 shadow-sm">
            <TrendingUp className="h-6 w-6 text-white" />
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-indigo-600">{attendanceRate.toFixed(1)}%</p>
            <p className="text-xs text-gray-600">общая</p>
          </div>
        </div>
        <p className="text-sm font-medium text-gray-700">Посещаемость</p>
      </div>
    </div>
  );
};

export default AttendanceStats;