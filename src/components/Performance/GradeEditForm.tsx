import React, { useState } from 'react';
import type { Performance, Student, Course } from '../../types';

interface GradeEditFormProps {
  performanceRecord: Performance;
  student: Student | undefined;
  course: Course | undefined;
  onSubmit: (newGrade: number) => void;
  onClose: () => void;
}

const GradeEditForm: React.FC<GradeEditFormProps> = ({ performanceRecord, student, course, onSubmit, onClose }) => {
  const [grade, setGrade] = useState(performanceRecord.grade.toString());
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newGrade = parseFloat(grade);
    if (isNaN(newGrade) || newGrade < 0 || newGrade > 100) {
      alert('Пожалуйста, введите корректную оценку от 0 до 100.');
      return;
    }
    setIsSubmitting(true);
    onSubmit(newGrade);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <p className="text-sm text-gray-600">Студент: <span className="font-medium text-gray-800">{student?.fullName || 'Неизвестно'}</span></p>
        <p className="text-sm text-gray-600">Курс: <span className="font-medium text-gray-800">{course?.name || 'Неизвестно'}</span></p>
        <p className="text-sm text-gray-600">Тип работы: <span className="font-medium text-gray-800">{performanceRecord.workType}</span></p>
      </div>
      <div>
        <label htmlFor="grade" className="block text-sm font-medium text-gray-700">Новая оценка (0-100)</label>
        <input
          type="number"
          id="grade"
          value={grade}
          onChange={(e) => setGrade(e.target.value)}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          min="0"
          max="100"
          autoFocus
        />
      </div>
      <div className="pt-4 flex justify-end space-x-3">
        <button type="button" onClick={onClose} className="bg-gray-100 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-200 transition-colors">Отмена</button>
        <button type="submit" disabled={isSubmitting} className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-2 px-4 rounded-lg hover:shadow-lg disabled:opacity-50">{isSubmitting ? 'Сохранение...' : 'Сохранить'}</button>
      </div>
    </form>
  );
};

export default GradeEditForm;