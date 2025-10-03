import React, { useMemo } from 'react';
import type { Performance, Student, Course } from '../../types';
import { User, BookOpen, Calendar, Award, TrendingUp, TrendingDown, Minus, Edit } from 'lucide-react';

interface PerformanceCardProps {
  performance: Performance;
  studentsMap: Map<string, Student>;
  coursesMap: Map<string, Course>;
  onEdit: (performance: Performance) => void;
}

const getGradeColor = (grade: number) => {
  if (grade >= 90) return 'text-green-600 bg-green-50 border-green-200';
  if (grade >= 80) return 'text-blue-600 bg-blue-50 border-blue-200';
  if (grade >= 70) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
  return 'text-red-600 bg-red-50 border-red-200';
};

const getGradeIcon = (grade: number) => {
  if (grade >= 90) return <TrendingUp className="h-5 w-5" />;
  if (grade >= 80) return <TrendingUp className="h-5 w-5" />;
  if (grade >= 70) return <Minus className="h-5 w-5" />;
  return <TrendingDown className="h-5 w-5" />;
};

const getWorkTypeColor = (workType: string) => {
  switch (workType.toLowerCase()) {
    case 'экзамен': 
      return 'bg-purple-100 text-purple-800';
    case 'контрольная':
      return 'bg-blue-100 text-blue-800';
    case 'лабораторная':
      return 'bg-green-100 text-green-800';
    case 'проект':
      return 'bg-orange-100 text-orange-800';
    case 'зачет':
      return 'bg-cyan-100 text-cyan-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

const PerformanceCard: React.FC<PerformanceCardProps> = ({ performance, studentsMap, coursesMap, onEdit }) => {
  const student = useMemo(() => studentsMap.get(performance.studentId), [studentsMap, performance.studentId]);
  const course = useMemo(() => coursesMap.get(performance.courseId), [coursesMap, performance.courseId]);

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-6 hover:shadow-lg transition-all duration-200 hover:-translate-y-1">
      <div className="flex items-start justify-between mb-4">
        <div className={`inline-flex items-center space-x-2 px-3 py-1 rounded-full text-sm font-medium ${getWorkTypeColor(performance.workType)}`}>
          <Award className="h-4 w-4" />
          <span>{performance.workType}</span>
        </div>
        <div className="text-xs text-gray-500">
          {new Date(performance.date).toLocaleDateString('ru-RU')}
        </div>
      </div>

      <div className={`flex items-center justify-center mb-6 p-4 rounded-2xl border-2 ${getGradeColor(performance.grade)}`}>
        <div className="flex items-center space-x-3">
          {getGradeIcon(performance.grade)}
          <span className="text-3xl font-bold">{performance.grade}</span>
          <span className="text-sm font-medium">баллов</span>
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
              {student?.fullName || `ID: ${performance.studentId}`}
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
              {course?.name || `ID: ${performance.courseId}`}
            </p>
            {course && (
              <p className="text-xs text-gray-500">{course.code}</p>
            )}
          </div>
        </div>

        <div className="flex items-center space-x-3 text-gray-600">
          <Calendar className="h-4 w-4 text-purple-500" />
          <span className="text-sm">
            {new Date(performance.date).toLocaleDateString('ru-RU', {
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </span>
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-gray-100">
        <div className="flex space-x-2">
          <button className="flex-1 bg-gray-50 text-gray-600 py-2 px-4 rounded-lg text-sm font-medium hover:bg-gray-100 transition-colors duration-200">
            Подробнее
          </button>
          <button onClick={() => onEdit(performance)} className="flex-1 bg-indigo-50 text-indigo-600 py-2 px-4 rounded-lg text-sm font-medium hover:bg-indigo-100 transition-colors duration-200 flex items-center justify-center space-x-2">
            <Edit className="h-4 w-4" /><span>Изменить</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default PerformanceCard;