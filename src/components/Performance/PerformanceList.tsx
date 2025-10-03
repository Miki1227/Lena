import React from 'react';
import type { Performance, Student, Course } from '../../types';
import { Edit, Trash2 } from 'lucide-react';

interface PerformanceListProps {
  performance: Performance[];
  studentsMap: Map<string, Student>;
  coursesMap: Map<string, Course>;
  onEdit: (item: Performance) => void;
  onDelete: (item: Performance) => void;
}

const PerformanceList: React.FC<PerformanceListProps> = ({ performance, studentsMap, coursesMap, onEdit, onDelete }) => {
  const getStudentName = (studentId: string) => studentsMap.get(studentId)?.fullName || 'N/A';
  const getCourseName = (courseId: string) => coursesMap.get(courseId)?.name || 'N/A';

  const getGradeColor = (grade: number) => {
    if (grade >= 90) return 'text-green-600';
    if (grade >= 80) return 'text-blue-600';
    if (grade >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Студент</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Курс</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Тип работы</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Оценка</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Дата</th>
            <th scope="col" className="relative px-6 py-3"><span className="sr-only">Действия</span></th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {performance.map((item) => (
            <tr key={item.id} className="hover:bg-gray-50">
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{getStudentName(item.studentId)}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{getCourseName(item.courseId)}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{item.workType}</td>
              <td className={`px-6 py-4 whitespace-nowrap text-sm font-semibold ${getGradeColor(item.grade)}`}>{item.grade}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(item.date).toLocaleDateString('ru-RU')}</td>
              <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                <button onClick={() => onEdit(item)} className="text-indigo-600 hover:text-indigo-900 p-1"><Edit className="h-4 w-4" /></button>
                <button onClick={() => onDelete(item)} className="text-red-600 hover:text-red-900 p-1"><Trash2 className="h-4 w-4" /></button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default PerformanceList;