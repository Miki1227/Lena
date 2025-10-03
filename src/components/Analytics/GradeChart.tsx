import React from 'react';
import type { Performance } from '../../types';
import { Award } from 'lucide-react';

interface GradeChartProps {
  performance: Performance[];
}

const GradeChart: React.FC<GradeChartProps> = ({ performance }) => {
  const gradeRanges = [
    { name: 'Отлично (90-100)', min: 90, max: 100, color: 'bg-green-500' },
    { name: 'Хорошо (80-89)', min: 80, max: 89, color: 'bg-blue-500' },
    { name: 'Удовлетворительно (70-79)', min: 70, max: 79, color: 'bg-yellow-500' },
    { name: 'Неудовлетворительно (0-69)', min: 0, max: 69, color: 'bg-red-500' },
  ];

  const gradeCounts = gradeRanges.map(range => ({
    ...range,
    count: performance.filter(p => p.grade >= range.min && p.grade <= range.max).length,
  }));

  const maxCount = Math.max(...gradeCounts.map(g => g.count));

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
      <div className="flex items-center space-x-3 mb-6">
        <Award className="h-6 w-6 text-yellow-500" />
        <h3 className="text-lg font-semibold text-gray-800">Распределение оценок</h3>
      </div>
      
      <div className="space-y-4">
        {gradeCounts.map((grade, index) => (
          <div key={index} className="flex items-center space-x-4">
            <div className="w-32 text-sm text-gray-600">{grade.name}</div>
            <div className="flex-1 bg-gray-200 rounded-full h-6 relative">
              <div
                className={`${grade.color} h-6 rounded-full transition-all duration-1000 flex items-center justify-end px-2`}
                style={{ width: `${maxCount > 0 ? (grade.count / maxCount) * 100 : 0}%` }}
              >
                <span className="text-white text-xs font-medium">
                  {grade.count}
                </span>
              </div>
            </div>
            <div className="text-sm text-gray-500 w-12">
              {performance.length > 0 ? Math.round((grade.count / performance.length) * 100) : 0}%
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-6 pt-4 border-t border-gray-100">
        <div className="text-sm text-gray-600">
          Общее количество оценок: <span className="font-semibold">{performance.length}</span>
        </div>
      </div>
    </div>
  );
};

export default GradeChart;