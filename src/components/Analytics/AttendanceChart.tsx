import React from 'react';
import { Calendar, CheckCircle, XCircle } from 'lucide-react';

const AttendanceChart: React.FC = () => {
  const attendanceData = [
    { week: 'Неделя 1', present: 85, absent: 15 },
    { week: 'Неделя 2', present: 78, absent: 22 },
    { week: 'Неделя 3', present: 82, absent: 18 },
    { week: 'Неделя 4', present: 88, absent: 12 },
    { week: 'Неделя 5', present: 91, absent: 9 },
  ];

  return (
    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
      <div className="flex items-center space-x-3 mb-6">
        <Calendar className="h-6 w-6 text-blue-500" />
        <h3 className="text-lg font-semibold text-gray-800">Посещаемость</h3>
      </div>
      
      <div className="space-y-4">
        {attendanceData.map((data, index) => (
          <div key={index} className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-600">{data.week}</span>
              <span className="text-xs text-gray-500">{data.present + data.absent} студентов</span>
            </div>
            
            <div className="flex rounded-lg overflow-hidden h-6">
              <div
                className="bg-gradient-to-r from-green-500 to-green-600 flex items-center justify-center"
                style={{ width: `${(data.present / (data.present + data.absent)) * 100}%` }}
              >
                <CheckCircle className="h-3 w-3 text-white" />
              </div>
              <div
                className="bg-gradient-to-r from-red-500 to-red-600 flex items-center justify-center"
                style={{ width: `${(data.absent / (data.present + data.absent)) * 100}%` }}
              >
                <XCircle className="h-3 w-3 text-white" />
              </div>
            </div>
            
            <div className="flex justify-between text-xs text-gray-500">
              <span>Присутствовали: {data.present}%</span>
              <span>Отсутствовали: {data.absent}%</span>
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-6 pt-4 border-t border-gray-100">
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center space-x-2">
            <CheckCircle className="h-4 w-4 text-green-500" />
            <span className="text-gray-600">Средняя посещаемость</span>
          </div>
          <span className="font-semibold text-green-600">84.8%</span>
        </div>
      </div>
    </div>
  );
};

export default AttendanceChart;