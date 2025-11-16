import React from 'react';

export const Loader: React.FC = () => {
  return (
    <div className="mt-8 flex flex-col items-center justify-center p-6 bg-transparent">
      <div className="relative w-48 h-48">
        <div className="absolute inset-0 border-2 border-primary/10 rounded-full animate-spin-slow"></div>
        <div className="absolute inset-2 border-t-2 border-t-primary rounded-full animate-spin-medium"></div>
        <div className="absolute inset-4 border-t-2 border-t-secondary rounded-full animate-spin-fast"></div>
        
        {/* Central core */}
        <div className="absolute inset-[40%] bg-primary/10 rounded-full animate-pulse"></div>
        <div className="absolute inset-0 flex items-center justify-center">
            <svg className="w-full h-full" viewBox="0 0 100 100">
                <path id="circlePath" fill="none" d="M 50, 50 m -38, 0 a 38,38 0 1,1 76,0 a 38,38 0 1,1 -76,0"/>
                <text fill="var(--color-primary)" fontSize="6" className="font-mono">
                    <textPath href="#circlePath">
                        <animate attributeName="startOffset" from="0%" to="100%" dur="8s" repeatCount="indefinite" />
                        ...DECRYPTING DATA...ANALYZING PATTERNS...VERIFYING SOURCES...
                    </textPath>
                </text>
            </svg>
        </div>

        <div className="absolute inset-0 flex items-center justify-center">
            <p className="font-orbitron text-lg text-primary text-glow-primary animate-pulse">ANALYZING</p>
        </div>
      </div>
      <p className="text-center text-sm text-text-muted mt-6 animate-pulse font-mono">Connecting to neural interface...</p>
      <style>{`
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes spin-medium {
          from { transform: rotate(360deg); }
          to { transform: rotate(0deg); }
        }
        @keyframes spin-fast {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
        }
        .animate-spin-slow { animation: spin-slow 12s linear infinite; }
        .animate-spin-medium { animation: spin-medium 4s linear infinite; }
        .animate-spin-fast { animation: spin-fast 2s ease-in-out infinite; }
      `}</style>
    </div>
  );
};
