import React from 'react';
import { FileText, File, Image, Music, Video, FileCode, Trash2 } from 'lucide-react';
import type { File as FileType } from './types';

interface FileItemProps {
  file: FileType;
  onClick: () => void;
  onDelete: () => void;
}

const getFileIcon = (type: string) => {
  if (type.startsWith('image/')) return <Image className="h-5 w-5 text-blue-500" />;
  if (type.startsWith('video/')) return <Video className="h-5 w-5 text-purple-500" />;
  if (type.startsWith('audio/')) return <Music className="h-5 w-5 text-pink-500" />;
  if (type === 'application/pdf') return <FileText className="h-5 w-5 text-red-500" />;
  if (type.includes('xml')) return <FileCode className="h-5 w-5 text-orange-500" />;
  return <File className="h-5 w-5 text-gray-500" />;
};

const FileItem: React.FC<FileItemProps> = ({ file, onClick, onDelete }) => {
  return (
    <div onClick={onClick} draggable className="group flex items-center justify-between space-x-3 p-3 bg-gray-50 rounded-lg border border-gray-200 cursor-pointer hover:bg-gray-100 active:cursor-grabbing">
      <div className="flex items-center space-x-3 truncate">
        {getFileIcon(file.type)}
        <span className="text-sm text-gray-700 truncate">{file.name}</span>
      </div>
      <button onClick={(e) => { e.stopPropagation(); onDelete(); }} className="p-1 rounded-full text-gray-400 hover:bg-red-100 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
};

export default FileItem;