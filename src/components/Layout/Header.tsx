import React from 'react';
import { Menu, Bell } from 'lucide-react';

interface HeaderProps {
  onMenuClick: () => void;
  currentPage: string;
}

const pageTitles: { [key: string]: string } = {
  dashboard: 'Дашборд',
  students: 'Студенты',
  courses: 'Курсы',
  documents: 'Мои документы',
  teachers: 'Преподаватели',
  connections: 'Связи',
  attendance: 'Посещаемость',
  performance: 'Показатели',
  analytics: 'Аналитика',
  chat: 'AI Чат',
  notifications: 'Уведомления',
  settings: 'Настройки',
};

const Header: React.FC<HeaderProps> = ({ onMenuClick, currentPage }) => {
  const title = pageTitles[currentPage] || 'Дашборд';

  return (
    <header className="sticky top-0 bg-white/80 backdrop-blur-lg z-20 border-b border-gray-200 lg:w-auto">
      <div className="px-4 sm:px-6 lg:px-8 ">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            {/* Burger button for mobile */}
            <div className="lg:hidden mr-4">
              <button onClick={onMenuClick} className="text-gray-500 hover:text-gray-700">
                <span className="sr-only">Открыть меню</span>
                <Menu className="h-6 w-6" />
              </button>
            </div>
            <h1 className="text-xl font-semibold text-gray-900">{title}</h1>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;