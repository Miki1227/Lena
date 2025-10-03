import React from 'react';
import type { Course, Teacher } from '../../types';
import { Calendar, User, Hash, Clock, Edit, Trash2 } from 'lucide-react';

interface CourseCardProps {
  course: Course;
  teachers: Teacher[];
  onEdit: (course: Course) => void;
  onDelete: (course: Course) => void;
}

const CourseCard: React.FC<CourseCardProps> = ({ course, teachers, onEdit, onDelete }) => {
  const teacher = teachers.find(t => t.id === course.teacherId);
  
  const getSemesterColor = (semester: string) => {
    const semesterNum = parseInt(semester);
    const colors = [
      'bg-blue-100 text-blue-800',
      'bg-green-100 text-green-800',
      'bg-purple-100 text-purple-800',
      'bg-orange-100 text-orange-800',
      'bg-pink-100 text-pink-800',
      'bg-cyan-100 text-cyan-800',
    ];
    return colors[(semesterNum - 1) % colors.length] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-6 hover:shadow-lg transition-all duration-200 hover:-translate-y-1">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="font-semibold text-gray-800 text-lg mb-2">{course.name}</h3>
          <div className={`inline-flex items-center space-x-1 px-3 py-1 rounded-full text-xs font-medium ${getSemesterColor(course.semester)}`}>
            <span>Семестр {course.semester}</span>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center space-x-3 text-gray-600">
          <Hash className="h-4 w-4 text-indigo-500" />
          <span className="text-sm">Код: <span className="font-medium">{course.code}</span></span>
        </div>
        
        <div className="flex items-center space-x-3 text-gray-600">
          <User className="h-4 w-4 text-green-500" />
          <span className="text-sm">{teacher?.fullName || 'Преподаватель не назначен'}</span>
        </div>
        
        <div className="flex items-center space-x-3 text-gray-600">
          <Calendar className="h-4 w-4 text-blue-500" />
          <span className="text-sm">
            {new Date(course.startDate).toLocaleDateString('ru-RU')} - {new Date(course.endDate).toLocaleDateString('ru-RU')}
          </span>
        </div>
        
        <div className="flex items-center space-x-3 text-gray-600">
          <Clock className="h-4 w-4 text-purple-500" />
          <span className="text-sm">
            {Math.ceil((new Date(course.endDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))} дней до окончания
          </span>
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-gray-100">
        <div className="flex space-x-2">
          <button onClick={() => onEdit(course)} className="flex-1 bg-blue-50 text-blue-600 py-2 px-4 rounded-lg text-sm font-medium hover:bg-blue-100 transition-colors duration-200 flex items-center justify-center space-x-2">
            <Edit className="h-4 w-4" /><span>Редактировать</span>
          </button>
          <button onClick={() => onDelete(course)} className="flex-1 bg-red-50 text-red-600 py-2 px-4 rounded-lg text-sm font-medium hover:bg-red-100 transition-colors duration-200 flex items-center justify-center space-x-2">
            <Trash2 className="h-4 w-4" /><span>Удалить</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default CourseCard;