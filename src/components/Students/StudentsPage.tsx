import React, { useEffect, useState } from 'react';
import { moodleService } from '../../services/moodleService';
import { activityService } from '../../services/activityService';
import type { Student } from '../../types';
import StudentCard from './StudentCard';
import StudentList from './StudentList';
import { Search, Plus, Filter, Users, LayoutGrid, List } from 'lucide-react';
import Modal from '../../services/Modal'; // This import is correct, but the form one was not.
import StudentForm from './StudentForm';
import toast from 'react-hot-toast';
import Pagination from '../Courses/Pagination';

const ITEMS_PER_PAGE = 9;

const StudentsPage: React.FC = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGroup, setSelectedGroup] = useState('');
  const [viewMode, setViewMode] = useState<'card' | 'list'>('card');
  const [currentPage, setCurrentPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadStudents();
    // Подписки больше не нужны, так как Moodle - единственный источник
  }, []);

  const loadStudents = async () => {
    setLoading(true);
    try {
      // Новая логика: загружаем студентов из Moodle
      const data = await moodleService.getStudents();
      setStudents(data);
    } catch (error) {
      const errorMessage = 'Не удалось загрузить список студентов.';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = async (studentData: Omit<Student, 'id' | 'moodleId'>) => {
    const isEditing = !!editingStudent;
    const promise = isEditing 
      ? moodleService.updateStudent(studentData as Student)
      : moodleService.createStudent(studentData);

    toast.promise(promise, {
      loading: 'Сохранение...',
      success: (result) => {
        if (result) {
          loadStudents(); // Перезагружаем список, чтобы увидеть изменения
          activityService.addActivity(
            'student',
            isEditing ? 'edit' : 'add',
            `${isEditing ? 'Обновлены данные' : 'Добавлен'} студента: ${result.fullName}`
          );
          return `Студент успешно ${isEditing ? 'обновлен' : 'добавлен'}!`;
        }
        throw new Error('Не удалось сохранить данные.');
      },
      error: `Ошибка при ${isEditing ? 'обновлении' : 'добавлении'} студента.`,
    });
  };

  const handleOpenEditModal = (student: Student) => {
    setEditingStudent(student);
    setIsModalOpen(true);
  };

  const handleOpenAddModal = () => {
    setEditingStudent(null);
    setIsModalOpen(true);
  };

  const handleDeleteStudent = async (student: Student) => {
    if (window.confirm(`Вы уверены, что хотите удалить студента ${student.fullName}? Это действие удалит его из Moodle.`)) {
      if (!student.moodleId) {
        toast.error('У этого студента нет Moodle ID. Невозможно удалить.');
        return;
      }
      toast.promise(moodleService.deleteStudent(student.moodleId), {
        loading: 'Удаление...',
        success: (success) => {
          if (success) {
            loadStudents(); // Перезагружаем список после удаления
            activityService.addActivity('student', 'delete', `Удален студент: ${student.fullName}`);
            return 'Студент успешно удален.';
          }
          throw new Error('Не удалось отчислить студента.');
        },
        error: 'Ошибка при отчислении студента.',
      });
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingStudent(null);
  };

  const groups = Array.from(new Set(students.map(s => s.group))).sort();

  const filteredStudents = students.filter(student => {
    const matchesSearch = student.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         student.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesGroup = selectedGroup === '' || student.group === selectedGroup;
    return matchesSearch && matchesGroup;
  });

  const totalPages = Math.ceil(filteredStudents.length / ITEMS_PER_PAGE);
  const paginatedStudents = filteredStudents.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <>
    <Modal isOpen={isModalOpen} onClose={handleCloseModal} title={editingStudent ? "Редактировать студента" : "Добавить нового студента"}>
      <StudentForm 
        onSubmit={handleFormSubmit}
        onClose={handleCloseModal} 
        studentToEdit={editingStudent}
      />
    </Modal>
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center space-x-3">
          <Users className="h-8 w-8 text-indigo-600" />
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Студенты</h1>
            <p className="text-gray-600">Управление студентами и их данными</p>
          </div>
        </div>
        <button 
          onClick={handleOpenAddModal}
          className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-2.5 rounded-lg flex items-center justify-center space-x-2 hover:shadow-lg transition-all duration-200 w-full sm:w-auto"
        >
          <Plus className="h-5 w-5" />
          <span>Добавить студента</span>
        </button>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative" role="alert">{error}</div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
        <div className="p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
          <div className="relative flex-grow lg:max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Поиск студентов..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
          
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex items-center space-x-2">
              <Filter className="h-5 w-5 text-gray-400" />
              <select
                value={selectedGroup}
                onChange={(e) => setSelectedGroup(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="">Все группы</option>
                {groups.map(group => (
                  <option key={group} value={group}>{group}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center bg-gray-100 rounded-lg p-1">
              <button onClick={() => setViewMode('card')} className={`p-2 rounded-md ${viewMode === 'card' ? 'bg-white shadow-sm text-indigo-600' : 'text-gray-500 hover:text-indigo-600'}`}>
                <LayoutGrid className="h-5 w-5" />
              </button>
              <button onClick={() => setViewMode('list')} className={`p-2 rounded-md ${viewMode === 'list' ? 'bg-white shadow-sm text-indigo-600' : 'text-gray-500 hover:text-indigo-600'}`}>
                <List className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>

        <div className="text-sm text-gray-600 mb-4">
          Найдено: <span className="font-semibold">{filteredStudents.length}</span> из {students.length}
        </div>

        {viewMode === 'card' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {paginatedStudents.map(student => (
              <StudentCard 
                key={student.id} 
                student={student} 
                onEdit={() => handleOpenEditModal(student)}
                onDelete={() => handleDeleteStudent(student)} 
              />
            ))}
          </div>
        ) : (
          <StudentList 
            students={paginatedStudents}
            onEdit={handleOpenEditModal}
            onDelete={handleDeleteStudent}
          />
        )}

        {paginatedStudents.length === 0 && (
          <div className="text-center py-12">
            <Users className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">Студенты не найдены</p>
            <p className="text-gray-400">Попробуйте изменить критерии поиска</p>
          </div>
        )}
        </div>
        <Pagination 
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
        />
      </div>
    </div>
    </>
  );
};

export default StudentsPage;