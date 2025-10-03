import React, { useEffect, useState } from 'react';
import { googleSheetsService } from '../../services/googleSheetsService';
import type { Attendance, Student, Course } from '../../types';
import AttendanceCard from './AttendanceCard';
import AttendanceStats from './AttendanceStats';
import { Search, Plus, Filter, Calendar, RefreshCw } from 'lucide-react';

const AttendancePage: React.FC = () => {
  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [selectedDate, setSelectedDate] = useState('');
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [attendanceData, studentsData, coursesData] = await Promise.all([
        googleSheetsService.getAttendance(),
        googleSheetsService.getStudents(),
        googleSheetsService.getCourses(),
      ]);
      setAttendance(attendanceData);
      setStudents(studentsData);
      setCourses(coursesData);
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Error loading attendance:', error);
    } finally {
      setLoading(false);
    }
  };

  const refreshData = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const statuses = Array.from(new Set(attendance.map(a => a.status))).sort();
  const dates = Array.from(new Set(attendance.map(a => a.date))).sort().reverse();

  const filteredAttendance = attendance.filter(record => {
    const student = students.find(s => s.id === record.studentId);
    const course = courses.find(c => c.id === record.courseId);
    
    const matchesSearch = student?.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         course?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         course?.code.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = selectedStatus === '' || record.status === selectedStatus;
    const matchesDate = selectedDate === '' || record.date === selectedDate;
    return matchesSearch && matchesStatus && matchesDate;
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Calendar className="h-8 w-8 text-indigo-600" />
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Посещаемость</h1>
            <p className="text-gray-600">Отслеживание посещения занятий студентами</p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={refreshData}
            disabled={refreshing}
            className="bg-green-50 text-green-600 px-4 py-2 rounded-lg flex items-center space-x-2 hover:bg-green-100 transition-all duration-200 disabled:opacity-50"
          >
            <RefreshCw className={`h-5 w-5 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Обновить</span>
          </button>
          <button className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-2 rounded-lg flex items-center space-x-2 hover:shadow-lg transition-all duration-200">
            <Plus className="h-5 w-5" />
            <span>Отметить посещение</span>
          </button>
        </div>
      </div>

      <AttendanceStats attendance={attendance} />

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0 mb-6">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Поиск по студенту или курсу..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
          
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center space-x-2">
              <Filter className="h-5 w-5 text-gray-400" />
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              >
                <option value="">Все статусы</option>
                {statuses.map(status => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </div>

            <select
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="">Все даты</option>
              {dates.slice(0, 10).map(date => (
                <option key={date} value={date}>
                  {new Date(date).toLocaleDateString('ru-RU')}
                </option>
              ))}
            </select>
            
            <div className="text-sm text-gray-600">
              Найдено: <span className="font-semibold">{filteredAttendance.length}</span> из {attendance.length}
            </div>
          </div>
        </div>

        <div className="mb-4 text-xs text-gray-500 flex items-center justify-between">
          <span>Последнее обновление: {lastUpdated.toLocaleString('ru-RU')}</span>
          <div className="flex items-center space-x-2">
            <div className="h-2 w-2 bg-green-500 rounded-full animate-pulse"></div>
            <span>Синхронизировано с Google Sheets</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredAttendance.map(record => (
            <AttendanceCard 
              key={record.id} 
              attendance={record} 
              students={students}
              courses={courses}
            />
          ))}
        </div>

        {filteredAttendance.length === 0 && (
          <div className="text-center py-12">
            <Calendar className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">Записи о посещаемости не найдены</p>
            <p className="text-gray-400">Попробуйте изменить критерии поиска</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default AttendancePage;