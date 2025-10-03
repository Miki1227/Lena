import React from 'react';
import type { Course, Teacher } from '../../types';
import { Edit, Trash2 } from 'lucide-react';

interface CourseListProps {
  courses: Course[];
  teachers: Teacher[];
  onEdit: (course: Course) => void;
  onDelete: (course: Course) => void;
}

const CourseList: React.FC<CourseListProps> = ({ courses, teachers, onEdit, onDelete }) => {
  const getTeacherName = (teacherId: string) => {
    const teacher = teachers.find(t => t.id === teacherId);
    return teacher?.fullName || 'N/A';
  };

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Название курса</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Код</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Преподаватель</th>
            <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Семестр</th>
            <th scope="col" className="relative px-6 py-3"><span className="sr-only">Действия</span></th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {courses.map((course) => (
            <tr key={course.id} className="hover:bg-gray-50">
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{course.name}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{course.code}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{getTeacherName(course.teacherId)}</td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{course.semester}</td>
              <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                <button onClick={() => onEdit(course)} className="text-indigo-600 hover:text-indigo-900 p-1"><Edit className="h-4 w-4" /></button>
                <button onClick={() => onDelete(course)} className="text-red-600 hover:text-red-900 p-1"><Trash2 className="h-4 w-4" /></button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default CourseList;