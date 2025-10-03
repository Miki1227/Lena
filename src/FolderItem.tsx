import React from 'react';
import { Folder, Trash2 } from 'lucide-react';
import type { Folder as FolderType } from './types';

interface FolderItemProps {
  folder: FolderType;
  onDrop: (folderId: number) => void;
  onDragOver: (e: React.DragEvent) => void;
  onDragLeave: (e: React.DragEvent) => void;
  isOver: boolean;
  onDelete: () => void;
}

const FolderItem: React.FC<FolderItemProps> = ({ folder, onDrop, onDragOver, onDragLeave, isOver, onDelete }) => {
  return (
    <div onDrop={() => onDrop(folder.id)} onDragOver={onDragOver} onDragLeave={onDragLeave} className={`group relative flex items-center justify-between p-4 rounded-lg border-2 border-dashed transition-colors ${isOver ? 'border-indigo-500 bg-indigo-50' : 'border-gray-300'}`}>
      <div className="flex items-center space-x-3 truncate">
        <Folder className="h-6 w-6 text-yellow-500 flex-shrink-0" />
        <span className="text-sm font-semibold text-gray-800 truncate">{folder.name}</span>
      </div>
      <button onClick={(e) => { e.stopPropagation(); onDelete(); }} className="p-1 rounded-full text-gray-400 hover:bg-red-100 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
};

export default FolderItem;