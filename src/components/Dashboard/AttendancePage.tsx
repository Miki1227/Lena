import React from 'react';
import { CalendarCheck } from 'lucide-react';

const AttendancePage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-3">
        <CalendarCheck className="h-8 w-8 text-indigo-600" />
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Посещаемость</h1>
          <p className="text-gray-600">Управление посещаемостью студентов</p>
        </div>
      </div>

      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 text-center">
        <div className="mx-auto mb-4 h-16 w-16 text-gray-300">
          <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-700">Раздел в разработке</h3>
        <p className="mt-1 text-gray-500">Мы работаем над тем, чтобы вы могли управлять посещаемостью прямо из CRM.</p>
      </div>
    </div>
  );
};

export default AttendancePage;