import React from 'react';

interface ErrorAlertProps {
    message: string;
    onDismiss: () => void;
}

const CloseIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className}>
        <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
    </svg>
);

export const ErrorAlert: React.FC<ErrorAlertProps> = ({ message, onDismiss }) => {
    return (
        // FIX: Cast style object to React.CSSProperties to allow CSS custom properties.
        <div className="mt-6 prism-panel animate-fade-in" style={{'--gradient-primary': 'linear-gradient(90deg, #f00 0%, #ff00c7 100%)'} as React.CSSProperties}>
            <div className="prism-panel-content p-4 bg-red-900/50 text-red-300 flex items-start justify-between gap-4">
                <div>
                    <p className="font-bold font-orbitron">ERROR</p>
                    <p className="text-sm font-mono">{message}</p>
                </div>
                <button 
                    onClick={onDismiss} 
                    className="p-1 rounded-full hover:bg-red-800/50 transition-colors flex-shrink-0"
                    aria-label="Dismiss error"
                >
                    <CloseIcon className="w-5 h-5" />
                </button>
            </div>
            <style>{`
                @keyframes fade-in {
                from { opacity: 0; transform: translateY(-10px); }
                to { opacity: 1; transform: translateY(0); }
                }
                .animate-fade-in {
                animation: fade-in 0.3s ease-out forwards;
                }
            `}</style>
        </div>
    );
};
