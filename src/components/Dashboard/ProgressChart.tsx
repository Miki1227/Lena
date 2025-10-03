import React, { useEffect, useState } from 'react';
import { googleSheetsService } from '../../services/googleSheetsService';
import { TrendingUp, Users, BookOpen, Award } from 'lucide-react';

const ProgressChart: React.FC = () => {
  const [performanceData, setPerformanceData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPerformanceData();
  }, []);

  const loadPerformanceData = async () => {
    try {
      const performance = await googleSheetsService.getPerformance();
      
      // Calculate grade distribution for donut chart
      const gradeRanges = [
        { name: 'Отлично', min: 90, max: 100, color: '#10B981', count: 0 },
        { name: 'Хорошо', min: 80, max: 89, color: '#3B82F6', count: 0 },
        { name: 'Удовлетворительно', min: 70, max: 79, color: '#F59E0B', count: 0 },
        { name: 'Неудовлетворительно', min: 0, max: 69, color: '#EF4444', count: 0 },
      ];

      performance.forEach(p => {
        const range = gradeRanges.find(r => p.grade >= r.min && p.grade <= r.max);
        if (range) range.count++;
      });

      setPerformanceData(gradeRanges);
    } catch (error) {
      console.error('Error loading performance data:', error);
    } finally {
      setLoading(false);
    }
  };

  const total = performanceData.reduce((sum, item) => sum + item.count, 0);
  
  // Calculate angles for donut chart
  let currentAngle = 0;
  const segments = performanceData.map(item => {
    const percentage = total > 0 ? (item.count / total) * 100 : 0;
    const angle = (percentage / 100) * 360;
    const segment = {
      ...item,
      percentage,
      startAngle: currentAngle,
      endAngle: currentAngle + angle
    };
    currentAngle += angle;
    return segment;
  });

  const createPath = (centerX: number, centerY: number, radius: number, startAngle: number, endAngle: number) => {
    const start = polarToCartesian(centerX, centerY, radius, endAngle);
    const end = polarToCartesian(centerX, centerY, radius, startAngle);
    const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";
    
    return [
      "M", centerX, centerY,
      "L", start.x, start.y,
      "A", radius, radius, 0, largeArcFlag, 0, end.x, end.y,
      "Z"
    ].join(" ");
  };

  const polarToCartesian = (centerX: number, centerY: number, radius: number, angleInDegrees: number) => {
    const angleInRadians = (angleInDegrees - 90) * Math.PI / 180.0;
    return {
      x: centerX + (radius * Math.cos(angleInRadians)),
      y: centerY + (radius * Math.sin(angleInRadians))
    };
  };

  if (loading) {
    return (
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-800">Распределение оценок</h3>
        <TrendingUp className="h-5 w-5 text-green-500" />
      </div>
      
      <div className="flex items-center justify-center mb-6">
        <div className="relative">
          <svg width="200" height="200" className="transform -rotate-90">
            {segments.map((segment, index) => (
              <path
                key={index}
                d={createPath(100, 100, 80, segment.startAngle, segment.endAngle)}
                fill={segment.color}
                className="hover:opacity-80 transition-opacity duration-200"
              />
            ))}
            {/* Inner circle for donut effect */}
            <circle cx="100" cy="100" r="50" fill="white" />
          </svg>
          
          {/* Center text */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-800">{total}</div>
              <div className="text-sm text-gray-500">Всего оценок</div>
            </div>
          </div>
        </div>
      </div>
      
      <div className="space-y-3">
        {segments.map((segment, index) => (
          <div key={index} className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div 
                className="w-4 h-4 rounded-full"
                style={{ backgroundColor: segment.color }}
              ></div>
              <span className="text-sm font-medium text-gray-700">{segment.name}</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-600">{segment.count}</span>
              <span className="text-xs text-gray-500">({segment.percentage.toFixed(1)}%)</span>
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-6 pt-4 border-t border-gray-100">
        <div className="grid grid-cols-2 gap-4 text-center">
          <div>
            <div className="text-lg font-bold text-green-600">
              {segments.slice(0, 2).reduce((sum, s) => sum + s.count, 0)}
            </div>
            <div className="text-xs text-gray-600">Хорошие оценки</div>
          </div>
          <div>
            <div className="text-lg font-bold text-indigo-600">
              {total > 0 ? ((segments.slice(0, 2).reduce((sum, s) => sum + s.count, 0) / total) * 100).toFixed(1) : 0}%
            </div>
            <div className="text-xs text-gray-600">Успеваемость</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProgressChart;