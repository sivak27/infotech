import React, { useState, useEffect } from 'react';
import { fetchRealtimeNews } from '../services/geminiService';
import { NewsArticle } from '../types';

const NewsLoader: React.FC = () => (
    <div className="space-y-4">
        {[...Array(5)].map((_, i) => (
            <div key={i} className="p-4 bg-black/30 rounded-lg animate-pulse prism-panel">
                <div className="prism-panel-content p-4">
                  <div className="h-4 bg-primary/20 rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-primary/20 rounded w-full"></div>
                  <div className="h-3 bg-primary/20 rounded w-5/6 mt-1"></div>
                  <div className="h-2 bg-primary/20 rounded w-1/4 mt-3"></div>
                </div>
            </div>
        ))}
    </div>
);

const languages = ['English', 'Tamil', 'Telugu', 'Hindi', 'Malayalam'];

export const RealtimeNews: React.FC = () => {
    const [articles, setArticles] = useState<NewsArticle[]>([]);
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedLanguage, setSelectedLanguage] = useState<string>('English');

    useEffect(() => {
        const loadNews = async (language: string) => {
            setIsLoading(true);
            setError(null);
            try {
                const newsArticles = await fetchRealtimeNews(language);
                setArticles(newsArticles);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'Failed to load news feed.');
            } finally {
                setIsLoading(false);
            }
        };

        loadNews(selectedLanguage);
    }, [selectedLanguage]);

    const getButtonClass = (lang: string) => {
        const baseClass = "px-3 py-1 text-sm font-semibold rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-background focus:ring-primary";
        if (lang === selectedLanguage) {
            return `${baseClass} bg-primary/80 text-background border border-primary`;
        }
        return `${baseClass} bg-black/30 text-text-muted hover:bg-primary/20 hover:text-primary border border-primary/20`;
    };


    return (
        <div>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                <div className="glitch-wrapper">
                    <h2 className="text-3xl font-bold font-orbitron text-primary glitch" data-text="Real-Time News">Real-Time World News</h2>
                </div>
                <div className="flex flex-wrap gap-2">
                    {languages.map(lang => (
                        <button
                            key={lang}
                            onClick={() => setSelectedLanguage(lang)}
                            className={getButtonClass(lang)}
                        >
                            {lang}
                        </button>
                    ))}
                </div>
            </div>
            
            {isLoading && <NewsLoader />}
            {error && (
                 <div className="p-4 bg-red-900/50 border border-red-700 text-red-300 rounded-lg text-center">
                    <p className="font-bold">Could not load news</p>
                    <p>{error}</p>
                </div>
            )}
            {!isLoading && !error && (
                <div className="space-y-5 max-h-[60vh] overflow-y-auto pr-2 font-mono">
                    {articles.map((article, index) => (
                        <div key={index} className="relative group p-0.5 border-l-4 border-primary transition-all duration-300 hover:border-secondary prism-panel">
                           <div className="prism-panel-content p-4 h-full w-full">
                            <h3 className="text-lg font-bold text-gray-100 transition-colors duration-300 group-hover:text-primary">{article.title}</h3>
                            <p className="text-text-muted mt-1 text-sm">{article.summary}</p>
                            <p className="text-xs text-primary/70 mt-3 font-semibold uppercase tracking-wider">{article.source}</p>
                           </div>
                           <div className="absolute top-0 left-0 h-full w-1 bg-secondary opacity-0 group-hover:opacity-100 transition-opacity duration-500" style={{boxShadow: '0 0 15px var(--color-secondary)'}}></div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};