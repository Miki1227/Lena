import React from 'react';
import { Settings, User, Bell, Shield, Database, Mail } from 'lucide-react';

const SettingsPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-3">
        <Settings className="h-8 w-8 text-indigo-600" />
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Настройки</h1>
          <p className="text-gray-600">Управление системными настройками и параметрами</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center space-x-3 mb-6">
            <User className="h-6 w-6 text-blue-500" />
            <h3 className="text-lg font-semibold text-gray-800">Профиль администратора</h3>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Имя пользователя
              </label>
              <input
                type="text"
                value="Администратор"
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>
              <input
                type="email"
                value="admin@university.edu"
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            
            <button className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-2 px-4 rounded-lg hover:shadow-lg transition-all duration-200">
              Сохранить изменения
            </button>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center space-x-3 mb-6">
            <Bell className="h-6 w-6 text-yellow-500" />
            <h3 className="text-lg font-semibold text-gray-800">Настройки уведомлений</h3>
          </div>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-700">Email уведомления</p>
                <p className="text-sm text-gray-500">Получать уведомления на почту</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" defaultChecked className="sr-only peer" />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
              </label>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-700">Push уведомления</p>
                <p className="text-sm text-gray-500">Браузерные уведомления</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" defaultChecked className="sr-only peer" />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
              </label>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium text-gray-700">Telegram боты</p>
                <p className="text-sm text-gray-500">Уведомления через Telegram</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input type="checkbox" className="sr-only peer" />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
              </label>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center space-x-3 mb-6">
            <Database className="h-6 w-6 text-green-500" />
            <h3 className="text-lg font-semibold text-gray-800">Google Sheets интеграция</h3>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                ID таблицы
              </label>
              <input
                type="text"
                value="1fM_J6N64l9z_RaEETDpuLpDL3QnFQxSAkMrD303FSbM"
                className="w-full p-3 border border-gray-300 rounded-lg bg-gray-50"
                readOnly
              />
            </div>
            
            <div className="flex items-center space-x-2 text-sm">
              <div className="h-2 w-2 bg-green-500 rounded-full"></div>
              <span className="text-green-600">Подключено</span>
            </div>
            
            <button className="w-full bg-green-50 text-green-600 py-2 px-4 rounded-lg border border-green-200 hover:bg-green-100 transition-colors duration-200">
              Проверить соединение
            </button>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center space-x-3 mb-6">
            <Shield className="h-6 w-6 text-red-500" />
            <h3 className="text-lg font-semibold text-gray-800">Безопасность</h3>
          </div>
          
          <div className="space-y-4">
            <button className="w-full bg-gray-50 text-gray-700 py-2 px-4 rounded-lg border border-gray-200 hover:bg-gray-100 transition-colors duration-200">
              Изменить пароль
            </button>
            
            <button className="w-full bg-gray-50 text-gray-700 py-2 px-4 rounded-lg border border-gray-200 hover:bg-gray-100 transition-colors duration-200">
              Двухфакторная аутентификация
            </button>
            
            <button className="w-full bg-gray-50 text-gray-700 py-2 px-4 rounded-lg border border-gray-200 hover:bg-gray-100 transition-colors duration-200">
              История входов
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <div className="flex items-center space-x-3 mb-6">
          <Mail className="h-6 w-6 text-purple-500" />
          <h3 className="text-lg font-semibold text-gray-800">Telegram Bot настройки</h3>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Bot Token
            </label>
            <input
              type="password"
              placeholder="Введите токен бота"
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Chat ID
            </label>
            <input
              type="text"
              placeholder="ID чата для уведомлений"
              className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
        </div>
        
        <div className="mt-4 flex space-x-4">
          <button className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-2 px-4 rounded-lg hover:shadow-lg transition-all duration-200">
            Сохранить настройки
          </button>
          <button className="bg-green-50 text-green-600 py-2 px-4 rounded-lg border border-green-200 hover:bg-green-100 transition-colors duration-200">
            Проверить бота
          </button>
        </div>
      </div>
    </div>
  );
};

export default SettingsPage;