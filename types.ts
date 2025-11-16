export type AnalysisMode = 'text' | 'image' | 'news' | 'chat' | 'history';

export type Verdict = 'Authentic' | 'Potentially Misleading' | 'High Risk' | 'Uncertain' | 'Coordinated Misinformation' | 'Consistent Narrative' | 'Mixed Signals' | 'Largely Authentic';

export interface AnalysisResult {
  verdict: Verdict;
  confidence: number;
  keyPoints: string[];
  explanation: string;
  imagePreview?: string; // Optional field to link result to an image
  sources?: { title: string; uri: string; }[];
  redFlags?: { type: string; description: string; }[];
}

export interface ImagePart {
    mimeType: string;
    data: string;
}

export interface User {
    id: string;
    username: string;
    email: string;
    password?: string; // Password is used for signup/login but not stored in component state
}

export interface NewsArticle {
    title: string;
    summary: string;
    source: string;
}

export type AnalysisType = 'batch' | 'individual' | 'comparison' | null;

export interface PasswordResetToken {
    token: string;
    email: string;
    expires: number; // Unix timestamp
}

export interface ChatMessage {
    role: 'user' | 'model';
    content: string;
}

export type TextAnalysisProfile = 'quick' | 'standard' | 'deep' | 'web';

// FIX: Refactored HistoryEntry to be a proper discriminated union.
// This helps TypeScript correctly infer types and avoids errors with object spreads and excess property checks.
export type HistoryEntry =
    | {
        id: string;
        timestamp: string;
        type: 'text';
        input: string;
        result: AnalysisResult;
        profile: TextAnalysisProfile;
    }
    | {
        id: string;
        timestamp: string;
        type: 'url';
        input: string;
        result: AnalysisResult;
        profile: 'web';
    }
    | {
        id: string;
        timestamp: string;
        type: 'image';
        input: { text: string; image: string };
        result: AnalysisResult;
        profile?: undefined;
    }
    | {
        id: string;
        timestamp: string;
        type: 'image-batch';
        input: { text: string; images: string[] };
        result: AnalysisResult;
        profile?: undefined;
    };