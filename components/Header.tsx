import React from 'react';
import { User } from '../types';

interface HeaderProps {
    user: User | null;
    onLoginClick: () => void;
    onLogout: () => void;
    notificationsEnabled: boolean;
    onNotificationsToggle: (enabled: boolean) => void;
    onAboutClick: () => void;
    className?: string;
    style?: React.CSSProperties;
}

const ShieldIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
    <path fillRule="evenodd" d="M12 1.5a5.25 5.25 0 00-5.25 5.25v3a3 3 0 00-3 3v6.75a3 3 0 003 3h10.5a3 3 0 003-3v-6.75a3 3 0 00-3-3v-3c0-2.9-2.35-5.25-5.25-5.25zm3.75 8.25v-3a3.75 3.75 0 10-7.5 0v3h7.5z" clipRule="evenodd" />
  </svg>
);

const UserIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path fillRule="evenodd" d="M18.685 19.097A9.723 9.723 0 0 0 21.75 12c0-5.385-4.365-9.75-9.75-9.75S2.25 6.615 2.25 12a9.723 9.723 0 0 0 3.065 7.097A9.716 9.716 0 0 0 12 21.75a9.716 9.716 0 0 0 6.685-2.653Zm-12.54-1.285A7.486 7.486 0 0 1 12 15a7.486 7.486 0 0 1 5.855 2.812A8.224 8.224 0 0 1 12 20.25a8.224 8.224 0 0 1-5.855-2.438Z" clipRule="evenodd" />
    </svg>
);

const QuestionMarkIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9 5.25h.008v.008H12v-.008Z" />
    </svg>
);
  
export const Header: React.FC<HeaderProps> = ({ user, onLoginClick, onLogout, notificationsEnabled, onNotificationsToggle, onAboutClick, className, style }) => {
  return (
    <header className={`flex justify-between items-center p-4 pr-8 ${className}`} style={style}>
      <div className="flex items-center gap-3 glitch-wrapper">
        <ShieldIcon className="w-8 h-8 text-primary drop-shadow-glow-primary" />
        <h1 className="text-3xl font-bold font-orbitron tracking-wider glitch" data-text="InfoClear">
          InfoClear
        </h1>
      </div>

      <div className="flex items-center gap-6">
         <button 
            onClick={onAboutClick} 
            className="text-gray-400 hover:text-primary transition-colors drop-shadow-glow-primary"
            title="Learn more about InfoClear"
        >
            <QuestionMarkIcon className="w-7 h-7" />
        </button>
        {user ? (
            <div className="flex items-center gap-4 prism-panel">
              <div className="prism-panel-content p-2 flex items-center gap-4">
                <div className="flex items-center gap-2 text-gray-300" title={`Logged in as ${user.username}`}>
                    <UserIcon className="w-6 h-6" />
                    <span className="font-semibold">{user.username}</span>
                </div>
                <div className="h-6 w-px bg-cyan-500/30"></div>
                <div className="flex items-center gap-2" title="Enable/Disable desktop notifications for high-risk content">
                    <label 
                        htmlFor="notifications-toggle" 
                        className="text-sm font-medium text-gray-300 cursor-pointer select-none" 
                    >
                        Alerts
                    </label>
                    <div className="relative inline-block w-10 align-middle select-none transition duration-200 ease-in">
                        <input
                            type="checkbox"
                            id="notifications-toggle"
                            checked={notificationsEnabled}
                            onChange={(e) => onNotificationsToggle(e.target.checked)}
                            className="toggle-checkbox absolute block w-6 h-6 rounded-full bg-white border-4 appearance-none cursor-pointer"
                        />
                         <label htmlFor="notifications-toggle" className="toggle-label block overflow-hidden h-6 rounded-full bg-gray-600 cursor-pointer"></label>
                    </div>
                </div>
                <button 
                    onClick={onLogout}
                    className="bg-red-600/50 text-white font-bold py-2 px-4 rounded-md hover:bg-red-600 transition-colors border border-red-500/50"
                    title="Log out"
                >
                    Logout
                </button>
              </div>
            </div>
        ) : (
            <button 
                onClick={onLoginClick}
                className="font-bold py-2 px-6 btn-primary"
                title="Login or Sign Up"
            >
                Login
            </button>
        )}
      </div>
      <style>{`
        .toggle-checkbox {
            --color-primary: #00D1FF;
            transition: all 0.2s ease-in-out;
            border-color: #4A5568;
            left: 0;
        }
        .toggle-checkbox:checked {
            right: 0;
            left: auto;
            border-color: var(--color-primary);
        }
        .toggle-checkbox:checked + .toggle-label {
            background-color: var(--color-primary);
        }
      `}</style>
    </header>
  );
};