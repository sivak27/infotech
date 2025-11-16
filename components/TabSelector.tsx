import React from 'react';
import { AnalysisMode } from '../types';

interface TabSelectorProps {
  selectedMode: AnalysisMode;
  onSelectMode: (mode: AnalysisMode) => void;
  className?: string;
  style?: React.CSSProperties;
}

const TextIcon = () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-7 h-7"><path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25H12" /></svg>;
const ImageIcon = () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-7 h-7"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 15.75l5.159-5.159a2.25 2.25 0 013.182 0l5.159 5.159m-1.5-1.5l1.409-1.409a2.25 2.25 0 013.182 0l2.909 2.909m-18 3.75h16.5a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5H3.75A1.5 1.5 0 002.25 6v12a1.5 1.5 0 001.5 1.5zm10.5-11.25h.008v.008h-.008V8.25zm.375 0a.375.375 0 11-.75 0 .375.375 0 01.75 0z" /></svg>;
const NewsIcon = () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-7 h-7"><path strokeLinecap="round" strokeLinejoin="round" d="M12 7.5h1.5m-1.5 3h1.5m-7.5 3h7.5m-7.5 3h7.5m3-9h3.375c.621 0 1.125.504 1.125 1.125V18a2.25 2.25 0 01-2.25 2.25M16.5 7.5V18a2.25 2.25 0 002.25 2.25M16.5 7.5V4.875c0-.621-.504-1.125-1.125-1.125H4.125C3.504 3.75 3 4.254 3 4.875V18a2.25 2.25 0 002.25 2.25h13.5M6 7.5h3v3H6v-3z" /></svg>;
const ChatIcon = () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-7 h-7"><path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H8.25m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0H12m4.125 0a.375.375 0 11-.75 0 .375.375 0 01.75 0zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.76 9.76 0 01-2.53-.388A.75.75 0 019 19.125l.372-1.875a.375.375 0 00-.49-.406a.75.75 0 01-.5-1.243l.25-1a.375.375 0 00-.49-.406a.75.75 0 01-.5-1.243l.25-1a.375.375 0 00-.49-.406a.75.75 0 01-.5-1.243l.25-1a.375.375 0 00-.49-.406a.75.75 0 01-.5-1.243l.25-1a.375.375 0 00-.49-.406A.75.75 0 019 5.875l.372-1.875a.375.375 0 00-.49-.406A.75.75 0 018 2.375a9.76 9.76 0 01-2.53.388A.75.75 0 016 3.125l.372 1.875a.375.375 0 00.49.406.75.75 0 01.5 1.243l-.25 1a.375.375 0 00.49.406.75.75 0 01.5 1.243l-.25 1a.375.375 0 00.49.406.75.75 0 01.5 1.243l-.25 1a.375.375 0 00.49.406.75.75 0 01.5 1.243l-.25 1a.375.375 0 00.49.406.75.75 0 01.5 1.243l-.25 1a.375.375 0 00.49.406A.75.75 0 0112 21.625a9.76 9.76 0 012.53.388.75.75 0 01.44-.25l.372-1.875a.375.375 0 00-.49-.406.75.75 0 01-.5-1.243l.25-1a.375.375 0 00.49-.406.75.75 0 01.5-1.243l.25-1a.375.375 0 00.49-.406.75.75 0 01.5-1.243l.25-1a.375.375 0 00.49-.406.75.75 0 01.5-1.243l.25-1a.375.375 0 00.49-.406.75.75 0 01.5-1.243l.25-1a.375.375 0 00.49-.406A.75.75 0 0115 3.125l.372 1.875a.375.375 0 00.49.406.75.75 0 01.5 1.243l-.25 1a.375.375 0 00.49.406.75.75 0 01.5 1.243l-.25 1a.375.375 0 00.49.406.75.75 0 01.5 1.243l-.25 1a.375.375 0 00.49.406.75.75 0 01.5 1.243l-.25 1a.375.375 0 00.49.406.75.75 0 01.5 1.243l-.25 1a.375.375 0 00.49.406A.75.75 0 0121 12z" /></svg>;
const HistoryIcon = () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-7 h-7"><path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 0 0 6 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 0 1 6 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 0 1 6-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0 0 18 18a8.967 8.967 0 0 0-6 2.292m0-14.25v14.25" /></svg>

export const TabSelector: React.FC<TabSelectorProps> = ({ selectedMode, onSelectMode, className, style }) => {
  const tabs: { mode: AnalysisMode; label: string, icon: React.ReactNode }[] = [
    { mode: 'text', label: 'Text', icon: <TextIcon /> },
    { mode: 'image', label: 'Image', icon: <ImageIcon /> },
    { mode: 'news', label: 'News Feed', icon: <NewsIcon /> },
    { mode: 'chat', label: 'AI Chat', icon: <ChatIcon /> },
    { mode: 'history', label: 'History', icon: <HistoryIcon /> },
  ];

  return (
    <nav className={`flex flex-col items-center gap-4 py-8 px-4 bg-black/20 backdrop-blur-sm ${className}`} style={style}>
      {tabs.map((tab) => {
        const isSelected = tab.mode === selectedMode;
        return (
          <button
            key={tab.mode}
            className="relative w-[80px] h-[90px] flex flex-col items-center justify-center cursor-pointer transition-all duration-300 group focus:outline-none"
            onClick={() => onSelectMode(tab.mode)}
            title={tab.label}
          >
            <div className={`tab-bg ${isSelected ? 'active' : ''}`}></div>
            <div className={`transition-all duration-300 ${isSelected ? 'drop-shadow-glow-primary' : 'text-text-muted group-hover:text-primary'}`}>
                {tab.icon}
            </div>
            <span className={`mt-1 text-xs font-bold transition-all ${isSelected ? 'text-primary' : 'text-text-muted group-hover:text-primary'}`}>{tab.label.split(' ')[0]}</span>
          </button>
        );
      })}
      <style>{`
        .tab-bg {
          position: absolute;
          inset: 0;
          clip-path: polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%);
          background-color: rgba(0, 209, 255, 0.05);
          transition: all 0.3s ease;
          transform: scale(0.95);
        }
        .group:hover .tab-bg {
          background-color: rgba(0, 209, 255, 0.1);
          transform: scale(1);
        }
        .tab-bg.active {
          background-image: var(--gradient-primary);
          opacity: 0.8;
          transform: scale(1);
        }
        .tab-bg::before {
          content: '';
          position: absolute;
          inset: -1px;
          clip-path: polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%);
          background-image: var(--gradient-primary);
          z-index: -1;
          opacity: 0;
          transition: opacity 0.3s ease;
        }
        .tab-bg.active::before {
          animation: flow-border 4s linear infinite;
          opacity: 1;
        }
        @keyframes flow-border {
            0% { background-position: 0% 50% }
            50% { background-position: 100% 50% }
            100% { background-position: 0% 50% }
        }
      `}</style>
    </nav>
  );
};
