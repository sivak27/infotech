import React from 'react';
import { HistoryEntry } from '../types';
import { ResultDisplay } from './ResultDisplay';

interface HistoryDetailModalProps {
    entry: HistoryEntry;
    onClose: () => void;
}

const CloseIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className}>
        <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
    </svg>
);

const renderInput = (entry: HistoryEntry) => {
    switch (entry.type) {
        case 'text':
        case 'url':
            return <p className="text-gray-300 bg-black/30 p-3 rounded-md font-mono text-sm whitespace-pre-wrap">{entry.input}</p>;
        case 'image':
            return (
                <div className="flex gap-4">
                    <img src={entry.input.image} alt="Analyzed input" className="w-32 h-32 object-cover rounded-md" />
                    <p className="text-gray-300 bg-black/30 p-3 rounded-md font-mono text-sm flex-1">{entry.input.text || 'No text context provided.'}</p>
                </div>
            );
        case 'image-batch':
             return (
                <div>
                    <div className="grid grid-cols-4 gap-2 mb-2">
                        {entry.input.images.map((img, i) => (
                             <img key={i} src={img} alt={`Analyzed input ${i+1}`} className="w-full h-24 object-cover rounded-md" />
                        ))}
                    </div>
                    <p className="text-gray-300 bg-black/30 p-3 rounded-md font-mono text-sm">{entry.input.text || 'No text context provided.'}</p>
                </div>
            )
    }
};

export const HistoryDetailModal: React.FC<HistoryDetailModalProps> = ({ entry, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in-fast">
        <div className="prism-panel w-full max-w-4xl m-4 relative max-h-[90vh] flex flex-col">
            <div className="prism-panel-content flex flex-col max-h-[90vh]">
                 <div className="p-6 border-b border-primary/20 flex justify-between items-center flex-shrink-0">
                    <div>
                        <h2 className="text-3xl font-bold font-orbitron text-primary text-glow-primary">Analysis Detail</h2>
                        <p className="text-sm text-gray-400 font-mono">{new Date(entry.timestamp).toLocaleString()}</p>
                    </div>
                    <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
                        <CloseIcon className="w-6 h-6" />
                    </button>
                </div>

                <div className="p-6 overflow-y-auto space-y-6">
                    <section>
                        <h3 className="text-xl font-bold font-orbitron text-primary/80 uppercase mb-2">Original Input</h3>
                        {renderInput(entry)}
                    </section>
                     <section>
                        <h3 className="text-xl font-bold font-orbitron text-primary/80 uppercase mb-2">Analysis Result</h3>
                        <ResultDisplay results={[entry.result]} analysisType="batch" />
                    </section>
                </div>
            </div>
        </div>
      <style>{`
        @keyframes fade-in-fast {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .animate-fade-in-fast {
          animation: fade-in-fast 0.2s ease-out forwards;
        }
      `}</style>
    </div>
  );
};
