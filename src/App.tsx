import React, { useState, useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, useLocation } from "react-router-dom";
import Sidebar from './components/Layout/Sidebar';
import { Toaster } from 'react-hot-toast';
import Header from './components/Layout/Header';
import Dashboard from './components/Dashboard/Dashboard';
import StudentsPage from './components/Students/StudentsPage';
import CoursesPage from './components/Courses/CoursesPage';
import TeachersPage from './components/Teachers/TeachersPage'; 
import DocumentsPage from './DocumentsPage';
import ConnectionsPage from './components/Connections/ConnectionsPage';
import PerformancePage from './components/Performance/PerformancePage';
import AnalyticsPage from './components/Analytics/AnalyticsPage';
import AttendancePage from './components/Attendance/AttendancePage';
import ChatPage from './components/Chat/ChatPage';
import NotificationsPage from './components/Notifications/NotificationsPage';
import SettingsPage from './components/Settings/SettingsPage';

const PageContent = () => {
  const location = useLocation();
  const currentPage = location.pathname.substring(1) || 'dashboard';
  const [isSidebarOpen, setSidebarOpen] = useState(false);

  // Закрываем сайдбар при смене страницы на мобильных
  useEffect(() => {
    // Этот хук должен срабатывать только при смене страницы (currentPage),
    // чтобы закрывать меню при навигации. isSidebarOpen был убран из
    // зависимостей, чтобы меню не закрывалось сразу после открытия.
    if (isSidebarOpen) setSidebarOpen(false);
  }, [currentPage]);

  return (
    <>
      {/* Off-canvas Sidebar */}
      <Sidebar 
        currentPage={currentPage} 
        isOpen={isSidebarOpen}
        setIsOpen={setSidebarOpen}
      />

      {/* Основной контент */}
      <div className="flex flex-col flex-1 lg:pl-64">
        <Header 
          onMenuClick={() => setSidebarOpen(true)} 
          currentPage={currentPage} 
        />
        <main className="flex-1">
          <div className="py-8 px-4 sm:px-6 lg:px-8">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/students" element={<StudentsPage />} />
              <Route path="/courses" element={<CoursesPage />} />
              <Route path="/teachers" element={<TeachersPage />} />
              <Route path="/documents" element={<DocumentsPage />} />
              <Route path="/connections" element={<ConnectionsPage />} />
              <Route path="/performance" element={<PerformancePage />} />
              <Route path="/attendance" element={<AttendancePage />} />
              <Route path="/analytics" element={<AnalyticsPage />} />
              <Route path="/chat" element={<ChatPage />} />
              <Route path="/notifications" element={<NotificationsPage />} />
              <Route path="/settings" element={<SettingsPage />} />
            </Routes>
          </div>
        </main>
      </div>
    </>
  );
}

function App() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Toaster position="top-center" reverseOrder={false} />
      <Router>
        <PageContent />
      </Router>
    </div>
  );
}

export default App;