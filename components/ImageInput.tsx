import React, { useRef, useState } from 'react';

interface ImageInputProps {
  onImageChange: (files: File[]) => void;
  onRemoveImage: (index: number) => void;
  imagePreviews: string[];
  textValue: string;
  onTextChange: (value: string) => void;
  onAnalyze: (type: 'batch' | 'individual', useDeepAnalysis?: boolean) => void;
  isLoading: boolean;
  disabled?: boolean;
}

const UploadIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5" />
  </svg>
);

const CloseIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className}>
        <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
    </svg>
);


export const ImageInput: React.FC<ImageInputProps> = ({ onImageChange, onRemoveImage, imagePreviews, textValue, onTextChange, onAnalyze, isLoading, disabled = false }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [useDeepAnalysis, setUseDeepAnalysis] = useState(false);


  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onImageChange(Array.from(e.target.files));
    }
  };

  const handleDragEnter = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (!disabled && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        onImageChange(Array.from(e.dataTransfer.files));
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const dropzoneClasses = `relative w-full h-32 flex flex-col justify-center items-center p-4 bg-black/30 border-2 border-dashed rounded-md transition-all duration-300 ease-in-out font-mono ${
    disabled
      ? 'cursor-not-allowed border-primary/20'
      : isDragging
      ? 'border-primary bg-primary/10 scale-105'
      : 'border-primary/30 cursor-pointer hover:border-primary hover:bg-primary/5'
  }`;

  return (
    <div className="flex flex-col gap-4 font-mono">
       <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
            <label
            htmlFor="file-upload"
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            onDragEnter={handleDragEnter}
            onDragLeave={handleDragLeave}
            className={dropzoneClasses}
            >
            <input
                id="file-upload"
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleFileChange}
                disabled={isLoading || disabled}
                multiple
            />
            <div className="text-center text-text-muted pointer-events-none">
                <UploadIcon className="w-8 h-8 mx-auto" />
                <p className="mt-2 text-sm font-semibold">{isDragging ? 'Drop images to scan' : 'Drag & Drop or Click to Upload'}</p>
                <p className="text-xs">Multiple files are supported</p>
            </div>
            </label>
        </div>
        <div>
            <label htmlFor="image-text-input" className="mb-2 font-semibold text-primary/80 block uppercase tracking-wider text-sm">
                Add Text Context (Optional):
            </label>
            <textarea
                id="image-text-input"
                value={textValue}
                onChange={(e) => onTextChange(e.target.value)}
                placeholder=">> Where did these images come from? Is this a real event?"
                className="w-full p-3 rounded-md transition-colors text-gray-200 resize-none h-32 font-mono input-futuristic"
                disabled={isLoading || disabled}
            />
        </div>
      </div>
      
      {imagePreviews.length > 0 && (
        <div className="mt-2">
            <div className="flex justify-between items-center">
                <h3 className="font-semibold text-primary/80 uppercase tracking-wider text-sm">Selected Images ({imagePreviews.length})</h3>
                {imagePreviews.length > 1 && (
                     <div className="flex items-center gap-2 mb-2">
                        <input 
                            type="checkbox" 
                            id="deep-analysis-toggle"
                            checked={useDeepAnalysis}
                            onChange={(e) => setUseDeepAnalysis(e.target.checked)}
                            disabled={isLoading || disabled}
                            className="w-4 h-4 text-primary bg-gray-700 border-primary/30 rounded focus:ring-primary ring-offset-background"
                        />
                        <label htmlFor="deep-analysis-toggle" className="text-sm font-medium text-gray-300">
                            Deep Analysis
                        </label>
                    </div>
                )}
            </div>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3">
            {imagePreviews.map((preview, index) => (
              <div key={index} className="relative group prism-panel overflow-hidden">
                <img src={preview} alt={`Preview ${index + 1}`} className="w-full h-24 object-cover prism-panel-content" />
                <button
                  onClick={() => onRemoveImage(index)}
                  disabled={isLoading || disabled}
                  className="absolute top-1 right-1 bg-red-600/80 text-white rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity disabled:bg-gray-600 disabled:cursor-not-allowed"
                  aria-label="Remove image"
                >
                  <CloseIcon className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="mt-4 flex flex-col sm:flex-row gap-3">
        <button
          onClick={() => onAnalyze('batch', useDeepAnalysis)}
          disabled={isLoading || imagePreviews.length === 0 || disabled}
          className="flex-1 flex items-center justify-center gap-2 font-bold py-3 px-4 disabled:opacity-50 disabled:cursor-not-allowed btn-primary"
        >
          {isLoading ? 'ANALYZING...' : 'ANALYZE ALL TOGETHER'}
        </button>
        <button
          onClick={() => onAnalyze('individual', useDeepAnalysis)}
          disabled={isLoading || imagePreviews.length === 0 || disabled}
          className="flex-1 flex items-center justify-center gap-2 font-bold py-3 px-4 disabled:opacity-50 disabled:cursor-not-allowed btn-primary"
           style={{borderColor: 'var(--color-tertiary)', color: 'var(--color-tertiary)'}}
        >
          {isLoading ? 'ANALYZING...' : 'ANALYZE INDIVIDUALLY'}
        </button>
      </div>
      {imagePreviews.length > 1 && (
        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-text-muted text-center">
            <p className="bg-black/20 p-2 rounded-md border border-primary/10">Use this to find a common theme or coordinated campaign across all images.</p>
            <p className="bg-black/20 p-2 rounded-md border border-tertiary/20">Use this to get a separate, detailed report for each individual image.</p>
        </div>
      )}
    </div>
  );
};