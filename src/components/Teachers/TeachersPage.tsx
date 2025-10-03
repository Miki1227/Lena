import React, { useEffect, useState } from 'react';
import { moodleService } from '../../services/moodleService';
import { activityService } from '../../services/activityService';
import type { Teacher } from '../../types';
import TeacherCard from './TeacherCard';
import TeacherList from './TeacherList';
import { Search, Plus, Filter, UserCheck, LayoutGrid, List } from 'lucide-react';
import Modal from '../../services/Modal';
import TeacherForm from './TeacherForm';
import toast from 'react-hot-toast';
import Pagination from '../Courses/Pagination';
 

const ITEMS_PER_PAGE = 9;

const TeachersPage: React.FC = () => {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [viewMode, setViewMode] = useState<'card' | 'list'>('card');
  const [currentPage, setCurrentPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadTeachers();
    // Подписки больше не нужны, так как Moodle - единственный источник
  }, []);

  const loadTeachers = async () => {
    setLoading(true);
    try {
      const teachersData = await moodleService.getTeachers();
      setTeachers(teachersData);
    } catch (error) {
      const errorMessage = 'Не удалось загрузить список преподавателей.';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = async (teacherData: Teacher | Omit<Teacher, 'id' | 'moodleId'>) => {
    const isEditing = 'id' in teacherData;
    const promise = isEditing
      ? moodleService.updateTeacher(teacherData as Teacher) // Предполагаем, что этот метод будет создан
      : moodleService.createTeacher(teacherData as Omit<Teacher, 'id' | 'moodleId'>);

    toast.promise(promise, {
      loading: 'Сохранение...',
      success: (result) => {
        if (result) {
          // После успешного добавления/обновления перезагружаем список
          loadTeachers();
          activityService.addActivity(
            'teacher', 
            isEditing ? 'edit' : 'add', 
            `${isEditing ? 'Обновлены данные' : 'Добавлен'} преподавателя: ${teacherData.fullName}`
          );
          return `Преподаватель успешно ${isEditing ? 'обновлен' : 'добавлен'}!`;
        }
        throw new Error('Не удалось сохранить данные.');
      },
      error: `Ошибка при ${isEditing ? 'обновлении' : 'добавлении'} преподавателя.`,
    });
  };

  const handleOpenEditModal = (teacher: Teacher) => {
    setEditingTeacher(teacher);
    setIsModalOpen(true);
  };

  const handleOpenAddModal = () => {
    setEditingTeacher(null);
    setIsModalOpen(true);
  };

  const handleDeleteTeacher = async (teacher: Teacher) => {
    if (window.confirm(`Вы уверены, что хотите удалить преподавателя ${teacher.fullName}?`)) {
      if (!teacher.moodleId) {
        toast.error('У этого преподавателя нет Moodle ID. Невозможно удалить.');
        return;
      }
      toast.promise(moodleService.deleteTeacher(teacher.moodleId), {
        loading: 'Удаление...',
        success: () => {
          setTeachers(prev => prev.filter(t => t.id !== teacher.id));
          activityService.addActivity('teacher', 'delete', `Удален преподаватель: ${teacher.fullName}`);
          return 'Преподаватель успешно удален (имитация).';
        },
        error: 'Ошибка при удалении.',
      });
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingTeacher(null);
  };

  const departmentOptions = Array.from(new Set(teachers.map(t => t.department))).sort();

  const filteredTeachers = teachers.filter(teacher => {
    const matchesSearch = teacher.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         teacher.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDepartment = selectedDepartment === '' || teacher.department === selectedDepartment;
    return matchesSearch && matchesDepartment;
  });

  const totalPages = Math.ceil(filteredTeachers.length / ITEMS_PER_PAGE);
  const paginatedTeachers = filteredTeachers.slice(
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
    <Modal isOpen={isModalOpen} onClose={handleCloseModal} title={editingTeacher ? "Редактировать преподавателя" : "Добавить нового преподавателя"}>
      <TeacherForm 
        onSubmit={handleFormSubmit} 
        onClose={handleCloseModal} 
        teacherToEdit={editingTeacher} 
      />
    </Modal>
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center space-x-3">
          <UserCheck className="h-8 w-8 text-indigo-600" />
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Преподаватели</h1>
            <p className="text-gray-600">Управление преподавателями и кафедрами</p>
          </div>
        </div>
        <button 
          onClick={handleOpenAddModal}
          className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-2.5 rounded-lg flex items-center justify-center space-x-2 hover:shadow-lg transition-all duration-200 w-full sm:w-auto"
        >
          <Plus className="h-5 w-5" />
          <span>Добавить преподавателя</span>
        </button>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative" role="alert">{error}</div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
        <div className="p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Поиск преподавателей..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
          
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex items-center space-x-2">
              <Filter className="h-5 w-5 text-gray-400" />
              <select
                value={selectedDepartment}
                onChange={(e) => setSelectedDepartment(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="">Все кафедры</option>
                {departmentOptions.map(department => (
                  <option key={department} value={department}>{department}</option>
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
          Найдено: <span className="font-semibold">{filteredTeachers.length}</span> из {teachers.length}
        </div>

        {viewMode === 'card' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {paginatedTeachers.map(teacher => (
              <TeacherCard 
                key={teacher.id} 
                teacher={teacher} 
                onEdit={() => handleOpenEditModal(teacher)}
                onDelete={() => handleDeleteTeacher(teacher)} 
              />
            ))}
          </div>
        ) : (
          <TeacherList
            teachers={paginatedTeachers}
            onEdit={handleOpenEditModal}
            onDelete={handleDeleteTeacher}
          />
        )}

        {paginatedTeachers.length === 0 && (
          <div className="text-center py-12">
            <UserCheck className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">Преподаватели не найдены</p>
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

export default TeachersPage;