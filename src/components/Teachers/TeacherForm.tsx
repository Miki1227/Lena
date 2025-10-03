import React, { useState, useEffect } from 'react';
import type { Teacher } from '../../types';

interface TeacherFormProps {
  onSubmit: (data: Teacher | Omit<Teacher, 'id' | 'moodleId'>) => void;
  onClose: () => void;
  teacherToEdit?: Teacher | null;
}

const TeacherForm: React.FC<TeacherFormProps> = ({ onSubmit, onClose, teacherToEdit }) => {
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    department: '',
    position: 'Преподаватель',
  });

  useEffect(() => {
    if (teacherToEdit) {
      setFormData({
        fullName: teacherToEdit.fullName,
        email: teacherToEdit.email,
        department: teacherToEdit.department,
        position: teacherToEdit.position,
      });
    }
  }, [teacherToEdit]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const dataToSubmit = teacherToEdit ? { ...formData, id: teacherToEdit.id, moodleId: teacherToEdit.moodleId } : formData;
    onSubmit(dataToSubmit);
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="fullName" className="block text-sm font-medium text-gray-700">ФИО</label>
        <input type="text" name="fullName" id="fullName" value={formData.fullName} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500" />
      </div>
      <div>
        <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email</label>
        <input type="email" name="email" id="email" value={formData.email} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500" />
      </div>
      <div>
        <label htmlFor="department" className="block text-sm font-medium text-gray-700">Кафедра</label>
        <input type="text" name="department" id="department" value={formData.department} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500" />
      </div>
      <div>
        <label htmlFor="position" className="block text-sm font-medium text-gray-700">Должность</label>
        <select name="position" id="position" value={formData.position} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500">
          <option>Преподаватель</option>
          <option>Старший преподаватель</option>
          <option>Доцент</option>
          <option>Профессор</option>
        </select>
      </div>
      <div className="flex justify-end space-x-3 pt-4">
        <button type="button" onClick={onClose} className="bg-white py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
          Отмена
        </button>
        <button type="submit" className="bg-indigo-600 py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500">
          {teacherToEdit ? 'Сохранить изменения' : 'Добавить преподавателя'}
        </button>
      </div>
    </form>
  );
};

export default TeacherForm;