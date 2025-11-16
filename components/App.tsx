

import React, { useState, useCallback, useEffect } from 'react';
import { Header } from './Header';
import { TabSelector } from './TabSelector';
import { TextInput } from './TextInput';
import { ImageInput } from './ImageInput';
import { ResultDisplay } from './ResultDisplay';
import { Loader } from './Loader';
import { AuthModal } from './AuthModal';
import { AboutModal } from './AboutModal';
import { RealtimeNews } from './RealtimeNews';
import { Chatbot } from './Chatbot';
import { ErrorAlert } from './ErrorAlert';
import { AnalysisHistory } from './AnalysisHistory';
import { HistoryDetailModal } from './HistoryDetailModal';
import { useAuth } from '../hooks/useAuth';
import { analyzeText, analyzeImage, analyzeImageBatch, analyzeUrl } from '../services/geminiService';
import { AnalysisResult, AnalysisMode, ImagePart, AnalysisType, TextAnalysisProfile, HistoryEntry } from '../types';
import { fileToBase64 } from '../utils/fileUtils';
import { ResponsibleAIModal } from './ResponsibleAIModal';

type AuthModalState = {
  isOpen: boolean;
  view?: 'login' | 'signup' | 'forgot' | 'reset';
  token?: string;
}

const NOTIFICATIONS_ENABLED_KEY = 'infoclear_notifications_enabled';
const HISTORY_KEY_PREFIX = 'infoclear_history_';
const RESPONSIBLE_AI_NOTICE_KEY = 'infoclear_accepted_rai_notice';

const LightbulbIcon = () => <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-10 h-10 text-primary drop-shadow-glow-primary flex-shrink-0"><path strokeLinecap="round" strokeLinejoin="round" d="M12 18v-5.25m0 0a6.01 6.01 0 001.5-11.625a6.01 6.01 0 00-1.5 11.625v0zM12 18a.75.75 0 00.75.75h.008a.75.75 0 00.75-.75v-.008a.75.75 0 00-.75-.75H12a.75.75 0 00-.75.75v.008z" /><path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a.75.75 0 01.75-.75h.008a.75.75 0 01.75.75v.008a.75.75 0 01-.75.75H12a.75.75 0 01-.75-.75v-.008zM15 15.75a3 3 0 01-3-3V4.5a3 3 0 013 3v8.25zm-6 0a3 3 0 003-3V4.5a3 3 0 00-3 3v8.25z" /></svg>;

const WelcomeBanner: React.FC<{ onDismiss: () => void, onLearnMore: () => void }> = ({ onDismiss, onLearnMore }) => (
    <div className="p-4 prism-panel">
      <div className="prism-panel-content p-4 flex items-center justify-between gap-6">
        <div className="flex items-center gap-4">
            <LightbulbIcon />
            <div>
                <h3 className="font-bold font-orbitron text-primary text-xl">Welcome to Your Anti-Misinformation HUB</h3>
                <p className="text-sm text-text-muted mt-1">Start by pasting text, a URL, or uploading an image. Choose an analysis profile to tailor the AI's focus and depth.</p>
            </div>
        </div>
        <div className="flex items-center gap-2 flex-shrink-0">
             <button onClick={onLearnMore} className="font-bold text-sm py-2 px-4 rounded-md bg-blue-600 hover:bg-blue-700 text-white transition-colors btn-primary">Learn More</button>
            <button onClick={onDismiss} className="p-1 rounded-full hover:bg-blue-800/50 transition-colors" aria-label="Dismiss banner">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5"><path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" /></svg>
            </button>
        </div>
        </div>
    </div>
);

const App: React.FC = () => {
  const { currentUser, login, signUp, logout, requestPasswordReset, resetPassword } = useAuth();
  const [mode, setMode] = useState<AnalysisMode>('text');
  const [inputText, setInputText] = useState<string>('');
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [analysisResults, setAnalysisResults] = useState<AnalysisResult[] | null>(null);
  const [analysisType, setAnalysisType] = useState<AnalysisType>(null);
  const [error, setError] = useState<string | null>(null);
  const [authModal, setAuthModal] = useState<AuthModalState>({ isOpen: false });
  const [isAboutModalOpen, setIsAboutModalOpen] = useState(false);
  const [showWelcomeBanner, setShowWelcomeBanner] = useState(true);
  
  const [analysisHistory, setAnalysisHistory] = useState<HistoryEntry[]>([]);
  const [selectedHistoryEntry, setSelectedHistoryEntry] = useState<HistoryEntry | null>(null);

  const [notificationsEnabled, setNotificationsEnabled] = useState<boolean>(() => {
    try {
      const storedValue = localStorage.getItem(NOTIFICATIONS_ENABLED_KEY);
      return storedValue !== null ? JSON.parse(storedValue) : true;
    } catch {
      return true;
    }
  });

  const [isAppLoading, setIsAppLoading] = useState(true);
  const [isResponsibleAIModalOpen, setIsResponsibleAIModalOpen] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsAppLoading(false), 1000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    try {
      const hasAccepted = localStorage.getItem(RESPONSIBLE_AI_NOTICE_KEY);
      if (!hasAccepted) {
        setIsResponsibleAIModalOpen(true);
      }
    } catch (e) {
      console.error("Failed to read from localStorage", e);
      setIsResponsibleAIModalOpen(true);
    }
  }, []);

  useEffect(() => {
    if (currentUser) {
        try {
            const storedHistory = localStorage.getItem(`${HISTORY_KEY_PREFIX}${currentUser.id}`);
            if (storedHistory) {
                setAnalysisHistory(JSON.parse(storedHistory));
            } else {
                setAnalysisHistory([]);
            }
        } catch (e) {
            console.error("Failed to load history from localStorage", e);
            setAnalysisHistory([]);
        }
    } else {
        setAnalysisHistory([]);
    }
  }, [currentUser]);

  const saveHistory = (newHistory: HistoryEntry[]) => {
      if (currentUser) {
          localStorage.setItem(`${HISTORY_KEY_PREFIX}${currentUser.id}`, JSON.stringify(newHistory));
          setAnalysisHistory(newHistory);
      }
  };

  const handleAcceptResponsibleAI = () => {
      try {
          localStorage.setItem(RESPONSIBLE_AI_NOTICE_KEY, 'true');
      } catch (e) {
          console.error("Failed to write to localStorage", e);
      }
      setIsResponsibleAIModalOpen(false);
  };

  // FIX: This function was throwing a TypeScript error because of an issue with spreading
  // a generic type constrained by a discriminated union. The fix is to cast the resulting object
  // to HistoryEntry, which is safe here as we are just adding id and timestamp fields.
  const addAnalysisToHistory = <T extends Omit<HistoryEntry, 'id' | 'timestamp'>>(entry: T) => {
    const newEntry = {
      ...entry,
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
    } as HistoryEntry;
    const updatedHistory = [newEntry, ...analysisHistory];
    saveHistory(updatedHistory);
  };
  
  const handleClearHistory = () => {
      if (window.confirm("Are you sure you want to clear your entire analysis history? This action cannot be undone.")) {
          saveHistory([]);
      }
  };

  const handleViewHistoryDetail = (entry: HistoryEntry) => {
      setSelectedHistoryEntry(entry);
  };

  useEffect(() => {
      localStorage.setItem(NOTIFICATIONS_ENABLED_KEY, JSON.stringify(notificationsEnabled));
  }, [notificationsEnabled]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('reset_token');
    if (token) {
        setAuthModal({ isOpen: true, view: 'reset', token });
        window.history.replaceState({}, document.title, window.location.pathname);
    }
  }, []);

  const resetState = () => {
      setAnalysisResults(null);
      setError(null);
      setInputText('');
      setImageFiles([]);
      setImagePreviews([]);
      setAnalysisType(null);
  }

  const handleImageChange = (files: File[]) => {
    if (files.length > 0) {
      setImageFiles(files);
      const previewUrls = files.map(file => URL.createObjectURL(file));
      setImagePreviews(previewUrls);
      setAnalysisResults(null);
      setError(null);
    }
  };

  const handleRemoveImage = (indexToRemove: number) => {
    setImageFiles(prev => prev.filter((_, index) => index !== indexToRemove));
    setImagePreviews(prev => {
        const newPreviews = prev.filter((_, index) => index !== indexToRemove);
        URL.revokeObjectURL(prev[indexToRemove]);
        return newPreviews;
    });
  };

  const handleTextChange = (text: string) => {
    setInputText(text);
    setAnalysisResults(null);
    setError(null);
  };
  
  const handleModeChange = (newMode: AnalysisMode) => {
      setMode(newMode);
      resetState();
  }

  const showNotification = useCallback((title: string, body: string) => {
    if (!('Notification' in window)) {
      console.warn("This browser does not support desktop notification");
      return;
    }

    const doNotify = () => {
        new Notification(title, { body, tag: 'infoclear-alert' });
    }

    if (Notification.permission === 'granted') {
      doNotify();
    } else if (Notification.permission !== 'denied') {
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          doNotify();
        }
      });
    }
  }, []);

  const handleAnalyze = useCallback(async (profile: TextAnalysisProfile) => {
    if (!currentUser) {
        setError("Please log in to use the analysis features.");
        return;
    }
    setIsLoading(true);
    setError(null);
    setAnalysisResults(null);
    setAnalysisType(null);
    setShowWelcomeBanner(false);

    try {
        if (mode === 'text') {
            if (!inputText.trim()) throw new Error('Please enter some text to analyze.');
            const result = await analyzeText(inputText, profile);
            setAnalysisResults([result]);
            setAnalysisType('batch');
            addAnalysisToHistory({ type: 'text', input: inputText, result, profile });
            if (notificationsEnabled && (result.verdict === 'High Risk')) {
                showNotification('High Risk Content Detected!', 'InfoClear analysis concluded with a high-risk verdict.');
            }
        }
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An unknown error occurred during analysis.');
    } finally {
      setIsLoading(false);
    }
  }, [mode, inputText, currentUser, showNotification, notificationsEnabled, addAnalysisToHistory]);

  const handleAnalyzeImage = useCallback(async (analysisType: 'batch' | 'individual', useDeepAnalysis?: boolean) => {
    if (!currentUser) {
      setError("Please log in to use the analysis features.");
      return;
    }
    setIsLoading(true);
    setError(null);
    setAnalysisResults(null);
    setAnalysisType(null);
    setShowWelcomeBanner(false);

    try {
      if (imageFiles.length === 0) throw new Error('Please upload at least one image.');
      
      const imagePartsPromises: Promise<ImagePart>[] = imageFiles.map(async file => ({
          mimeType: file.type,
          data: await fileToBase64(file),
      }));
      const resolvedImageParts = await Promise.all(imagePartsPromises);

      if (analysisType === 'batch') {
          const result = await analyzeImageBatch(resolvedImageParts, inputText, useDeepAnalysis);
          setAnalysisResults([result]);
          setAnalysisType('batch');
          addAnalysisToHistory({ type: 'image-batch', input: { text: inputText, images: imagePreviews }, result });

      } else { // individual
          const resultsPromises = resolvedImageParts.map((part, index) => 
              analyzeImage(part, inputText).then(res => ({...res, imagePreview: imagePreviews[index]}))
          );
          const results = await Promise.all(resultsPromises);
          setAnalysisResults(results);
          setAnalysisType('individual');
          results.forEach((result, index) => {
              addAnalysisToHistory({ type: 'image', input: { text: inputText, image: imagePreviews[index] }, result });
          });
      }
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : 'An error occurred during image analysis.');
    } finally {
      setIsLoading(false);
    }
  }, [imageFiles, inputText, currentUser, imagePreviews, addAnalysisToHistory]);

  const handleAnalyzeUrl = useCallback(async (url: string) => {
    if (!currentUser) {
        setError("Please log in to use the analysis features.");
        return;
    }
    setIsLoading(true);
    setError(null);
    setAnalysisResults(null);
    setAnalysisType(null);
    setShowWelcomeBanner(false);

    try {
        if (!url.trim()) throw new Error('Please enter a URL to analyze.');
        const result = await analyzeUrl(url);
        setAnalysisResults([result]);
        setAnalysisType('batch');
        addAnalysisToHistory({ type: 'url', input: url, result, profile: 'web' });

        if (notificationsEnabled && (result.verdict === 'High Risk')) {
            showNotification('High Risk Content Detected!', 'InfoClear analysis concluded with a high-risk verdict.');
        }
    } catch (err) {
        console.error(err);
        setError(err instanceof Error ? err.message : 'An unknown error occurred during URL analysis.');
    } finally {
        setIsLoading(false);
    }
  }, [currentUser, showNotification, notificationsEnabled, addAnalysisToHistory]);

  const renderCurrentMode = () => {
    const mainContent = (() => {
        switch (mode) {
            case 'news': return <RealtimeNews />;
            case 'chat': return <Chatbot />;
            case 'history': return (
                <AnalysisHistory 
                    history={analysisHistory}
                    onViewDetail={handleViewHistoryDetail}
                    onClearHistory={handleClearHistory}
                />
            );
            case 'text': return (
                <TextInput 
                    value={inputText} 
                    onChange={handleTextChange} 
                    onAnalyze={handleAnalyze} 
                    onAnalyzeUrl={handleAnalyzeUrl}
                    isLoading={isLoading} 
                    disabled={!currentUser} 
                />
            );
            case 'image': return (
                <ImageInput 
                    onImageChange={handleImageChange} 
                    onRemoveImage={handleRemoveImage}
                    imagePreviews={imagePreviews}
                    textValue={inputText}
                    onTextChange={handleTextChange}
                    onAnalyze={handleAnalyzeImage} 
                    isLoading={isLoading} 
                    disabled={!currentUser}
                />
            );
        }
    })();
    
    return (
        <div className="relative prism-panel">
            <div className="prism-panel-content p-6 min-h-[300px]">
                {!currentUser && (mode === 'text' || mode === 'image' || mode === 'chat' || mode === 'history') && (
                    <div className="absolute inset-0 bg-gray-900/80 backdrop-blur-sm flex flex-col items-center justify-center rounded-lg z-20" style={{clipPath: 'polygon(0% 15px, 15px 0%, calc(100% - 15px) 0%, 100% 15px, 100% calc(100% - 15px), calc(100% - 15px) 100%, 15px 100%, 0% calc(100% - 15px))'}}>
                        <p className="text-xl font-bold font-orbitron text-gray-300">Authentication Required</p>
                        <p className="text-gray-400 mt-2">Please log in to access this feature.</p>
                        <button 
                            onClick={() => setAuthModal({ isOpen: true, view: 'login' })}
                            className="mt-4 font-bold py-2 px-6 rounded-md btn-primary"
                        >
                            Login
                        </button>
                    </div>
                )}
                {mainContent}
            </div>
        </div>
    );
  }

  return (
    <div className={`bg-background min-h-screen text-gray-200 relative overflow-hidden ${isAppLoading ? 'app-loading' : ''}`}>
      <div id="background-layers">
        <div className="bg-particles"></div>
        <div className="bg-grid-animated"></div>
      </div>
      
      {isResponsibleAIModalOpen && <ResponsibleAIModal onAccept={handleAcceptResponsibleAI} />}
      {authModal.isOpen && (
          <AuthModal 
              onClose={() => setAuthModal({ isOpen: false })}
              onLogin={login}
              onSignUp={signUp}
              onRequestPasswordReset={requestPasswordReset}
              onResetPassword={resetPassword}
              initialView={authModal.view}
              token={authModal.token}
          />
      )}
      {isAboutModalOpen && <AboutModal onClose={() => setIsAboutModalOpen(false)} />}
      {selectedHistoryEntry && <HistoryDetailModal entry={selectedHistoryEntry} onClose={() => setSelectedHistoryEntry(null)} />}


      <div className="relative z-10 flex h-screen">
        <TabSelector selectedMode={mode} onSelectMode={handleModeChange} className="animate-intro" style={{transitionDelay: '100ms'}} />
        
        <div className="flex-1 flex flex-col overflow-hidden">
            <Header 
              user={currentUser}
              onLoginClick={() => setAuthModal({ isOpen: true, view: 'login' })}
              onLogout={logout}
              notificationsEnabled={notificationsEnabled}
              onNotificationsToggle={setNotificationsEnabled}
              onAboutClick={() => setIsAboutModalOpen(true)}
              className="animate-intro"
              style={{transitionDelay: '200ms'}}
            />
            <main className="flex-1 overflow-y-auto p-8">
                <div className="max-w-6xl mx-auto">
                    {showWelcomeBanner && !analysisResults && (mode === 'text' || mode === 'image') &&
                        <div className="animate-intro" style={{transitionDelay: '300ms'}}>
                            <WelcomeBanner 
                                onDismiss={() => setShowWelcomeBanner(false)} 
                                onLearnMore={() => setIsAboutModalOpen(true)}
                            />
                        </div>
                    }

                    <div className="mt-6 animate-intro" style={{transitionDelay: '400ms'}}>{renderCurrentMode()}</div>

                    {isLoading && <Loader />}
                    
                    {error && (
                        <ErrorAlert message={error} onDismiss={() => setError(null)} />
                    )}
                    
                    {(analysisResults) && !isLoading && mode !== 'chat' && (
                        <div className="mt-8">
                        <ResultDisplay 
                            results={analysisResults!}
                            analysisType={analysisType}
                        />
                        </div>
                    )}
                </div>
            </main>
        </div>
      </div>
    </div>
  );
};

export default App;