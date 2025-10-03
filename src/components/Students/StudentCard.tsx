import React from 'react';
import type { Student } from '../../types';
import { Mail, Phone, Users, Calendar, CheckCircle, XCircle, Edit, Trash2 } from 'lucide-react';

interface StudentCardProps {
  student: Student;
  onEdit: (student: Student) => void;
  onDelete: (student: Student) => void;
}

const StudentCard: React.FC<StudentCardProps> = ({ student, onEdit, onDelete }) => {
  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'активный':
        return 'bg-green-100 text-green-800';
      case 'неактивный':
        return 'bg-red-100 text-red-800';
      case 'академический отпуск':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'активный':
        return <CheckCircle className="h-4 w-4" />;
      default:
        return <XCircle className="h-4 w-4" />;
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-6 hover:shadow-lg transition-all duration-200 hover:-translate-y-1">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="h-12 w-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center">
            <span className="text-white font-semibold text-lg">
              {student.fullName.split(' ').map(n => n[0]).join('').slice(0, 2)}
            </span>
          </div>
          <div>
            <h3 className="font-semibold text-gray-800 text-lg">{student.fullName}</h3>
            <div className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(student.status)}`}>
              {getStatusIcon(student.status)}
              <span>{student.status}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center space-x-3 text-gray-600">
          <Users className="h-4 w-4 text-indigo-500" />
          <span className="text-sm">Группа: <span className="font-medium">{student.group}</span></span>
        </div>
        
        <div className="flex items-center space-x-3 text-gray-600">
          <Mail className="h-4 w-4 text-green-500" />
          <span className="text-sm truncate">{student.email}</span>
        </div>
        
        <div className="flex items-center space-x-3 text-gray-600">
          <Phone className="h-4 w-4 text-blue-500" />
          <span className="text-sm">{student.phone}</span>
        </div>
        
        <div className="flex items-center space-x-3 text-gray-600">
          <Calendar className="h-4 w-4 text-purple-500" />
          <span className="text-sm">Зачислен: {new Date(student.enrollmentDate).toLocaleDateString('ru-RU')}</span>
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-gray-100">
        <div className="flex space-x-2">
          <button onClick={() => onEdit(student)} className="flex-1 bg-blue-50 text-blue-600 py-2 px-4 rounded-lg text-sm font-medium hover:bg-blue-100 transition-colors duration-200 flex items-center justify-center space-x-2">
            <Edit className="h-4 w-4" /><span>Редактировать</span>
          </button>
          <button onClick={() => onDelete(student)} className="flex-1 bg-red-50 text-red-600 py-2 px-4 rounded-lg text-sm font-medium hover:bg-red-100 transition-colors duration-200 flex items-center justify-center space-x-2">
            <Trash2 className="h-4 w-4" /><span>Удалить</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default StudentCard;