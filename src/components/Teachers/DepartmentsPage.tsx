import React, { useEffect, useState } from 'react';
import { googleSheetsService } from '../../services/googleSheetsService';
import toast from 'react-hot-toast';
import { Building, Plus, Trash2 } from 'lucide-react';

interface Department {
  id: string;
  name: string;
}

const DepartmentsPage: React.FC = () => {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [newDepartmentName, setNewDepartmentName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadDepartments = async () => {
    setLoading(true);
    try {
      const data = await googleSheetsService.getDepartments();
      setDepartments(data);
    } catch (error) {
      toast.error('Не удалось загрузить список кафедр.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDepartments();
    const unsubscribe = googleSheetsService.subscribe('departments', loadDepartments);
    return () => unsubscribe();
  }, []);

  const handleAddDepartment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDepartmentName.trim()) {
      toast.error('Название кафедры не может быть пустым.');
      return;
    }
    setIsSubmitting(true);
    const promise = googleSheetsService.addDepartment({ name: newDepartmentName });

    toast.promise(promise, {
      loading: 'Добавление кафедры...',
      success: (newDepartment) => {
        if (newDepartment) {
          setNewDepartmentName('');
          return `Кафедра "${newDepartment.name}" успешно добавлена!`;
        }
        throw new Error('Не удалось добавить кафедру.');
      },
      error: (err) => `Ошибка: ${err.message}`,
    }).finally(() => setIsSubmitting(false));
  };

  const handleDeleteDepartment = async (departmentId: string, departmentName: string) => {
    if (window.confirm(`Вы уверены, что хотите удалить кафедру "${departmentName}"?`)) {
      toast.promise(googleSheetsService.deleteDepartment(departmentId), {
        loading: 'Удаление...',
        success: 'Кафедра успешно удалена.',
        error: 'Ошибка при удалении кафедры.',
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-3">
        <Building className="h-8 w-8 text-indigo-600" />
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Кафедры</h1>
          <p className="text-gray-600">Управление кафедрами учебного заведения</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h2 className="text-lg font-semibold text-gray-700 mb-4">Добавить новую кафедру</h2>
            <form onSubmit={handleAddDepartment} className="space-y-4">
              <div>
                <label htmlFor="departmentName" className="block text-sm font-medium text-gray-700 mb-1">Название кафедры</label>
                <input
                  id="departmentName"
                  type="text"
                  value={newDepartmentName}
                  onChange={(e) => setNewDepartmentName(e.target.value)}
                  placeholder="Например, Информационные технологии"
                  className="w-full border-gray-300 rounded-lg shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
              <button type="submit" disabled={isSubmitting} className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-2.5 rounded-lg flex items-center justify-center space-x-2 hover:shadow-lg transition-all duration-200 disabled:opacity-50">
                <Plus className="h-5 w-5" />
                <span>Добавить</span>
              </button>
            </form>
          </div>
        </div>

        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
            <div className="p-6">
              <h2 className="text-lg font-semibold text-gray-700">Список кафедр</h2>
            </div>
            <ul className="divide-y divide-gray-200">
              {departments.map(dep => (
                <li key={dep.id} className="px-6 py-4 flex items-center justify-between hover:bg-gray-50">
                  <span className="text-gray-800">{dep.name}</span>
                  <button onClick={() => handleDeleteDepartment(dep.id, dep.name)} className="text-gray-400 hover:text-red-600 transition-colors">
                    <Trash2 className="h-5 w-5" />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DepartmentsPage;