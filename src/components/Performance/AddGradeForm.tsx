import React, { useState, useEffect } from 'react';
import type { Student, Course } from '../../types';
import { moodleService } from '../../services/moodleService';

interface AddGradeFormProps {
  students: Student[];
  courses: Course[];
  onSubmit: (studentId: string, assignmentId: string, grade: number) => void;
  onClose: () => void;
}

const AddGradeForm: React.FC<AddGradeFormProps> = ({ students, courses, onSubmit, onClose }) => {
  const [studentId, setStudentId] = useState('');
  const [courseId, setCourseId] = useState('');
  const [assignments, setAssignments] = useState<{ id: number; name: string }[]>([]);
  const [assignmentId, setAssignmentId] = useState('');
  const [grade, setGrade] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingAssignments, setIsLoadingAssignments] = useState(false);

  useEffect(() => {
    if (courseId) {
      setIsLoadingAssignments(true);
      moodleService.getCourseAssignments(Number(courseId))
        .then(setAssignments).finally(() => setIsLoadingAssignments(false));
    }
  }, [courseId]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const gradeNumber = parseFloat(grade);
    if (!studentId || !courseId || !assignmentId || isNaN(gradeNumber)) {
      alert('Пожалуйста, заполните все поля корректно.');
      return;
    }
    setIsSubmitting(true);
    onSubmit(studentId, assignmentId, gradeNumber);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="student" className="block text-sm font-medium text-gray-700">Студент</label>
        <select
          id="student"
          value={studentId}
          onChange={(e) => setStudentId(e.target.value)}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          required
        >
          <option value="">Выберите студента</option>
          {students.map(s => <option key={s.id} value={s.id}>{s.fullName}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="course" className="block text-sm font-medium text-gray-700">Курс</label>
        <select
          id="course"
          value={courseId}
          onChange={(e) => setCourseId(e.target.value)}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          required
        >
          <option value="">Выберите курс</option>
          {courses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="assignment" className="block text-sm font-medium text-gray-700">Элемент оценки</label>
        <select
          id="assignment"
          value={assignmentId}
          onChange={(e) => setAssignmentId(e.target.value)}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          disabled={!courseId || isLoadingAssignments}
          required
        >
          <option value="">{isLoadingAssignments ? 'Загрузка...' : 'Сначала выберите курс'}</option>
          {assignments.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}
        </select>
        {!isLoadingAssignments && courseId && assignments.length === 0 && (
          <p className="mt-1 text-xs text-gray-500">В этом курсе нет элементов для оценки. Создайте "Задание" в Moodle.</p>
        )}
      </div>
      <div>
        <label htmlFor="grade" className="block text-sm font-medium text-gray-700">Оценка (0-100)</label>
        <input
          type="number"
          id="grade"
          value={grade}
          onChange={(e) => setGrade(e.target.value)}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
          min="0"
          max="100"
          required
        />
      </div>
      <div className="pt-4 flex justify-end space-x-3">
        <button type="button" onClick={onClose} className="bg-gray-100 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-200 transition-colors">Отмена</button>
        <button type="submit" disabled={isSubmitting} className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-2 px-4 rounded-lg hover:shadow-lg disabled:opacity-50">{isSubmitting ? 'Добавление...' : 'Добавить оценку'}</button>
      </div>
    </form>
  );
};

export default AddGradeForm;