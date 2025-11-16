import React, { useState } from 'react';
import { TextAnalysisProfile } from '../types';

interface TextInputProps {
  value: string;
  onChange: (value: string) => void;
  onAnalyze: (profile: TextAnalysisProfile) => void;
  onAnalyzeUrl: (url: string) => void;
  isLoading: boolean;
  disabled?: boolean;
}

const AnalyzeIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
      <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
    </svg>
);

const OrDivider: React.FC = () => (
    <div className="flex items-center my-6" aria-hidden="true">
        <div className="flex-grow h-px bg-gradient-to-r from-transparent via-primary/30 to-primary/30"></div>
        <svg width="100" height="20" viewBox="0 0 100 20" className="flex-shrink-0 mx-2">
            <path d="M 0 10 L 30 10" stroke="var(--color-primary)" strokeOpacity="0.3" strokeWidth="1"/>
            <circle cx="35" cy="10" r="2" fill="var(--color-primary)" fillOpacity="0.3"/>
            <path d="M 70 10 L 100 10" stroke="var(--color-primary)" strokeOpacity="0.3" strokeWidth="1"/>
            <circle cx="65" cy="10" r="2" fill="var(--color-primary)" fillOpacity="0.3"/>
            <text x="50" y="14" textAnchor="middle" fill="var(--color-primary)" fillOpacity="0.8" fontSize="12" className="font-semibold uppercase tracking-widest">or</text>
        </svg>
        <div className="flex-grow h-px bg-gradient-to-l from-transparent via-primary/30 to-primary/30"></div>
    </div>
);


export const TextInput: React.FC<TextInputProps> = ({ value, onChange, onAnalyze, onAnalyzeUrl, isLoading, disabled = false }) => {
  const [profile, setProfile] = useState<TextAnalysisProfile>('standard');
  const [url, setUrl] = useState<string>('');
  const [urlError, setUrlError] = useState<string | null>(null);

  const profileDescriptions: Record<TextAnalysisProfile, string> = {
    quick: "Fastest analysis using Gemini Flash Lite. Good for a first pass.",
    standard: "Balanced and detailed analysis using Gemini Pro.",
    deep: "Most comprehensive analysis using Gemini Pro with max thinking budget for complex topics.",
    web: "Analyzes using real-time Google Search results for up-to-date information."
  };

  const validateUrl = (urlString: string): string | null => {
    const trimmedUrl = urlString.trim();
    if (!trimmedUrl) {
      return null; // Don't show an error for an empty field until submission
    }

    // Basic format checks
    if (trimmedUrl.includes(' ')) {
      return "Invalid format. URLs cannot contain spaces.";
    }
    if (!/^(https?|ftp):\/\//i.test(trimmedUrl)) {
      if (/^([a-z0-9]+(-[a-z0-9]+)*\.)+[a-z]{2,}/i.test(trimmedUrl)) {
        return "Missing protocol. Try adding 'https://' to the beginning.";
      }
    }

    let urlObject: URL;
    try {
      urlObject = new URL(trimmedUrl);
      if (!/\.[a-z]{2,}$/i.test(urlObject.hostname)) {
        return "Invalid domain. A URL should end with something like '.com' or '.org'.";
      }
    } catch (e) {
      return "Invalid URL format. Please check for typos or missing parts.";
    }

    // Phishing indicator checks
    const ipRegex = /^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/;
    if (ipRegex.test(urlObject.hostname)) {
      return "Warning: This URL uses an IP address instead of a domain name, which can be a sign of a phishing attempt. Proceed with caution.";
    }

    const subdomainCount = urlObject.hostname.split('.').length;
    if (subdomainCount > 4) { // e.g., subdomain1.subdomain2.domain.com has 4 parts
      return "Warning: This URL has an unusually high number of subdomains, a technique sometimes used for phishing. Please verify the main domain carefully.";
    }

    if (trimmedUrl.length > 200) {
      return "Warning: This is an extremely long URL. Malicious sites sometimes use long URLs to hide the true domain. Please inspect it carefully.";
    }

    return null; // URL is valid and passes phishing checks
  };

  const handleUrlAnalysisClick = () => {
    const validationError = validateUrl(url);
    if (validationError) {
      setUrlError(validationError);
      return;
    }
    if (!url.trim()) {
        setUrlError("Please enter a URL to analyze.");
        return;
    }
    setUrlError(null);
    onAnalyzeUrl(url);
  };
  
  return (
    <div className="flex flex-col h-full font-mono">
        <div className="flex flex-col sm:flex-row gap-4">
            <div className='flex-grow'>
                <label htmlFor="text-input" className="mb-2 font-semibold text-primary/80 block uppercase tracking-wider text-sm">
                    Paste Text to Analyze:
                </label>
                <textarea
                    id="text-input"
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder=">> Enter text here..."
                    className="w-full p-4 rounded-md transition-all text-gray-200 resize-none min-h-[150px] sm:min-h-[120px] font-mono input-futuristic"
                    disabled={isLoading || disabled}
                />
            </div>
            <div className='sm:max-w-[200px] w-full'>
                <label htmlFor="analysis-profile" className="mb-2 font-semibold text-primary/80 block uppercase tracking-wider text-sm">
                    Analysis Profile:
                </label>
                <select 
                    id="analysis-profile"
                    value={profile}
                    onChange={(e) => setProfile(e.target.value as TextAnalysisProfile)}
                    disabled={isLoading || disabled}
                    className="w-full p-3 rounded-md transition-colors text-gray-200 font-mono input-futuristic"
                >
                    <option value="quick">Quick</option>
                    <option value="standard">Standard</option>
                    <option value="deep">Deep</option>
                    <option value="web">Web</option>
                </select>
                <p className="text-xs text-text-muted mt-2">
                    {profileDescriptions[profile]}
                </p>
            </div>
        </div>
      
      <button
        onClick={() => onAnalyze(profile)}
        disabled={isLoading || !value || disabled}
        className="mt-4 w-full flex items-center justify-center gap-2 font-bold py-3 px-4 disabled:opacity-50 disabled:cursor-not-allowed btn-primary"
      >
        <AnalyzeIcon className="w-5 h-5" />
        {isLoading ? 'ANALYZING...' : 'ANALYZE TEXT'}
      </button>

      <OrDivider />

      <div className="flex flex-col sm:flex-row gap-4 items-end">
        <div className='flex-grow'>
            <label htmlFor="url-input" className="mb-2 font-semibold text-primary/80 block uppercase tracking-wider text-sm">
                Analyze from URL:
            </label>
            <input
                id="url-input"
                type="url"
                value={url}
                onChange={(e) => {
                    setUrl(e.target.value);
                    if (urlError) setUrlError(null);
                }}
                placeholder="https://example.com/news-article"
                className={`w-full p-3 rounded-md transition-colors text-gray-200 font-mono input-futuristic ${urlError ? 'border-red-500' : ''}`}
                disabled={isLoading || disabled}
            />
            {urlError && <p className="text-sm text-red-400 mt-2 font-sans">{urlError}</p>}
        </div>
        <button
            onClick={handleUrlAnalysisClick}
            disabled={isLoading || !url || disabled}
            className="sm:w-auto w-full flex items-center justify-center gap-2 font-bold py-3 px-4 disabled:opacity-50 disabled:cursor-not-allowed btn-primary"
            style={{borderColor: 'var(--color-secondary)', color: 'var(--color-secondary)'}}
        >
            <AnalyzeIcon className="w-5 h-5" />
            {isLoading ? 'ANALYZING...' : 'ANALYZE URL'}
        </button>
      </div>
    </div>
  );
};