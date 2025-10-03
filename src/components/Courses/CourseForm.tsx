import React, { useState, useEffect } from 'react';
import type { Course, Teacher } from '../../types';

interface CourseFormProps {
  onSubmit: (course: Course | Omit<Course, 'id'>) => Promise<void>;
  onClose: () => void;
  teachers: Teacher[];
  courseToEdit?: Course | null;
}

const CourseForm: React.FC<CourseFormProps> = ({ onSubmit, onClose, teachers, courseToEdit }) => {
  const isEditing = !!courseToEdit;
  const [formData, setFormData] = useState<Omit<Course, 'id'>>({
    name: '',
    code: '',
    teacherId: '',
    semester: '',
    startDate: new Date().toISOString().split('T')[0],
    endDate: '',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (courseToEdit) {
      setFormData({
        name: courseToEdit.name,
        code: courseToEdit.code,
        teacherId: courseToEdit.teacherId,
        semester: courseToEdit.semester,
        startDate: courseToEdit.startDate,
        endDate: courseToEdit.endDate,
      });
    }
  }, [courseToEdit]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    const dataToSend = isEditing ? { ...formData, id: courseToEdit.id } : formData;
    await onSubmit(dataToSend);
    setIsSubmitting(false);
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-gray-700">Название курса</label>
        <input type="text" name="name" id="name" value={formData.name} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500" />
      </div>
      <div>
        <label htmlFor="code" className="block text-sm font-medium text-gray-700">Код курса</label>
        <input type="text" name="code" id="code" value={formData.code} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500" />
      </div>
      <div>
        <label htmlFor="teacherId" className="block text-sm font-medium text-gray-700">Преподаватель</label>
        <select name="teacherId" id="teacherId" value={formData.teacherId} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500">
          <option value="" disabled>Выберите преподавателя</option>
          {teachers.map(teacher => (
            <option key={teacher.id} value={teacher.id}>{teacher.fullName}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="semester" className="block text-sm font-medium text-gray-700">Семестр</label>
        <input type="number" name="semester" id="semester" value={formData.semester} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500" />
      </div>
      <div>
        <label htmlFor="startDate" className="block text-sm font-medium text-gray-700">Дата начала</label>
        <input type="date" name="startDate" id="startDate" value={formData.startDate} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500" />
      </div>
      <div>
        <label htmlFor="endDate" className="block text-sm font-medium text-gray-700">Дата окончания</label>
        <input type="date" name="endDate" id="endDate" value={formData.endDate} onChange={handleChange} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500" />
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

export default CourseForm;