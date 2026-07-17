import React, { useCallback, useState } from 'react';
import { UploadCloud, FileText, X } from 'lucide-react';

const UploadCard = ({ onFileSelect, disabled }) => {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [error, setError] = useState('');

  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true);
    else if (e.type === 'dragleave') setDragActive(false);
  }, []);

  const validateFile = (file) => {
    setError('');
    const validTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
    if (!validTypes.includes(file.type)) {
      setError('Invalid file type. Only JPG, PNG, and PDF allowed.');
      return false;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('File is too large. Maximum size is 10MB.');
      return false;
    }
    return true;
  };

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (disabled) return;
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (validateFile(file)) {
        setSelectedFile(file);
        if (onFileSelect) onFileSelect(file);
      }
    }
  }, [disabled, onFileSelect]);

  const handleChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (validateFile(file)) {
        setSelectedFile(file);
        if (onFileSelect) onFileSelect(file);
      }
    }
  };

  const clearFile = () => {
    setSelectedFile(null);
    if (onFileSelect) onFileSelect(null);
  };

  return (
    <div className="w-full">
      {!selectedFile ? (
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-3xl p-8 text-center transition-all duration-200 ${
            dragActive ? 'border-brand-500 bg-brand-50' : 'border-slate-200 bg-slate-50 hover:bg-slate-100 hover:border-slate-300'
          } ${disabled ? 'opacity-50 pointer-events-none' : ''}`}
        >
          <input
            type="file"
            id="prescription-upload"
            className="hidden"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={handleChange}
            disabled={disabled}
          />
          <UploadCloud className={`w-12 h-12 mx-auto mb-4 ${dragActive ? 'text-brand-500' : 'text-slate-400'}`} />
          <h3 className="text-lg font-bold text-slate-900 mb-2">Upload Prescription</h3>
          <p className="text-sm text-slate-500 mb-6">Drag and drop your file here, or click to browse.</p>
          <label
            htmlFor="prescription-upload"
            className="inline-flex cursor-pointer px-6 py-2.5 bg-white border border-slate-200 hover:border-brand-300 hover:text-brand-600 font-semibold rounded-xl transition-all shadow-sm"
          >
            Browse Files
          </label>
          <p className="text-xs text-slate-400 mt-4">Supported formats: PDF, JPG, PNG. Max size: 10MB.</p>
        </div>
      ) : (
        <div className="glass-panel p-6 rounded-3xl flex items-center justify-between border border-brand-100 bg-brand-50/50">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-brand-100 text-brand-600 flex items-center justify-center">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <p className="font-bold text-slate-900 line-clamp-1">{selectedFile.name}</p>
              <p className="text-xs text-slate-500">{(selectedFile.size / (1024 * 1024)).toFixed(2)} MB</p>
            </div>
          </div>
          <button 
            onClick={clearFile}
            disabled={disabled}
            className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      )}
      {error && <p className="text-sm font-semibold text-red-500 mt-3 text-center">{error}</p>}
    </div>
  );
};

export default UploadCard;
