import React, { useState } from 'react';

interface CreateFolderFormProps {
  onCreate: (name: string) => void;
  onClose: () => void;
}

const CreateFolderForm: React.FC<CreateFolderFormProps> = ({ onCreate, onClose }) => {
  const [name, setName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setIsSubmitting(true);
    onCreate(name);
    setIsSubmitting(false);
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="folderName" className="block text-sm font-medium text-gray-700">Название папки</label>
        <input type="text" name="folderName" id="folderName" value={name} onChange={(e) => setName(e.target.value)} required className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500" autoFocus />
      </div>
      <div className="pt-4 flex justify-end space-x-3">
        <button type="button" onClick={onClose} className="bg-gray-100 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-200 transition-colors">
          Отмена
        </button>
        <button type="submit" disabled={isSubmitting || !name.trim()} className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-2 px-4 rounded-lg hover:shadow-lg disabled:opacity-50">
          {isSubmitting ? 'Создание...' : 'Создать папку'}
        </button>
      </div>
    </form>
  );
};

export default CreateFolderForm;