import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, Chat } from '@google/genai';
import { ChatMessage } from '../types';
import { useAuth } from '../hooks/useAuth';

const SendIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className}>
        <path d="M3.105 3.105a1.5 1.5 0 011.995-.24l11.55 6.417a1.5 1.5 0 010 2.446l-11.55 6.417a1.5 1.5 0 01-1.995-2.206l1.756-4.881L3.105 9.31z" />
    </svg>
);

const UserIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path fillRule="evenodd" d="M18.685 19.097A9.723 9.723 0 0 0 21.75 12c0-5.385-4.365-9.75-9.75-9.75S2.25 6.615 2.25 12a9.723 9.723 0 0 0 3.065 7.097A9.716 9.716 0 0 0 12 21.75a9.716 9.716 0 0 0 6.685-2.653Zm-12.54-1.285A7.486 7.486 0 0 1 12 15a7.486 7.486 0 0 1 5.855 2.812A8.224 8.224 0 0 1 12 20.25a8.224 8.224 0 0 1-5.855-2.438Z" clipRule="evenodd" />
    </svg>
);

const BotIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M12 2C6.486 2 2 6.486 2 12s4.486 10 10 10 10-4.486 10-10S17.514 2 12 2zm0 18c-4.411 0-8-3.589-8-8s3.589-8 8-8 8 3.589 8 8-3.589 8-8 8z"/>
      <path d="M12 17c2.206 0 4-1.794 4-4h-8c0 2.206 1.794 4 4 4zm-2-8a1 1 0 100-2 1 1 0 000 2zm4 0a1 1 0 100-2 1 1 0 000 2z"/>
    </svg>
);

const TypingIndicator = () => (
    <div className="flex items-center gap-2">
        <svg width="24" height="24" viewBox="0 0 24 24" className="w-5 h-5 text-primary">
            <circle className="animate-pulse-fast" cx="4" cy="12" r="2" />
            <circle className="animate-pulse-fast" style={{animationDelay: '0.2s'}} cx="12" cy="12" r="2" />
            <circle className="animate-pulse-fast" style={{animationDelay: '0.4s'}} cx="20" cy="12" r="2" />
        </svg>
        <span className="text-sm text-text-muted">AI is thinking...</span>
        <style>{`
            @keyframes pulse-fast {
                0%, 100% { opacity: 1; transform: scale(1); }
                50% { opacity: 0.5; transform: scale(0.9); }
            }
            .animate-pulse-fast { animation: pulse-fast 1.5s cubic-bezier(0.4, 0, 0.6, 1) infinite; fill: currentColor; }
        `}</style>
    </div>
)

export const Chatbot: React.FC = () => {
    const { currentUser } = useAuth();
    const [chat, setChat] = useState<Chat | null>(null);
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (currentUser) {
            if (!process.env.API_KEY) {
                console.error("API_KEY environment variable not set");
                return;
            }
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const chatSession = ai.chats.create({ 
                model: 'gemini-2.5-flash',
                systemInstruction: "You are a helpful and friendly chatbot for an app called InfoClear that helps users detect misinformation. Your goal is to assist users in understanding content, not to perform the primary analysis. Keep your answers concise and helpful."
             });
            setChat(chatSession);
            setMessages([{ role: 'model', content: "Hello! I'm the InfoClear AI assistant. You can ask me questions about misinformation, how to spot fake news, or for help using this application." }]);
        } else {
            setChat(null);
            setMessages([]);
        }
    }, [currentUser]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isLoading]);

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim() || !chat || isLoading) return;

        const userMessage: ChatMessage = { role: 'user', content: input };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        try {
            const result = await chat.sendMessageStream({ message: input });
            let text = '';
            // Add an empty message placeholder for the model's response
            setMessages(prev => [...prev, { role: 'model', content: '' }]);

            for await (const chunk of result) {
                text += chunk.text;
                setMessages(prev => {
                    const newMessages = [...prev];
                    newMessages[newMessages.length - 1].content = text;
                    return newMessages;
                });
            }
        } catch (error) {
            console.error("Error sending message:", error);
            setMessages(prev => [...prev, { role: 'model', content: "Sorry, I encountered an error. Please try again." }]);
        } finally {
            setIsLoading(false);
        }
    };

    if (!currentUser) {
        return null;
    }

    return (
        <div className="flex flex-col h-[75vh]">
            <div className="flex-1 p-4 space-y-4 overflow-y-auto font-mono">
                {messages.map((msg, index) => (
                    <div key={index} className={`flex items-start gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                        {msg.role === 'model' && <BotIcon className="w-8 h-8 text-primary flex-shrink-0 mt-1 drop-shadow-glow-primary" />}
                        <div className={`max-w-xl p-3 rounded-lg ${msg.role === 'user' ? 'bg-primary/80 text-background' : 'bg-black/30 text-gray-200 border border-primary/20'}`}>
                           <p className="whitespace-pre-wrap">
                            {msg.content}
                            {msg.role === 'model' && isLoading && index === messages.length -1 && (
                                <span className="inline-block w-2 h-4 bg-primary ml-1 animate-pulse"></span>
                            )}
                           </p>
                        </div>
                        {msg.role === 'user' && <UserIcon className="w-8 h-8 text-gray-400 flex-shrink-0 mt-1" />}
                    </div>
                ))}
                {isLoading && messages[messages.length-1].role === 'user' && (
                    <div className="flex items-start gap-3">
                        <BotIcon className="w-8 h-8 text-primary flex-shrink-0 mt-1 drop-shadow-glow-primary" />
                        <div className="max-w-md p-3 rounded-lg bg-black/30 border border-primary/20">
                           <TypingIndicator />
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>
            <div className="p-4 border-t border-primary/20">
                <form onSubmit={handleSend} className="flex items-center gap-3">
                    <input
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        placeholder=">> Message AI Assistant..."
                        disabled={isLoading}
                        className="flex-1 w-full p-3 rounded-md text-gray-200 font-mono input-futuristic"
                    />
                    <button type="submit" disabled={isLoading || !input.trim()} className="p-3 bg-primary/80 text-background rounded-md hover:bg-primary disabled:bg-gray-600 disabled:cursor-not-allowed transition-colors">
                        <SendIcon className="w-5 h-5" />
                    </button>
                </form>
            </div>
        </div>
    );
};