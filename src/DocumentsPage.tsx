import React, { useState, useRef, useEffect } from 'react';
import { Folder, Upload, FolderPlus } from 'lucide-react';
import FileItem from './FileItem'; // Предполагается, что эти файлы находятся в той же папке
import FolderItem from './FolderItem';
import Modal from './services/Modal';
import CreateFolderForm from './CreateFolderForm'; // Предполагается, что эти файлы находятся в той же папке
import FileEditor from './FileEditor'; 
import toast from 'react-hot-toast';

const FILES_STORAGE_KEY = 'crm_documents_files';
const FOLDERS_STORAGE_KEY = 'crm_documents_folders';

const mockFiles: File[] = [
  { id: 1, name: 'Лекция_1_Введение.pdf', type: 'application/pdf', folderId: null, content: 'Это содержимое PDF файла.' },
  { id: 2, name: 'script.js', type: 'application/javascript', folderId: null, content: 'console.log("Hello, World!");' },
  { id: 3, name: 'Схема_базы_данных.png', type: 'image/png', folderId: 1, content: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABAAAAAQCAYAAAAf8/9hAAAAAXNSR0IArs4c6QAAACBjSFJNAAB6JgAAgIQAAPoAAACA6AAAdTAAAOpgAAA6mAAAF3CculE8AAAAhGVYSWZNTQAqAAAACAAFARIAAwAAAAEAAQAAARoABQAAAAEAAABKARsABQAAAAEAAABSASgAAwAAAAEAAgAAh2kABAAAAAEAAABaAAAAAAAAAEgAAAABAAAASAAAAAEAAqACAAQAAAABAAAAEKADAAQAAAABAAAAEAAAAACbW/r5AAAAAWJLR0QAiAUdSAAAAAlwSFlzAAALEwAACxMBAJqcGAAAAAd0SU1FB+YLFBEuI3A4p/MAAAB5SURBVDjL1ZJRDsAgCEO9/6P3v4M6sZg2Nq3upC2A0oAwB2A0sA2A0gA2A0sA2A0sA2A0sA2A0gA2A0sA2A0sA2A0gA2A0sA2A0sA2A0gA2A0sA2A0sA2A0gA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA2A0sA-C+JgAAAAlwSFlzAAALEwAACxMBAJqcGAAAAAd0SU1FB+YLFBEuI3A4p/MAAAA9SURBVDjLY2AYBYMAAArw/w8GIAUuA8X/J4gCFwHF/ydYgS4Axf8nWIUuAsX/J1iBLgHF/ydYgS4Axf8n2D8QAABn3gMPw2BqVwAAAABJRU5ErkJggg==' },
  { id: 4, name: 'styles.css', type: 'text/css', folderId: 2, content: 'body { font-family: sans-serif; }' },
  { id: 5, name: 'Отчет.dotx', type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.template', folderId: null, content: 'Содержимое документа Word' },
  { id: 6, name: 'index.html', type: 'text/html', folderId: 1, content: '<h1>Главная страница</h1>' },
  { id: 9, name: 'План проекта.doc', type: 'application/msword', folderId: 2, content: '<h2>План проекта</h2><p><strong>Этап 1:</strong> Анализ требований.</p>' },
  { id: 7, name: 'config.xml', type: 'application/xml', folderId: 2, content: '<config><setting name="enabled">true</setting></config>' },
  { id: 8, name: 'photo.jpg', type: 'image/jpeg', folderId: null, content: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAIBAQIBAQICAgICAgICAwUDAwMDAwYEBAMFBwYHBwcGBwcICQsJCAgKCAcHCg0KCgsMDAwMBwkODw0MDgsMDAz/2wBDAQICAgMDAwYDAwYMCAcIDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDAz/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAn/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFAEBAAAAAAAAAAAAAAAAAAAAAP/EABQRAQAAAAAAAAAAAAAAAAAAAAD/2gAMAwEAAhEDEQA/AL+AAf/Z' },
];

const mockFolders: FolderType[] = [
  { id: 1, name: 'Материалы по курсу "Базы данных"' },
  { id: 2, name: 'Дипломный проект' },
];

const DocumentsPage: React.FC = () => {
  const [files, setFiles] = useState<File[]>(() => {
    try {
      const saved = localStorage.getItem(FILES_STORAGE_KEY);
      return saved ? JSON.parse(saved) : mockFiles;
    } catch {
      return mockFiles;
    }
  });
  const [folders, setFolders] = useState<FolderType[]>(() => {
    try {
      const saved = localStorage.getItem(FOLDERS_STORAGE_KEY);
      return saved ? JSON.parse(saved) : mockFolders;
    } catch {
      return mockFolders;
    }
  });

  const [draggedFileId, setDraggedFileId] = useState<number | null>(null);
  const [dragOverFolderId, setDragOverFolderId] = useState<number | null>(null);
  const [isFolderModalOpen, setIsFolderModalOpen] = useState(false);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingFile, setEditingFile] = useState<File | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(FILES_STORAGE_KEY, JSON.stringify(files));
      localStorage.setItem(FOLDERS_STORAGE_KEY, JSON.stringify(folders));
    } catch (error) {
      console.error("Failed to save state to localStorage", error);
    }
  }, [files, folders]);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragStart = (e: React.DragEvent, fileId: number) => {
    setDraggedFileId(fileId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDrop = (folderId: number) => {
    if (draggedFileId !== null) {
      setFiles(prevFiles =>
        prevFiles.map(file =>
          file.id === draggedFileId ? { ...file, folderId } : file
        )
      );
      toast.success('Файл перемещен в папку!');
    }
    setDraggedFileId(null);
    setDragOverFolderId(null);
  };

  const handleDragOver = (e: React.DragEvent, folderId: number) => {
    e.preventDefault();
    setDragOverFolderId(folderId);
  };

  const handleDragLeave = () => {
    setDragOverFolderId(null);
  };

  const handleCreateFolder = (name: string) => {
    const newFolder: FolderType = {
      id: Date.now(), // Используем timestamp для уникального ID
      name,
    };
    setFolders(prev => [...prev, newFolder]);
    toast.success(`Папка "${name}" создана!`);
  };

  const handleFileUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      const reader = new FileReader();
      
      reader.onerror = () => {
        toast.error(`Не удалось прочитать файл "${selectedFile.name}".`);
      };

      reader.onload = (event) => {
        const fileContent = event.target?.result as string;
        if (fileContent) {
          const newFile: File = {
            id: Date.now(),
            name: selectedFile.name,
            type: selectedFile.type,
            // Сохраняем контент как Data URL
            content: fileContent,
            folderId: null,
          };
          setFiles(prev => [...prev, newFile]);
          toast.success(`Файл "${selectedFile.name}" загружен!`);
        }
      };

      // Используем readAsDataURL, он универсален для всех типов файлов
      reader.readAsDataURL(selectedFile);
    }
    // Сбрасываем значение input, чтобы можно было загрузить тот же файл снова
    if(e.target) e.target.value = '';
  };

  const handleFileClick = (file: File) => {
    // Открываем редактор только для текстовых файлов
    const codeFileTypes = ['javascript', 'css', 'html', 'json', 'xml', 'text'];
    const viewableImageTypes = ['png', 'jpeg', 'jpg', 'gif', 'svg'];

    if (codeFileTypes.some(type => file.type.includes(type))) {
      setEditingFile(file);
      setIsEditorOpen(true);
    } else if (viewableImageTypes.some(type => file.type.includes(type))) {
      setEditingFile(file);
      setIsEditorOpen(true);
    } else {
      toast.error('Редактирование этого типа файлов не поддерживается.');
    }
  };

  const handleSaveFile = (newContent: string) => {
    if (editingFile) {
      setFiles(prevFiles =>
        prevFiles.map(file =>
          file.id === editingFile.id ? { ...file, content: newContent } : file
        )
      );
      toast.success(`Файл "${editingFile.name}" сохранен!`);
    }
  };

  const handleDeleteFile = (fileId: number) => {
    const file = files.find(f => f.id === fileId);
    if (file && window.confirm(`Вы уверены, что хотите удалить файл "${file.name}"?`)) {
      setFiles(prev => prev.filter(f => f.id !== fileId));
      toast.success('Файл удален!');
    }
  };

  const handleDeleteFolder = (folderId: number) => {
    const folder = folders.find(f => f.id === folderId);
    if (folder && window.confirm(`Вы уверены, что хотите удалить папку "${folder.name}"? Все файлы внутри также будут удалены.`)) {
      // Удаляем папку
      setFolders(prev => prev.filter(f => f.id !== folderId));
      // Удаляем все файлы, которые были в этой папке
      setFiles(prev => prev.filter(f => f.folderId !== folderId));
      toast.success('Папка и ее содержимое удалены!');
    }
  };

  const filesInRoot = files.filter(f => f.folderId === null);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center space-x-3">
          <Folder className="h-8 w-8 text-indigo-600" />
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Мои документы</h1>
            <p className="text-gray-600">Управление вашими файлами и папками</p>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <button onClick={() => setIsFolderModalOpen(true)} className="bg-white border border-gray-300 text-gray-700 px-6 py-2.5 rounded-lg flex items-center justify-center space-x-2 hover:bg-gray-50 transition-all duration-200 w-full sm:w-auto">
            <FolderPlus className="h-5 w-5" />
            <span>Создать папку</span>
          </button>
          <button onClick={handleFileUploadClick} className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-2.5 rounded-lg flex items-center justify-center space-x-2 hover:shadow-lg transition-all duration-200 w-full sm:w-auto">
            <Upload className="h-5 w-5" />
            <span>Загрузить файл</span>
          </button>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileSelect}
            className="hidden"
          />
        </div>
      </div>

      {/* Folders Section */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Папки</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
          {folders.map(folder => (
            <FolderItem 
              key={folder.id}
              folder={folder} 
              onDrop={handleDrop}
              onDragOver={(e) => handleDragOver(e, folder.id)}
              onDragLeave={handleDragLeave}
              isOver={dragOverFolderId === folder.id}
              onDelete={() => handleDeleteFolder(folder.id)}
            />
          ))}
        </div>
      </div>

      {/* Files Section */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {folders.map(folder => {
              const filesInFolder = files.filter(f => f.folderId === folder.id);
              if (filesInFolder.length === 0) return null;
              return (
                <div key={folder.id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                  <h3 className="font-semibold text-gray-800 mb-4">{folder.name}</h3>
                  <div className="space-y-3">
                    {filesInFolder.map(file => (
                      <div key={file.id} onDragStart={(e) => handleDragStart(e, file.id)} >
                    <FileItem file={file} onClick={() => handleFileClick(file)} onDelete={() => handleDeleteFile(file.id)} />
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        {/* Uncategorized files */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 lg:col-span-1">
            <h3 className="font-semibold text-gray-800 mb-4">Файлы без папки</h3>
            <div className="space-y-3">
              {filesInRoot.map(file => (
                <div key={file.id} onDragStart={(e) => handleDragStart(e, file.id)} >
                  <FileItem file={file} onClick={() => handleFileClick(file)} onDelete={() => handleDeleteFile(file.id)} />
                </div>
              ))}
              {filesInRoot.length === 0 && <p className="text-sm text-gray-400">Перетащите файлы в папки</p>}
            </div>
          </div>
      </div>

      <Modal isOpen={isFolderModalOpen} onClose={() => setIsFolderModalOpen(false)} title="Создать новую папку">
        <CreateFolderForm onCreate={handleCreateFolder} onClose={() => setIsFolderModalOpen(false)} />
      </Modal>

      {editingFile && (
        <Modal isOpen={isEditorOpen} onClose={() => setIsEditorOpen(false)} title={`Просмотр: ${editingFile.name}`}>
          {['javascript', 'css', 'html', 'json', 'xml'].some(type => editingFile.type.includes(type)) ? (
            <FileEditor 
              initialContent={editingFile.content}
              language={editingFile.type}
              onSave={handleSaveFile}
              onClose={() => setIsEditorOpen(false)}
            />
          ) : ['msword', 'vnd.openxmlformats-officedocument.wordprocessingml.template', 'text'].some(type => editingFile.type.includes(type)) ? (
            <DraftEditor
              initialContent={editingFile.content}
              onSave={handleSaveFile}
              onClose={() => setIsEditorOpen(false)}
            />
          ) : editingFile.type.includes('pdf') ? (
            <div className="h-[70vh]">
              <p className="text-sm text-gray-600 mb-4">Предпросмотр PDF. Редактирование не поддерживается.</p>
              <iframe src={editingFile.content} width="100%" height="100%" title={editingFile.name}></iframe>
            </div>
          ) : (
            // Image viewer
            <img src={editingFile.content} alt={editingFile.name} className="max-w-full max-h-[70vh] mx-auto" />
          )}
        </Modal>
      )}
    </div>
  );
};

export default DocumentsPage;