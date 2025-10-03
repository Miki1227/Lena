import React from 'react';
import type { Performance } from '../../types';
import { Calculator, TrendingUp, TrendingDown, Minus } from 'lucide-react';

interface PerformanceStatsProps {
  performance: Performance[];
}

const PerformanceStats: React.FC<PerformanceStatsProps> = ({ performance }) => {
  const averageGrade = performance.length > 0 
    ? performance.reduce((sum, p) => sum + p.grade, 0) / performance.length
    : 0;

  const highestGrade = performance.length > 0 ? Math.max(...performance.map(p => p.grade)) : 0;
  const lowestGrade = performance.length > 0 ? Math.min(...performance.map(p => p.grade)) : 0;

  const getGradeStatus = (grade: number) => {
    if (grade >= 90) return { icon: TrendingUp, color: 'text-green-500', bg: 'bg-green-100' };
    if (grade >= 80) return { icon: TrendingUp, color: 'text-blue-500', bg: 'bg-blue-100' };
    if (grade >= 70) return { icon: Minus, color: 'text-yellow-500', bg: 'bg-yellow-100' };
    return { icon: TrendingDown, color: 'text-red-500', bg: 'bg-red-100' };
  };

  const averageStatus = getGradeStatus(averageGrade);
  const AverageIcon = averageStatus.icon;

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
      <div className="flex items-center space-x-3 mb-6">
        <Calculator className="h-6 w-6 text-purple-500" />
        <h3 className="text-lg font-semibold text-gray-800">Статистика</h3>
      </div>
      
      <div className="space-y-4">
        <div className={`p-4 ${averageStatus.bg} rounded-lg`}>
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-600">Средний балл</span>
            <AverageIcon className={`h-5 w-5 ${averageStatus.color}`} />
          </div>
          <div className={`text-2xl font-bold ${averageStatus.color}`}>
            {averageGrade.toFixed(1)}
          </div>
        </div>
        
        <div className="p-4 bg-green-50 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-600">Лучший результат</span>
            <TrendingUp className="h-5 w-5 text-green-500" />
          </div>
          <div className="text-2xl font-bold text-green-600">{highestGrade}</div>
        </div>
        
        <div className="p-4 bg-red-50 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-600">Низший результат</span>
            <TrendingDown className="h-5 w-5 text-red-500" />
          </div>
          <div className="text-2xl font-bold text-red-600">{lowestGrade}</div>
        </div>
        
        <div className="p-4 bg-gray-50 rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-600">Всего оценок</span>
            <Calculator className="h-5 w-5 text-gray-500" />
          </div>
          <div className="text-2xl font-bold text-gray-600">{performance.length}</div>
        </div>
      </div>
      
      <div className="mt-6 pt-4 border-t border-gray-100">
        <div className="text-xs text-gray-500 text-center">
          Данные обновляются автоматически
        </div>
      </div>
    </div>
  );
};

export default PerformanceStats;