import React from 'react';

const FileViewer = ({ fileUrl, fileType, fileName }) => {
  if (!fileUrl) return null;

  const isPdf = fileType === 'application/pdf' || fileUrl.toLowerCase().endsWith('.pdf');

  return (
    <div className="w-full bg-slate-100 rounded-3xl overflow-hidden border border-slate-200 flex items-center justify-center min-h-[400px]">
      {isPdf ? (
        <iframe
          src={fileUrl}
          title={fileName || 'Prescription PDF'}
          className="w-full h-[600px] border-none"
        />
      ) : (
        <img
          src={fileUrl}
          alt={fileName || 'Prescription Image'}
          className="max-w-full max-h-[600px] object-contain p-4"
        />
      )}
    </div>
  );
};

export default FileViewer;
