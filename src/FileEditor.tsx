import React, { useState, useEffect } from 'react';
import Editor from 'react-simple-code-editor';
import { highlight, languages } from 'prismjs';
import 'prismjs/components/prism-clike';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-css';
import 'prismjs/components/prism-markup';
import 'prismjs/themes/prism.css'; // Базовая тема

interface FileEditorProps {
  initialContent: string;
  language: string;
  onSave: (newContent: string) => void;
  onClose: () => void;
}

const getPrismLanguage = (fileType: string): string => {
  if (fileType.includes('javascript')) return 'javascript';
  if (fileType.includes('css')) return 'css';
  if (fileType.includes('html') || fileType.includes('xml')) return 'markup';
  return 'clike'; // Общий язык по умолчанию
};

const FileEditor: React.FC<FileEditorProps> = ({ initialContent, language, onSave, onClose }) => {
  const [content, setContent] = useState(initialContent);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSave = () => {
    setIsSubmitting(true);
    onSave(content);
    setIsSubmitting(false);
    onClose();
  };

  const prismLang = getPrismLanguage(language);

  return (
    <div className="flex flex-col h-full">
      <div className="flex-grow bg-gray-800 text-white rounded-md overflow-auto font-mono text-sm">
        <Editor
          value={content}
          onValueChange={code => setContent(code)}
          highlight={code => highlight(code, languages[prismLang] || languages.clike, prismLang)}
          padding={16}
          style={{
            fontFamily: '"Fira Code", "Fira Mono", monospace',
            fontSize: 14,
            minHeight: '400px',
          }}
        />
      </div>
      <div className="pt-6 flex justify-end space-x-3">
        <button type="button" onClick={onClose} className="bg-gray-100 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-200 transition-colors">
          Закрыть
        </button>
        <button onClick={handleSave} disabled={isSubmitting} className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-2 px-4 rounded-lg hover:shadow-lg disabled:opacity-50">
          {isSubmitting ? 'Сохранение...' : 'Сохранить изменения'}
        </button>
      </div>
    </div>
  );
};

export default FileEditor;