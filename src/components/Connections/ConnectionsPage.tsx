import React, { useEffect, useState, useMemo, useCallback } from 'react';
import { googleSheetsService } from '../../services/googleSheetsService';
import { moodleService } from '../../services/moodleService';
import type { Student, Course, Connection, Teacher } from '../../types';
import toast from 'react-hot-toast';
import { Link2, Users, BookOpen, Plus, UserCheck } from 'lucide-react';

const ConnectionsPage: React.FC = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [connections, setConnections] = useState<Connection[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [selectedTeacherId, setSelectedTeacherId] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const [studentsData, coursesData, teachersData, connectionsData] = await Promise.all([
        moodleService.getStudents(),
        moodleService.getCourses(),
        moodleService.getTeachers(),
        googleSheetsService.getConnections(),
      ]);
      setStudents(studentsData);
      setCourses(coursesData);
      setConnections(connectionsData);
      setTeachers(teachersData);
    } catch (error) {
      toast.error('Не удалось загрузить данные для связей.');
      console.error('Error loading data for connections:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudentId || !selectedCourseId || !selectedTeacherId) {
      toast.error('Пожалуйста, выберите студента, курс и преподавателя.');
      return;
    }

    setIsSubmitting(true);
    const promise = googleSheetsService.addConnection(selectedStudentId, selectedCourseId, selectedTeacherId);

    toast.promise(promise, {
        loading: 'Запись студента на курс...',
        success: (newConnection) => {
            if (!newConnection) { 
                throw new Error('Не удалось создать связь. Проверьте консоль на наличие ошибок.');
            }
            return 'Студент успешно записан на курс!';
        },
        error: (err) => `Ошибка: ${err.message}`,
    }).finally(() => setIsSubmitting(false));
  };

  const studentsMap = useMemo(() => new Map(students.map(s => [s.id, s.fullName])), [students]);
  const coursesMap = useMemo(() => new Map(courses.map(c => [c.id, c.name])), [courses]);
  const teachersMap = useMemo(() => new Map(teachers.map(t => [t.id, t.fullName])), [teachers]);

  // Фильтруем студентов и курсы, чтобы в списке были только те, у кого есть Moodle ID
  const availableStudents = useMemo(() => students.filter(s => s.moodleId), [students]);
  const availableCourses = useMemo(() => courses.filter(c => c.moodleId), [courses]);
  const availableTeachers = useMemo(() => teachers.filter(t => t.moodleId), [teachers]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-3">
        <Link2 className="h-8 w-8 text-indigo-600" />
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Связи: Студенты и Курсы</h1>
          <p className="text-gray-600">Запись студентов на курсы</p>
        </div>
      </div>

      {/* Форма добавления связи */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <h2 className="text-lg font-semibold text-gray-700 mb-4">Новая запись на курс</h2>
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div className="flex-grow">
            <label htmlFor="student" className="block text-sm font-medium text-gray-700 mb-1">Студент</label>
            <select id="student" value={selectedStudentId} onChange={e => setSelectedStudentId(e.target.value)} className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500">
              <option value="">Выберите студента</option>
              {availableStudents.map(s => <option key={s.id} value={s.id}>{s.fullName}</option>)}
            </select>
          </div>
          <div className="flex-grow">
            <label htmlFor="course" className="block text-sm font-medium text-gray-700 mb-1">Курс</label>
            <select id="course" value={selectedCourseId} onChange={e => setSelectedCourseId(e.target.value)} className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500">
              <option value="">Выберите курс</option>
              {availableCourses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div className="flex-grow">
            <label htmlFor="teacher" className="block text-sm font-medium text-gray-700 mb-1">Преподаватель</label>
            <select id="teacher" value={selectedTeacherId} onChange={e => setSelectedTeacherId(e.target.value)} className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500">
              <option value="">Выберите преподавателя</option>
              {availableTeachers.map(t => <option key={t.id} value={t.id}>{t.fullName}</option>)}
            </select>
          </div>
          <button type="submit" disabled={isSubmitting} className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-2.5 rounded-lg flex items-center justify-center space-x-2 hover:shadow-lg transition-all duration-200 disabled:opacity-50">
            <Plus className="h-5 w-5" />
            <span>Записать</span>
          </button>
        </form>
      </div>

      {/* Таблица существующих связей */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-6">
          <h2 className="text-lg font-semibold text-gray-700">Существующие записи</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Студент</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Курс</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Преподаватель</th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Статус</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {connections.map(conn => (
                <tr key={conn.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 flex items-center gap-2">
                    <Users className="h-4 w-4 text-gray-400" />
                    {studentsMap.get(conn.studentId) || 'Неизвестный студент'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-gray-400" />
                    {coursesMap.get(conn.courseId) || 'Неизвестный курс'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 flex items-center gap-2">
                    <UserCheck className="h-4 w-4 text-gray-400" />
                    {teachersMap.get(conn.teacherId) || 'Не назначен'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                      {conn.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ConnectionsPage;
