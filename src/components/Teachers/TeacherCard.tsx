import React from 'react';
import type { Teacher } from '../../types';
import { Mail, Building, Award, Edit, Trash2 } from 'lucide-react';

interface TeacherCardProps {
  teacher: Teacher;
  onEdit: (teacher: Teacher) => void;
  onDelete: (teacher: Teacher) => void;
}

const TeacherCard: React.FC<TeacherCardProps> = ({ teacher, onEdit, onDelete }) => {
  const getPositionColor = (position: string) => {
    switch (position.toLowerCase()) {
      case 'профессор':
        return 'bg-purple-100 text-purple-800';
      case 'доцент':
        return 'bg-blue-100 text-blue-800';
      case 'ассистент':
        return 'bg-green-100 text-green-800';
      case 'старший преподаватель':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-6 hover:shadow-lg transition-all duration-200 hover:-translate-y-1">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="h-12 w-12 bg-gradient-to-br from-green-500 to-teal-600 rounded-full flex items-center justify-center">
            <span className="text-white font-semibold text-lg">
              {teacher.fullName.split(' ').map(n => n[0]).join('').slice(0, 2)}
            </span>
          </div>
          <div>
            <h3 className="font-semibold text-gray-800 text-lg">{teacher.fullName}</h3>
            <div className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${getPositionColor(teacher.position)}`}>
              <Award className="h-3 w-3" />
              <span>{teacher.position}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center space-x-3 text-gray-600">
          <Building className="h-4 w-4 text-indigo-500" />
          <span className="text-sm">{teacher.department}</span>
        </div>
        
        <div className="flex items-center space-x-3 text-gray-600">
          <Mail className="h-4 w-4 text-green-500" />
          <span className="text-sm truncate">{teacher.email}</span>
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-gray-100">
        <div className="flex space-x-2">
          <button onClick={() => onEdit(teacher)} className="flex-1 bg-blue-50 text-blue-600 py-2 px-4 rounded-lg text-sm font-medium hover:bg-blue-100 transition-colors duration-200 flex items-center justify-center space-x-2">
            <Edit className="h-4 w-4" /><span>Редактировать</span>
          </button>
          <button onClick={() => onDelete(teacher)} className="flex-1 bg-red-50 text-red-600 py-2 px-4 rounded-lg text-sm font-medium hover:bg-red-100 transition-colors duration-200 flex items-center justify-center space-x-2">
            <Trash2 className="h-4 w-4" /><span>Удалить</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default TeacherCard;