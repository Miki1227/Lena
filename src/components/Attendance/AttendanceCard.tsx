import React from 'react';
import type { Attendance, Student, Course } from '../../types';
import { User, BookOpen, Calendar, CheckCircle, XCircle, Clock, AlertTriangle } from 'lucide-react';

interface AttendanceCardProps {
  attendance: Attendance;
  students: Student[];
  courses: Course[];
}

const AttendanceCard: React.FC<AttendanceCardProps> = ({ attendance, students, courses }) => {
  const student = students.find(s => s.id === attendance.studentId);
  const course = courses.find(c => c.id === attendance.courseId);

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'присутствовал':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'отсутствовал':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'опоздал':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'уважительная причина':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case 'присутствовал':
        return <CheckCircle className="h-4 w-4" />;
      case 'отсутствовал':
        return <XCircle className="h-4 w-4" />;
      case 'опоздал':
        return <Clock className="h-4 w-4" />;
      case 'уважительная причина':
        return <AlertTriangle className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-6 hover:shadow-lg transition-all duration-200 hover:-translate-y-1">
      <div className="flex items-start justify-between mb-4">
        <div className={`inline-flex items-center space-x-2 px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(attendance.status)}`}>
          {getStatusIcon(attendance.status)}
          <span>{attendance.status}</span>
        </div>
        <div className="text-xs text-gray-500">
          {new Date(attendance.date).toLocaleDateString('ru-RU')}
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-start space-x-3">
          <div className="h-10 w-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0">
            <User className="h-5 w-5 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-800 mb-1">Студент</p>
            <p className="text-sm text-gray-600 truncate">
              {student?.fullName || `ID: ${attendance.studentId}`}
            </p>
            {student && (
              <p className="text-xs text-gray-500">{student.group}</p>
            )}
          </div>
        </div>

        <div className="flex items-start space-x-3">
          <div className="h-10 w-10 bg-gradient-to-br from-green-500 to-teal-600 rounded-full flex items-center justify-center flex-shrink-0">
            <BookOpen className="h-5 w-5 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-800 mb-1">Курс</p>
            <p className="text-sm text-gray-600 truncate">
              {course?.name || `ID: ${attendance.courseId}`}
            </p>
            {course && (
              <p className="text-xs text-gray-500">{course.code}</p>
            )}
          </div>
        </div>

        <div className="flex items-center space-x-3 text-gray-600">
          <Calendar className="h-4 w-4 text-purple-500" />
          <span className="text-sm">
            {new Date(attendance.date).toLocaleDateString('ru-RU', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </span>
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-gray-100">
        <div className="flex space-x-2">
          <button className="flex-1 bg-indigo-50 text-indigo-600 py-2 px-4 rounded-lg text-sm font-medium hover:bg-indigo-100 transition-colors duration-200">
            Подробнее
          </button>
          <button className="flex-1 bg-gray-50 text-gray-600 py-2 px-4 rounded-lg text-sm font-medium hover:bg-gray-100 transition-colors duration-200">
            Изменить
          </button>
        </div>
      </div>
    </div>
  );
};

export default AttendanceCard;