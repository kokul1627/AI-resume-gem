
import React from 'react';
import { UploadIcon, FileIcon, CloseIcon } from './icons';

interface FileUploadProps {
  id: string;
  label: string;
  onFileChange: (file: File | null) => void;
  acceptedTypes: string;
  file: File | null;
}

const FileUpload: React.FC<FileUploadProps> = ({ id, label, onFileChange, acceptedTypes, file }) => {
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files ? e.target.files[0] : null;
    onFileChange(selectedFile);
  };

  const handleClearFile = (e: React.MouseEvent) => {
    e.stopPropagation();
    onFileChange(null);
    const input = document.getElementById(id) as HTMLInputElement;
    if (input) {
      input.value = '';
    }
  };

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
        {label}
      </label>
      {file ? (
        <div className="flex items-center justify-between p-3 bg-slate-100 dark:bg-slate-700 border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-lg">
          <div className="flex items-center gap-2 overflow-hidden">
            <FileIcon />
            <span className="truncate text-sm font-medium">{file.name}</span>
          </div>
          <button onClick={handleClearFile} className="p-1 rounded-full hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors">
            <CloseIcon />
          </button>
        </div>
      ) : (
        <label
          htmlFor={id}
          className="flex flex-col items-center justify-center w-full h-32 px-4 transition bg-white dark:bg-slate-800 border-2 border-slate-300 dark:border-slate-600 border-dashed rounded-lg cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-700"
        >
          <div className="flex flex-col items-center justify-center pt-5 pb-6">
            <UploadIcon />
            <p className="mb-2 text-sm text-slate-500 dark:text-slate-400">
              <span className="font-semibold">Click to upload</span> or drag and drop
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {acceptedTypes === '.pdf' ? 'PDF (text-based)' : 'TXT or MD'}
            </p>
          </div>
          <input id={id} type="file" className="hidden" onChange={handleFileChange} accept={acceptedTypes} />
        </label>
      )}
    </div>
  );
};

export default FileUpload;
