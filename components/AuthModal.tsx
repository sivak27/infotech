import React, { useState, useEffect } from 'react';

type AuthView = 'login' | 'signup' | 'forgot' | 'reset';

interface AuthModalProps {
    onClose: () => void;
    onLogin: (email: string, password:string) => Promise<void>;
    onSignUp: (username: string, email: string, password: string) => Promise<void>;
    onRequestPasswordReset: (email: string) => Promise<void>;
    onResetPassword: (token: string, newPassword: string) => Promise<void>;
    initialView?: AuthView;
    token?: string;
}

export const AuthModal: React.FC<AuthModalProps> = ({ 
    onClose, 
    onLogin, 
    onSignUp, 
    onRequestPasswordReset,
    onResetPassword,
    initialView = 'login', 
    token = '' 
}) => {
    const [view, setView] = useState<AuthView>(initialView);
    const [username, setUsername] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [successMessage, setSuccessMessage] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    
    useEffect(() => {
        setView(initialView);
    }, [initialView]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setSuccessMessage(null);
        setIsLoading(true);

        try {
            switch (view) {
                case 'login':
                    if (!email.trim() || !password.trim()) throw new Error("Email and password cannot be empty.");
                    await onLogin(email, password);
                    onClose();
                    break;
                case 'signup':
                    if (!username.trim() || !email.trim() || !password.trim()) throw new Error("All fields are required.");
                    if (password !== confirmPassword) throw new Error("Passwords do not match.");
                    await onSignUp(username, email, password);
                    onClose();
                    break;
                case 'forgot':
                    if (!email.trim()) throw new Error("Please enter your email address.");
                    await onRequestPasswordReset(email);
                    setSuccessMessage("If an account with that email exists, a reset link has been sent.");
                    break;
                case 'reset':
                    if (!password.trim()) throw new Error("Password cannot be empty.");
                    if (password !== confirmPassword) throw new Error("Passwords do not match.");
                    await onResetPassword(token, password);
                    onClose();
                    break;
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An unexpected error occurred.');
        } finally {
            setIsLoading(false);
        }
    };
    
    const switchView = (newView: AuthView) => {
        setView(newView);
        setError(null);
        setSuccessMessage(null);
        setPassword('');
        setConfirmPassword('');
        if (newView !== 'signup') {
            setUsername('');
        }
    }

    const inputClasses = "mt-1 w-full p-3 rounded-md text-gray-200 font-mono input-futuristic";

    const renderContent = () => {
        if (view === 'forgot') {
            return (
                <>
                    <h2 className="text-3xl font-bold font-orbitron text-center text-gray-200">Reset Password</h2>
                    <p className="text-center text-gray-400 mt-2 text-sm">Enter your email to receive a reset link.</p>
                    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-text-muted">Email Address</label>
                            <input
                                id="email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className={inputClasses}
                                required
                            />
                        </div>
                        {successMessage && <p className="text-sm text-green-400 bg-green-900/50 p-2 rounded-md text-center">{successMessage}</p>}
                        {error && <p className="text-sm text-red-400 bg-red-900/50 p-2 rounded-md text-center">{error}</p>}

                        <button type="submit" disabled={isLoading || !!successMessage} className="w-full font-bold py-3 px-4 rounded-md disabled:opacity-50 btn-primary">
                            {isLoading ? 'Processing...' : 'Send Reset Link'}
                        </button>
                    </form>
                    <p className="mt-6 text-center text-sm text-gray-400">
                        Remember your password?{' '}
                        <button onClick={() => switchView('login')} className="font-semibold text-primary hover:underline">
                            Login
                        </button>
                    </p>
                </>
            )
        }
        
        if (view === 'reset') {
             return (
                <>
                    <h2 className="text-3xl font-bold font-orbitron text-center text-gray-200">Set New Password</h2>
                    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                       <div>
                            <label htmlFor="password"className="block text-sm font-medium text-text-muted">New Password</label>
                            <input
                                id="password"
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className={inputClasses}
                                required
                            />
                        </div>
                        <div>
                            <label htmlFor="confirmPassword"className="block text-sm font-medium text-text-muted">Confirm New Password</label>
                            <input
                                id="confirmPassword"
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                className={inputClasses}
                                required
                            />
                        </div>
                        {error && <p className="text-sm text-red-400 bg-red-900/50 p-2 rounded-md text-center">{error}</p>}
                        <button type="submit" disabled={isLoading} className="w-full font-bold py-3 px-4 rounded-md disabled:opacity-50 btn-primary">
                            {isLoading ? 'Saving...' : 'Set New Password'}
                        </button>
                    </form>
                </>
            )
        }

        return (
            <>
                <h2 className="text-3xl font-bold font-orbitron text-center text-gray-200">{view === 'login' ? 'Login' : 'Sign Up'}</h2>
                <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                    {view === 'login' && (
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-text-muted">Email Address</label>
                            <input
                                id="email"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className={inputClasses}
                                required
                            />
                        </div>
                    )}

                    {view === 'signup' && (
                        <>
                            <div>
                                <label htmlFor="username" className="block text-sm font-medium text-text-muted">Username</label>
                                <input
                                    id="username"
                                    type="text"
                                    value={username}
                                    onChange={(e) => setUsername(e.target.value)}
                                    className={inputClasses}
                                    required
                                />
                            </div>
                            <div>
                                <label htmlFor="email" className="block text-sm font-medium text-text-muted">Email Address</label>
                                <input
                                    id="email"
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className={inputClasses}
                                    required
                                />
                            </div>
                        </>
                    )}

                    <div>
                        <label htmlFor="password"className="block text-sm font-medium text-text-muted">Password</label>
                        <input
                            id="password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className={inputClasses}
                            required
                        />
                         {view === 'login' && (
                            <div className="text-right mt-1">
                                <button type="button" onClick={() => switchView('forgot')} className="text-xs font-medium text-primary hover:underline">
                                    Forgot Password?
                                </button>
                            </div>
                         )}
                    </div>
                    {view === 'signup' && (
                         <>
                            <div>
                                <label htmlFor="confirmPassword"className="block text-sm font-medium text-text-muted">Confirm Password</label>
                                <input
                                    id="confirmPassword"
                                    type="password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    className={inputClasses}
                                    required
                                />
                            </div>
                        </>
                    )}

                    {error && <p className="text-sm text-red-400 bg-red-900/50 p-2 rounded-md text-center">{error}</p>}

                    <button type="submit" disabled={isLoading} className="w-full font-bold py-3 px-4 rounded-md disabled:opacity-50 btn-primary">
                        {isLoading ? 'Processing...' : (view === 'login' ? 'Login' : 'Create Account')}
                    </button>
                </form>

                <p className="mt-6 text-center text-sm text-gray-400">
                    {view === 'login' ? "Don't have an account?" : "Already have an account?"}{' '}
                    <button onClick={() => switchView(view === 'login' ? 'signup' : 'login')} className="font-semibold text-primary hover:underline">
                        {view === 'login' ? 'Sign Up' : 'Login'}
                    </button>
                </p>
            </>
        )
    }

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in-fast">
            <div className="prism-panel w-full max-w-md m-4 relative">
                 <div className="prism-panel-content p-8">
                    <button onClick={onClose} className="absolute top-3 right-3 text-gray-400 hover:text-white transition-colors">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                    {renderContent()}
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
    )
}
