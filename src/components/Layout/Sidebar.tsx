import React from 'react';
import { Link } from 'react-router-dom';
import {
  Home, 
  Users, 
  BookOpen, 
  UserCheck, 
  Link as LinkIcon,
  Folder,
  Award,
  CalendarCheck,
  BarChart3, 
  Zap,
  MessageCircle,
  Settings,
  GraduationCap,
  X
} from 'lucide-react';
import NotificationBell from './NotificationBell';

interface SidebarProps {
  currentPage: string;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

const SidebarContent: React.FC<{ currentPage: string }> = ({ currentPage }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Дашборд', icon: Home },
    { id: 'students', label: 'Студенты', icon: Users },
    { id: 'courses', label: 'Курсы', icon: BookOpen },
    { id: 'teachers', label: 'Преподаватели', icon: UserCheck },
    { id: 'documents', label: 'Мои документы', icon: Folder },
    { id: 'connections', label: 'Связи', icon: LinkIcon },
    { id: 'performance', label: 'Успеваемость', icon: Award },
    { id: 'attendance', label: 'Посещаемость', icon: CalendarCheck },
    { id: 'analytics', label: 'Аналитика', icon: BarChart3 },
    { id: 'chat', label: 'AI Чат', icon: MessageCircle },
    { id: 'notifications', label: 'Уведомления', icon: NotificationBell },
    { id: 'settings', label: 'Настройки', icon: Settings },
  ];

  return (
    <>
      <div className="p-6 border-b border-indigo-700 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <GraduationCap className="h-8 w-8 text-cyan-400" />
          <div>
            <h1 className="text-xl font-bold">CRM</h1>
            <p className="text-sm text-indigo-300">Управление факультетом</p>
          </div>
        </div>
      </div>
      <nav className="flex-1 p-4">
        <div className="space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.id}
                to={`/${item.id}`}
                className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200 text-left group ${
                  currentPage === item.id
                    ? 'bg-cyan-500/20 text-cyan-300 shadow-lg'
                    : 'hover:bg-white/10 hover:text-white'
                }`}
              >
                <Icon className={`h-5 w-5 ${currentPage === item.id ? 'text-cyan-400' : 'text-indigo-300 group-hover:text-white'}`} />
                <span className="font-medium">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
      <div className="p-4 border-t border-indigo-700">
        <div className="flex items-center space-x-3 p-3 bg-white/5 rounded-lg">
          <div className="h-10 w-10 bg-gradient-to-br from-cyan-400 to-purple-400 rounded-full flex items-center justify-center">
            <span className="text-sm font-bold text-white">АД</span>
          </div>
          <div>
            <p className="font-medium">Администратор</p>
            <p className="text-sm text-indigo-300">admin@university.edu</p>
          </div>
        </div>
      </div>
    </>
  );
};


const Sidebar: React.FC<SidebarProps> = ({ currentPage, isOpen, setIsOpen }) => {
  return (
    <>
      {/* Mobile Sidebar with Overlay */}
      <div className={`fixed inset-0 z-40 lg:hidden transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
        {/* Overlay */}
        <div 
          className="absolute inset-0 bg-black/60" 
          onClick={() => setIsOpen(false)}
        />
        
        {/* Sidebar Content */}
        <div className={`relative flex w-64 flex-col bg-gradient-to-b from-indigo-900 to-purple-900 text-white transform transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}>
          <button onClick={() => setIsOpen(false)} className="absolute top-4 right-4 text-indigo-300 hover:text-white lg:hidden z-50">
            <X className="h-6 w-6" />
          </button>
          <SidebarContent currentPage={currentPage} />
        </div>
      </div>

      {/* Static sidebar for desktop */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:z-30 lg:flex lg:w-64 lg:flex-col">
        <div className="flex grow flex-col gap-y-5 overflow-y-auto bg-gradient-to-b from-indigo-900 to-purple-900 text-white">
          <SidebarContent currentPage={currentPage} />
        </div>
      </div>
    </>
  );
};

export default Sidebar;