import React from 'react';
import type { Performance } from '../../types';
import { Award, TrendingUp, TrendingDown, BarChart3, Target } from 'lucide-react';

interface PerformanceOverviewProps {
  performance: Performance[];
}

const PerformanceOverview: React.FC<PerformanceOverviewProps> = ({ performance }) => {
  const totalRecords = performance.length;
  const averageGrade = totalRecords > 0 ? performance.reduce((sum, p) => sum + p.grade, 0) / totalRecords : 0;
  const highestGrade = totalRecords > 0 ? Math.max(...performance.map(p => p.grade)) : 0;
  const lowestGrade = totalRecords > 0 ? Math.min(...performance.map(p => p.grade)) : 0;

  const excellent = performance.filter(p => p.grade >= 90).length;
  const good = performance.filter(p => p.grade >= 80 && p.grade < 90).length;
  const satisfactory = performance.filter(p => p.grade >= 70 && p.grade < 80).length;
  const unsatisfactory = performance.filter(p => p.grade < 70).length;

  const workTypeStats = performance.reduce((acc, p) => {
    acc[p.workType] = (acc[p.workType] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const stats = [
    {
      title: 'Средний балл',
      value: averageGrade.toFixed(1),
      icon: Target,
      color: 'text-indigo-600',
      bgColor: 'bg-indigo-50',
      borderColor: 'border-indigo-200'
    },
    {
      title: 'Лучший результат',
      value: highestGrade,
      icon: TrendingUp,
      color: 'text-green-600',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-200'
    },
    {
      title: 'Низший результат',
      value: lowestGrade,
      icon: TrendingDown,
      color: 'text-red-600',
      bgColor: 'bg-red-50',
      borderColor: 'border-red-200'
    },
    {
      title: 'Всего оценок',
      value: totalRecords,
      icon: BarChart3,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50',
      borderColor: 'border-purple-200'
    }
  ];

  const gradeDistribution = [
    { name: 'Отлично', count: excellent, color: 'bg-green-500', percentage: totalRecords > 0 ? (excellent / totalRecords * 100) : 0 },
    { name: 'Хорошо', count: good, color: 'bg-blue-500', percentage: totalRecords > 0 ? (good / totalRecords * 100) : 0 },
    { name: 'Удовлетворительно', count: satisfactory, color: 'bg-yellow-500', percentage: totalRecords > 0 ? (satisfactory / totalRecords * 100) : 0 },
    { name: 'Неудовлетворительно', count: unsatisfactory, color: 'bg-red-500', percentage: totalRecords > 0 ? (unsatisfactory / totalRecords * 100) : 0 }
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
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
                </div>
              </div>
              <p className="text-sm font-medium text-gray-700">{stat.title}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center space-x-3 mb-6">
            <Award className="h-6 w-6 text-yellow-500" />
            <h3 className="text-lg font-semibold text-gray-800">Распределение оценок</h3>
          </div>
          
          <div className="space-y-4">
            {gradeDistribution.map((grade, index) => (
              <div key={index} className="flex items-center space-x-4">
                <div className="w-24 text-sm text-gray-600">{grade.name}</div>
                <div className="flex-1 bg-gray-200 rounded-full h-6 relative">
                  <div
                    className={`${grade.color} h-6 rounded-full transition-all duration-1000 flex items-center justify-end px-2`}
                    style={{ width: `${grade.percentage}%` }}
                  >
                    <span className="text-white text-xs font-medium">
                      {grade.count}
                    </span>
                  </div>
                </div>
                <div className="text-sm text-gray-500 w-12">
                  {grade.percentage.toFixed(1)}%
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center space-x-3 mb-6">
            <BarChart3 className="h-6 w-6 text-blue-500" />
            <h3 className="text-lg font-semibold text-gray-800">Типы работ</h3>
          </div>
          
          <div className="space-y-3">
            {Object.entries(workTypeStats)
              .sort(([,a], [,b]) => b - a)
              .map(([workType, count], index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm font-medium text-gray-700">{workType}</span>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-600">{count}</span>
                    <span className="text-xs text-gray-500">
                      ({totalRecords > 0 ? ((count / totalRecords) * 100).toFixed(1) : 0}%)
                    </span>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PerformanceOverview;