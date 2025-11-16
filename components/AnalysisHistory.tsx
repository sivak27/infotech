import React from 'react';
import { HistoryEntry, Verdict } from '../types';

interface AnalysisHistoryProps {
    history: HistoryEntry[];
    onViewDetail: (entry: HistoryEntry) => void;
    onClearHistory: () => void;
}

const getVerdictColor = (verdict: Verdict) => {
  switch (verdict) {
    case 'Authentic':
    case 'Largely Authentic':
    case 'Consistent Narrative':
      return 'bg-green-500/30 text-green-300 border-green-500/50';
    case 'Potentially Misleading':
    case 'Mixed Signals':
      return 'bg-yellow-500/30 text-yellow-300 border-yellow-500/50';
    case 'High Risk':
    case 'Coordinated Misinformation':
      return 'bg-red-500/30 text-red-300 border-red-500/50';
    default:
      return 'bg-gray-500/30 text-gray-300 border-gray-500/50';
  }
};

const getConfidenceBarColor = (confidence: number): string => {
    if (confidence > 75) return 'bg-green-500';
    if (confidence > 40) return 'bg-yellow-500';
    return 'bg-red-500';
};

const getEntryIcon = (type: HistoryEntry['type']) => {
    const className = "w-7 h-7 text-primary/80 flex-shrink-0";
    switch (type) {
        case 'text':
            return <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25H12" /></svg>;
        case 'url':
            return <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244" /></svg>;
        case 'image':
        case 'image-batch':
            return <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" /></svg>;
    }
};

const getEntryTitle = (entry: HistoryEntry) => {
    switch (entry.type) {
        case 'text':
            return `Text: "${entry.input.substring(0, 80)}..."`;
        case 'url':
            return `URL: ${entry.input}`;
        case 'image':
            return `Image Analysis (Context: ${entry.input.text.substring(0, 50) || 'none'}...)`;
        case 'image-batch':
             return `Image Batch (${entry.input.images.length} images)`;
    }
};

export const AnalysisHistory: React.FC<AnalysisHistoryProps> = ({ history, onViewDetail, onClearHistory }) => {
    if (history.length === 0) {
        return (
            <div className="text-center py-10">
                <h3 className="text-2xl font-orbitron text-gray-400">No History</h3>
                <p className="text-gray-500 mt-2">Your past analysis results will appear here.</p>
            </div>
        );
    }
    
    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <div className="glitch-wrapper">
                    <h2 className="text-3xl font-bold font-orbitron text-primary glitch" data-text="Analysis History">Analysis History</h2>
                </div>
                <button onClick={onClearHistory} className="font-bold py-2 px-4 btn-primary text-sm" style={{borderColor: 'var(--color-secondary)', color: 'var(--color-secondary)'}}>
                    Clear All History
                </button>
            </div>
            <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2 font-mono">
                {history.map(entry => (
                    <div 
                        key={entry.id} 
                        onClick={() => onViewDetail(entry)}
                        className="prism-panel cursor-pointer transition-transform duration-200 hover:scale-[1.01]"
                        title="Click to view full details"
                    >
                       <div className="prism-panel-content p-4 flex items-center justify-between gap-4">
                            <div className="flex items-center gap-4 flex-1 truncate">
                                {getEntryIcon(entry.type)}
                                <div className="flex-1 truncate">
                                    <p className="font-semibold text-gray-200 truncate">{getEntryTitle(entry)}</p>
                                    <p className="text-xs text-gray-400">
                                        {new Date(entry.timestamp).toLocaleString()}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-4 flex-shrink-0 w-1/3">
                                <div className="w-full bg-black/30 rounded-full h-2.5">
                                    <div 
                                        className={`h-2.5 rounded-full ${getConfidenceBarColor(entry.result.confidence)}`} 
                                        style={{width: `${entry.result.confidence}%`}}
                                        title={`Confidence: ${entry.result.confidence}%`}
                                    ></div>
                                </div>
                                 <span className={`px-3 py-1 text-xs font-bold rounded-md border text-center min-w-[120px] ${getVerdictColor(entry.result.verdict)}`}>
                                    {entry.result.verdict}
                                </span>
                            </div>
                       </div>
                    </div>
                ))}
            </div>
        </div>
    );
};