import React, { useState, useEffect } from 'react';
import type { Student } from '../../types';

interface StudentFormProps {
  onSubmit: (student: Student | Omit<Student, 'id'>) => Promise<void>;
  onClose: () => void;
  studentToEdit?: Student | null;
}

const StudentForm: React.FC<StudentFormProps> = ({ onSubmit, onClose, studentToEdit }) => {
  const isEditing = !!studentToEdit;
  const [formData, setFormData] = useState<Omit<Student, 'id'>>({
    fullName: '',
    email: '',
    phone: '',
    group: '',
    status: 'Активный',
    enrollmentDate: new Date().toISOString().split('T')[0],
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (studentToEdit) {
      setFormData({
        fullName: studentToEdit.fullName,
        email: studentToEdit.email,
        phone: studentToEdit.phone,
        group: studentToEdit.group,
        status: studentToEdit.status,
        enrollmentDate: studentToEdit.enrollmentDate,
      });
    }
  }, [studentToEdit]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const dataToSend = isEditing ? { ...formData, id: studentToEdit.id } : formData;
    await onSubmit(dataToSend);
    setIsSubmitting(false);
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
        <label htmlFor="phone" className="block text-sm font-medium text-gray-700">Телефон</label>
        <input type="tel" name="phone" id="phone" value={formData.phone} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500" />
      </div>
      <div>
        <label htmlFor="group" className="block text-sm font-medium text-gray-700">Группа</label>
        <input type="text" name="group" id="group" value={formData.group} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500" />
      </div>
      <div>
        <label htmlFor="status" className="block text-sm font-medium text-gray-700">Статус</label>
        <select name="status" id="status" value={formData.status} onChange={handleChange} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500">
          <option>Активный</option>
          <option>Неактивный</option>
          <option>Академический отпуск</option>
        </select>
      </div>
      <div>
        <label htmlFor="enrollmentDate" className="block text-sm font-medium text-gray-700">Дата зачисления</label>
        <input type="date" name="enrollmentDate" id="enrollmentDate" value={formData.enrollmentDate} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500" />
      </div>
      <div className="pt-4 flex justify-end space-x-3">
        <button type="button" onClick={onClose} className="bg-gray-100 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-200 transition-colors">
          Отмена
        </button>
        <button type="submit" disabled={isSubmitting} className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-2 px-4 rounded-lg hover:shadow-lg disabled:opacity-50 min-w-[120px]">
          {isSubmitting ? 'Сохранение...' : (isEditing ? 'Сохранить' : 'Добавить')}
        </button>
      </div>
    </form>
  );
};

export default StudentForm;