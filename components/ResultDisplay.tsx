import React, { useEffect, useState } from 'react';
import { AnalysisResult, Verdict, AnalysisType } from '../types';

const getVerdictStyles = (verdict: Verdict) => {
  switch (verdict) {
    case 'Authentic':
    case 'Largely Authentic':
    case 'Consistent Narrative':
      return {
        gradient: 'from-green-500/80 to-cyan-500/80',
        accent: 'text-green-400',
        progressFill: 'stroke-green-400',
        glow: 'shadow-[0_0_25px_rgba(74,222,128,0.6)]'
      };
    case 'Potentially Misleading':
    case 'Mixed Signals':
      return {
        gradient: 'from-yellow-500/80 to-orange-500/80',
        accent: 'text-yellow-400',
        progressFill: 'stroke-yellow-400',
        glow: 'shadow-[0_0_25px_rgba(250,204,21,0.6)]'
      };
    case 'High Risk':
    case 'Coordinated Misinformation':
      return {
        gradient: 'from-red-500/80 to-secondary/80',
        accent: 'text-red-400',
        progressFill: 'stroke-red-400',
        glow: 'shadow-[0_0_25px_rgba(248,113,113,0.6)]'
      };
    default: // Uncertain
      return {
        gradient: 'from-gray-500/80 to-slate-500/80',
        accent: 'text-gray-400',
        progressFill: 'stroke-gray-400',
        glow: 'shadow-[0_0_25px_rgba(156,163,175,0.6)]'
      };
  }
};

const RadialProgress: React.FC<{ confidence: number, styles: any }> = ({ confidence, styles }) => {
    const [progress, setProgress] = useState(0);
    const radius = 90;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (progress / 100) * circumference;

    useEffect(() => {
        const animation = requestAnimationFrame(() => setProgress(confidence));
        return () => cancelAnimationFrame(animation);
    }, [confidence]);

    return (
        <div className="relative w-52 h-52">
            <svg className="w-full h-full" viewBox="0 0 200 200">
                <circle className="stroke-primary/10" strokeWidth="10" fill="transparent" r={radius} cx="100" cy="100" />
                <circle
                    className={`${styles.progressFill} transition-all duration-1000 ease-out drop-shadow-glow-primary`}
                    strokeWidth="10"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    strokeLinecap="round"
                    fill="transparent"
                    r={radius}
                    cx="100"
                    cy="100"
                    transform="rotate(-90 100 100)"
                />
            </svg>
            <div className={`absolute inset-0 flex flex-col items-center justify-center font-orbitron ${styles.accent}`}>
                <span className="text-5xl font-bold">{confidence}</span>
                <span className="text-lg">%</span>
            </div>
        </div>
    );
}

const WarningIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126ZM12 15.75h.007v.008H12v-.008Z" />
    </svg>
);

const RedFlagsDisplay: React.FC<{ flags: { type: string; description: string }[] }> = ({ flags }) => {
    if (!flags || flags.length === 0) return null;

    return (
        // FIX: Cast style object to React.CSSProperties to allow CSS custom properties.
        <div className="prism-panel" style={{ '--gradient-primary': 'linear-gradient(90deg, #f87171 0%, #f59e0b 100%)' } as React.CSSProperties}>
            <div className="prism-panel-content p-4 bg-red-900/30 text-red-200">
                <div className="flex items-center gap-3 mb-3">
                    <WarningIcon className="w-8 h-8 text-red-400" />
                    <h3 className="text-2xl font-bold font-orbitron text-red-300">Security Red Flags Detected</h3>
                </div>
                <ul className="space-y-3 font-mono">
                    {flags.map((flag, index) => (
                        <li key={index} className="p-3 bg-black/30 border-l-4 border-red-400 rounded-r-md">
                            <p className="font-bold text-red-300">{flag.type}</p>
                            <p className="text-sm text-red-200 mt-1">{flag.description}</p>
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
};

const SingleResult: React.FC<{ result: AnalysisResult, title?: string }> = ({ result, title = "Analysis Result" }) => {
    const styles = getVerdictStyles(result.verdict);
    const hasRedFlags = result.redFlags && result.redFlags.length > 0;
    
    return (
         <div className={`prism-panel transition-all duration-500 animate-fade-in ${styles.glow}`}>
            <div className="prism-panel-content p-6">
                <h2 className="text-2xl font-orbitron font-bold text-gray-200 mb-4">{title}</h2>
                
                <RedFlagsDisplay flags={result.redFlags || []} />

                <div className={`flex flex-col md:flex-row gap-6 ${hasRedFlags ? 'mt-6' : ''}`}>
                    {/* Left Side: Verdict & Confidence */}
                    <div className="md:w-1/3 flex flex-col items-center gap-4 p-4 rounded-md bg-black/30">
                        <RadialProgress confidence={result.confidence} styles={styles} />
                        <div className="text-center">
                            <h3 className={`text-2xl font-orbitron font-bold ${styles.accent}`}>Verdict</h3>
                            <p className={`text-3xl font-bold mt-1 ${styles.accent}`}>{result.verdict}</p>
                        </div>
                    </div>

                    {/* Right Side: Key Points & Explanation */}
                    <div className="md:w-2/3 font-mono">
                        <div>
                            <h3 className="text-xl font-bold font-orbitron text-primary/80 uppercase">Key Findings</h3>
                            <ul className="mt-2 space-y-2 list-none text-gray-300">
                            {result.keyPoints.map((point, index) => (
                                <li key={index} className="flex items-start animate-text-in" style={{animationDelay: `${index * 150}ms`}}><span className="text-primary/80 mr-2">»</span><span>{point}</span></li>
                            ))}
                            </ul>
                        </div>
                        <div className="mt-6">
                            <h3 className="text-xl font-bold font-orbitron text-primary/80 uppercase animate-text-in" style={{animationDelay: `${result.keyPoints.length * 150}ms`}}>Detailed Analysis</h3>
                            <div className="relative mt-2 p-4 rounded-md bg-black/20 overflow-hidden">
                                <div className="absolute inset-0 bg-grid-pattern opacity-5"></div>
                                <p className="relative text-gray-400 whitespace-pre-wrap leading-relaxed animate-text-in" style={{animationDelay: `${(result.keyPoints.length + 1) * 150}ms`}}>{result.explanation}</p>
                            </div>
                        </div>
                        {result.sources && result.sources.length > 0 && (
                            <div className="mt-6">
                                <h3 className="text-xl font-bold font-orbitron text-primary/80 uppercase">Sources</h3>
                                <ul className="mt-2 space-y-2 list-none text-gray-300">
                                    {result.sources.map((source, index) => (
                                        <li key={index} className="truncate flex items-start">
                                            <span className="text-primary/80 mr-2">»</span>
                                            <a href={source.uri} target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:underline" title={source.uri}>
                                                {source.title || source.uri}
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

const IndividualResultCard: React.FC<{ result: AnalysisResult }> = ({ result }) => {
    const styles = getVerdictStyles(result.verdict);
    return (
        <div className={`prism-panel ${styles.glow}`}>
            <div className="prism-panel-content p-4 flex gap-4">
                {result.imagePreview && <img src={result.imagePreview} alt="Analyzed" className="w-24 h-24 object-cover rounded-md"/>}
                <div className="flex-1 font-mono">
                    <p className={`font-bold text-lg ${styles.accent}`}>{result.verdict}</p>
                    <p className="text-sm text-gray-400">Confidence: {result.confidence}%</p>
                    <ul className="text-xs list-none mt-2 text-gray-300">
                        {result.keyPoints.slice(0, 2).map((point, index) => <li key={index} className="flex items-start"><span className="text-primary/80 mr-2">»</span><span>{point}</span></li>)}
                    </ul>
                </div>
            </div>
        </div>
    );
};


export const ResultDisplay: React.FC<{ results: AnalysisResult[], analysisType: AnalysisType }> = ({ results, analysisType }) => {
  if (!results || results.length === 0) return null;

  return (
    <div className="animate-fade-in">
        {analysisType === 'individual' && (
            <div className="space-y-4">
                <div className="flex justify-between items-center">
                    <h2 className="text-2xl font-orbitron font-bold text-gray-200">Individual Analysis Results</h2>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {results.map((result, index) => (
                        <IndividualResultCard key={index} result={result} />
                    ))}
                </div>
            </div>
        )}

        {(analysisType === 'batch' || analysisType === 'comparison') && (
            <SingleResult 
                result={results[0]} 
                title={analysisType === 'comparison' ? 'Comparative Analysis' : 'Analysis Result'}
            />
        )}
      <style>{`
        .bg-grid-pattern {
            background-image:
            linear-gradient(to right, rgba(0, 209, 255, 0.1) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(0, 209, 255, 0.1) 1px, transparent 1px);
            background-size: 20px 20px;
        }
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.5s ease-out forwards;
        }
        @keyframes text-in {
            from { opacity: 0; transform: translate(-10px, 5px); }
            to { opacity: 1; transform: translate(0, 0); }
        }
        .animate-text-in {
            opacity: 0;
            animation: text-in 0.5s ease-out forwards;
        }
      `}</style>
    </div>
  );
};