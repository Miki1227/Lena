import React, { useState, useRef } from 'react';
import { Editor } from '@tinymce/tinymce-react';

interface TinyMCEEditorProps {
  initialContent: string;
  onSave: (newContent: string) => void;
  onClose: () => void;
}

const TinyMCEEditor: React.FC<TinyMCEEditorProps> = ({ initialContent, onSave, onClose }) => {
  const editorRef = useRef<any>(null); // Ref для доступа к экземпляру редактора TinyMCE
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSave = () => {
    if (editorRef.current) {
      setIsSubmitting(true);
      onSave(editorRef.current.getContent());
      setIsSubmitting(false);
      onClose();
    }
  };

  return (
    <div className="flex flex-col h-full">
      <Editor
        apiKey={import.meta.env.VITE_TINYMCE_API_KEY}
        onInit={(evt, editor) => (editorRef.current = editor)}
        initialValue={initialContent}
        init={{
          height: 500,
          menubar: true, // Включаем меню
          plugins: [
            'anchor', 'autolink', 'charmap', 'codesample', 'emoticons', 'link', 'lists', 
            'media', 'searchreplace', 'table', 'visualblocks', 'wordcount', 'checklist', 
            'mediaembed', 'casechange', 'formatpainter', 'pageembed', 'powerpaste', 
            'advtable', 'advcode', 'fullscreen', 'preview'
          ],
          toolbar: 
            'undo redo | blocks fontfamily fontsize | ' +
            'bold italic underline strikethrough | ' +
            'link media table | ' +
            'align lineheight | checklist numlist bullist indent outdent | ' +
            'emoticons charmap | removeformat | code fullscreen preview',
          content_style: 'body { font-family:Helvetica,Arial,sans-serif; font-size:14px }'
        }}
      />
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

export default TinyMCEEditor;