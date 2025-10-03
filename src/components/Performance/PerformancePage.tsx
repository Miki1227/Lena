import React, { useEffect, useState, useMemo } from 'react';
import { moodleService } from '../../services/moodleService';
import type { Performance, Student, Course } from '../../types';
import PerformanceCard from './PerformanceCard';
import PerformanceList from './PerformanceList';
import PerformanceOverview from './PerformanceOverview';
import { Search, Plus, Filter, Award, RefreshCw, LayoutGrid, List } from 'lucide-react';
import Modal from '../../services/Modal';
import GradeEditForm from './GradeEditForm';
import AddGradeForm from './AddGradeForm';
import toast from 'react-hot-toast';
import Pagination from '../Courses/Pagination';

const ITEMS_PER_PAGE = 9;

const gradeRanges = [
  { label: 'Отлично (90-100)', min: 90, max: 100 },
  { label: 'Хорошо (80-89)', min: 80, max: 89 },
  { label: 'Удовлетворительно (70-79)', min: 70, max: 79 },
  { label: 'Неудовлетворительно (0-69)', min: 0, max: 69 }
];

const PerformancePage: React.FC = () => {
  const [performance, setPerformance] = useState<Performance[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [viewMode, setViewMode] = useState<'card' | 'list'>('card');
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedWorkType, setSelectedWorkType] = useState('');
  const [selectedGradeRange, setSelectedGradeRange] = useState('');
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState<Performance | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [performanceData, studentsData, coursesData] = await Promise.all([
        moodleService.getPerformance(),
        moodleService.getStudents(),
        moodleService.getCourses(),
      ]);
      setPerformance(performanceData);
      setStudents(studentsData);
      setCourses(coursesData);
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Error loading performance:', error);
    } finally {
      setLoading(false);
    }
  };

  const refreshData = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleOpenEditModal = (record: Performance) => {
    setEditingRecord(record);
    setIsEditModalOpen(true);
  };

  const handleCloseModal = () => {
    setEditingRecord(null);
    setIsEditModalOpen(false);
    setIsAddModalOpen(false);
  };

  const handleGradeSubmit = async (newGrade: number) => {
    if (!editingRecord) return;

    if (!editingRecord.activityId) {
      toast.error('Не удалось определить ID модуля курса. Обновление невозможно.');
      return;
    }

    const promise = moodleService.updateGrade(
      Number(editingRecord.studentId),
      Number(editingRecord.courseId),
      editingRecord.activityId,
      newGrade
    );

    toast.promise(promise, {
      loading: 'Обновление оценки...',
      success: 'Оценка успешно обновлена!',
      error: 'Не удалось обновить оценку.',
    });
    await promise;
    handleCloseModal();
    refreshData();
  };

  const handleAddGradeSubmit = async (studentId: string, assignmentId: string, grade: number) => {
    const student = studentsMap.get(studentId);
    // Мы передаем courseId из формы, который является Moodle ID
    const course = courses.find(c => c.id === assignmentId.split('-')[0]);

    if (!student?.moodleId || !course?.moodleId) {
      toast.error('Не удалось найти Moodle ID для студента или курса.');
      return;
    }

    const promise = moodleService.addGrade(
      Number(student.moodleId),
      Number(assignmentId),
      grade
    );

    toast.promise(promise, {
      loading: 'Добавление оценки...',
      success: 'Оценка успешно добавлена!',
      error: 'Не удалось добавить оценку.',
    });
    await promise;
    handleCloseModal();
    refreshData();
  };

  const studentsMap = useMemo(() => 
    new Map(students.map(s => [s.id, s]))
  , [students]);

  const coursesMap = useMemo(() =>
    new Map(courses.map(c => [c.id, c]))
  , [courses]);

  const workTypes = useMemo(() => 
    Array.from(new Set(performance.map(p => p.workType))).sort()
  , [performance]);

  const filteredPerformance = useMemo(() => performance.filter(record => {
    const student = studentsMap.get(record.studentId);
    const course = coursesMap.get(record.courseId);

    const matchesSearch = student?.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         course?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         course?.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         record.workType.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesWorkType = selectedWorkType === '' || record.workType === selectedWorkType;

    let matchesGradeRange = true;
    if (selectedGradeRange) {
      const range = gradeRanges.find(r => r.label === selectedGradeRange);
      if (range) {
        matchesGradeRange = record.grade >= range.min && record.grade <= range.max;
      }
    }

    return matchesSearch && matchesWorkType && matchesGradeRange;
  }), [performance, searchTerm, selectedWorkType, selectedGradeRange, studentsMap, coursesMap]);

  const totalPages = Math.ceil(filteredPerformance.length / ITEMS_PER_PAGE);
  const paginatedPerformance = filteredPerformance.slice(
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
    <Modal isOpen={isEditModalOpen} onClose={handleCloseModal} title="Редактировать оценку">
      {editingRecord && (
        <GradeEditForm
          performanceRecord={editingRecord}
          student={studentsMap.get(editingRecord.studentId)}
          course={coursesMap.get(editingRecord.courseId)}
          onSubmit={handleGradeSubmit}
          onClose={handleCloseModal}
        />
      )}
    </Modal>

    <Modal isOpen={isAddModalOpen} onClose={handleCloseModal} title="Добавить новую оценку">
      <AddGradeForm
        students={students}
        courses={courses}
        onSubmit={handleAddGradeSubmit}
        onClose={handleCloseModal}
      />
    </Modal>

    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center space-x-3">
          <Award className="h-8 w-8 text-indigo-600" />
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Показатели успеваемости</h1>
            <p className="text-gray-600">Управление оценками и результатами студентов</p>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <button
            onClick={refreshData}
            disabled={refreshing}
            className="bg-green-50 text-green-600 px-4 py-2.5 rounded-lg flex items-center justify-center space-x-2 hover:bg-green-100 transition-all duration-200 disabled:opacity-50"
          >
            <RefreshCw className={`h-5 w-5 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Обновить</span>
          </button>
          <button 
            onClick={() => setIsAddModalOpen(true)}
            className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-2 rounded-lg flex items-center space-x-2 hover:shadow-lg transition-all duration-200"
          >
            <Plus className="h-5 w-5" />
            <span>Добавить оценку</span>
          </button>
        </div>
      </div>

      <PerformanceOverview performance={performance} />

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
        <div className="p-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Поиск по студенту, курсу или типу работы..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
          
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center space-x-2">
              <Filter className="h-5 w-5 text-gray-400" />
              <select
                value={selectedWorkType}
                onChange={(e) => setSelectedWorkType(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="">Все типы работ</option>
                {workTypes.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>

            <select
              value={selectedGradeRange}
              onChange={(e) => setSelectedGradeRange(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="">Все оценки</option>
              {gradeRanges.map(range => (
                <option key={range.label} value={range.label}>{range.label}</option>
              ))}
            </select>
            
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

        <div className="mb-4 text-sm text-gray-600 flex items-center justify-between">
          <span>Найдено: <span className="font-semibold">{filteredPerformance.length}</span> из {performance.length}</span>
          <span>Последнее обновление: {lastUpdated.toLocaleString('ru-RU')}</span>
        </div>

        {viewMode === 'card' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {paginatedPerformance.map(record => (
              <PerformanceCard 
                key={record.id} 
                performance={record}
                studentsMap={studentsMap}
                coursesMap={coursesMap}
                onEdit={handleOpenEditModal}
              />
            ))}
          </div>
        ) : (
          <PerformanceList
            performance={paginatedPerformance}
            studentsMap={studentsMap}
            coursesMap={coursesMap}
            onEdit={handleOpenEditModal}
            onDelete={() => alert('Удаление пока не реализовано')}
          />
        )}

        {paginatedPerformance.length === 0 && (
          <div className="text-center py-12">
            <Award className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">Записи о показателях не найдены</p>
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

export default PerformancePage;