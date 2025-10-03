import React, { useEffect, useState } from 'react';
import { moodleService } from '../../services/moodleService';
import { activityService } from '../../services/activityService';
import type { Course, Teacher } from '../../types';
import CourseCard from './CourseCard';
import CourseList from './CourseList';
import { Search, Plus, Filter, BookOpen, LayoutGrid, List } from 'lucide-react';
import Modal from '../../services/Modal';
import CourseForm from './CourseForm'; // This import is correct, but the form one was not.
import toast from 'react-hot-toast';
import Pagination from './Pagination';

const ITEMS_PER_PAGE = 9;

const CoursesPage: React.FC = () => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSemester, setSelectedSemester] = useState('');
  const [viewMode, setViewMode] = useState<'card' | 'list'>('card');
  const [currentPage, setCurrentPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadData();
    // Подписки больше не нужны, так как Moodle - единственный источник
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [coursesData, teachersData] = await Promise.all([
        moodleService.getCourses(),
        moodleService.getTeachers(),
      ]);
      setCourses(coursesData);
      setTeachers(teachersData);
    } catch (error) {
      const errorMessage = 'Не удалось загрузить данные о курсах.';
      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = async (formData: Omit<Course, 'id' | 'moodleId'>) => {
    const isEditing = !!editingCourse;
    
    const courseData = isEditing ? { ...editingCourse, ...formData } : formData;

    const promise = isEditing
      ? moodleService.updateCourse(courseData as Course) // Предполагаем, что этот метод будет создан
      : moodleService.createCourse(courseData as Omit<Course, 'id' | 'moodleId'>);

    toast.promise(promise, {
      loading: 'Сохранение...',
      success: (result) => {
        if (result) {
          if (isEditing) {
            setCourses(prev => prev.map(c => c.id === result.id ? result : c));
          } else {
            // После добавления перезагружаем данные, чтобы получить новый курс из Moodle
            loadData();
          }
          activityService.addActivity('course', isEditing ? 'edit' : 'add', `Курс "${result.name}" был ${isEditing ? 'обновлен' : 'добавлен'}.`);
          return `Курс успешно ${isEditing ? 'обновлен' : 'добавлен'}!`;
        }
        throw new Error('Не удалось сохранить данные.');
      },
      error: `Ошибка при ${isEditing ? 'обновлении' : 'добавлении'} курса.`,
    });
  };

  const handleOpenEditModal = (course: Course) => {
    setEditingCourse(course);
    setIsModalOpen(true);
  };

  const handleOpenAddModal = () => {
    setEditingCourse(null);
    setIsModalOpen(true);
  };

  const handleDeleteCourse = async (course: Course) => {
    if (window.confirm(`Вы уверены, что хотите удалить курс "${course.name}"?`)) {
      if (!course.moodleId) {
        toast.error('У этого курса нет Moodle ID. Невозможно удалить.');
        return;
      }
      toast.promise(moodleService.deleteCourse(course.moodleId), { // Предполагаем, что этот метод будет создан
        loading: 'Удаление...',
        success: () => {
          setCourses(prev => prev.filter(c => c.id !== course.id));
          activityService.addActivity('course', 'delete', `Удален курс: ${course.name}`);
          return 'Курс успешно удален (имитация).';
        },
        error: 'Ошибка при удалении.',
      });
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingCourse(null);
  };

  const semesters = Array.from(new Set(courses.map(c => c.semester))).sort();

  const filteredCourses = courses.filter(course => {
    const matchesSearch = course.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         course.code.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSemester = selectedSemester === '' || course.semester === selectedSemester;
    return matchesSearch && matchesSemester;
  });

  const totalPages = Math.ceil(filteredCourses.length / ITEMS_PER_PAGE);
  const paginatedCourses = filteredCourses.slice(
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
    <Modal isOpen={isModalOpen} onClose={handleCloseModal} title={editingCourse ? "Редактировать курс" : "Добавить новый курс"}>
      <CourseForm 
        onSubmit={handleFormSubmit}
        onClose={handleCloseModal}
        teachers={teachers}
        courseToEdit={editingCourse}
      />
    </Modal>
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center space-x-3">
          <BookOpen className="h-8 w-8 text-indigo-600" />
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Курсы</h1>
            <p className="text-gray-600">Управление курсами и расписанием</p>
          </div>
        </div>
        <button 
          onClick={handleOpenAddModal}
          className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-2.5 rounded-lg flex items-center justify-center space-x-2 hover:shadow-lg transition-all duration-200 w-full sm:w-auto"
        >
          <Plus className="h-5 w-5" />
          <span>Добавить курс</span>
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
              placeholder="Поиск курсов..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
          
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex items-center space-x-2">
              <Filter className="h-5 w-5 text-gray-400" />
              <select
                value={selectedSemester}
                onChange={(e) => setSelectedSemester(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="">Все семестры</option>
                {semesters.map(semester => (
                  <option key={semester} value={semester}>Семестр {semester}</option>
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
          Найдено: <span className="font-semibold">{filteredCourses.length}</span> из {courses.length}
        </div>

        {viewMode === 'card' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {paginatedCourses.map(course => (
              <CourseCard 
                key={course.id} 
                course={course} 
                teachers={teachers} 
                onEdit={() => handleOpenEditModal(course)}
                onDelete={() => handleDeleteCourse(course)} />
            ))}
          </div>
        ) : (
          <CourseList
            courses={paginatedCourses}
            teachers={teachers}
            onEdit={() => handleOpenEditModal(course)}
            onDelete={() => handleDeleteCourse(course)}
          />
        )}

        {paginatedCourses.length === 0 && (
          <div className="text-center py-12">
            <BookOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">Курсы не найдены</p>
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

export default CoursesPage;