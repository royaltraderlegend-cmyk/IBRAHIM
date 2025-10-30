
import React, { useRef } from 'react';
// Fix: Corrected import path for Icons component.
import { UploadIcon } from './Icons.tsx';

interface UploadViewProps {
  onImageUpload: (file: File) => void;
}

const UploadView: React.FC<UploadViewProps> = ({ onImageUpload }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type.startsWith('image/')) {
      onImageUpload(file);
    }
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    const file = event.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      onImageUpload(file);
    }
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="flex flex-col items-center justify-center h-full text-center animate-fade-in" onDrop={handleDrop} onDragOver={handleDragOver}>
      <div 
        className="w-full max-w-lg p-10 border-2 border-dashed border-gray-600 rounded-xl cursor-pointer hover:border-ai-cyan hover:bg-white/5 transition-all duration-300"
        onClick={handleClick}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileChange}
          className="hidden"
          accept="image/*"
        />
        <div className="flex flex-col items-center justify-center space-y-4">
          <UploadIcon className="w-16 h-16 text-gray-500" />
          <h2 className="text-xl font-bold text-white">Upload Chart Image</h2>
          <p className="text-gray-400">Drag & drop or click to upload your OTC market chart.</p>
          <p className="text-xs text-gray-500">Supported formats: PNG, JPG, GIF</p>
        </div>
      </div>
      <div className="mt-8 text-left max-w-lg space-y-2 text-sm text-gray-400">
        <p><strong className="text-ai-cyan">Step 1:</strong> Take a screenshot of your trading chart.</p>
        <p><strong className="text-ai-cyan">Step 2:</strong> Upload the image here to activate the AI analysis.</p>
        <p><strong className="text-ai-cyan">Step 3:</strong> Receive ultra-accurate CALL/PUT signals in seconds.</p>
      </div>
    </div>
  );
};

export default UploadView;
