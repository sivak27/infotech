import React from 'react';

interface AboutModalProps {
  onClose: () => void;
}

const CloseIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className={className}>
        <path d="M6.28 5.22a.75.75 0 00-1.06 1.06L8.94 10l-3.72 3.72a.75.75 0 101.06 1.06L10 11.06l3.72 3.72a.75.75 0 101.06-1.06L11.06 10l3.72-3.72a.75.75 0 00-1.06-1.06L10 8.94 6.28 5.22z" />
    </svg>
);

export const AboutModal: React.FC<AboutModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 animate-fade-in-fast">
      <div className="prism-panel w-full max-w-2xl m-4 relative max-h-[90vh] flex flex-col">
        <div className="prism-panel-content flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-primary/20 flex justify-between items-center">
                <h2 className="text-3xl font-bold font-orbitron text-primary text-glow-primary">About InfoClear</h2>
                <button onClick={onClose} className="text-gray-400 hover:text-white transition-colors">
                    <CloseIcon className="w-6 h-6" />
                </button>
            </div>
            <div className="p-6 overflow-y-auto space-y-6 font-mono">
                <section>
                    <h3 className="text-xl font-bold font-orbitron text-primary/80 uppercase">What is InfoClear?</h3>
                    <p className="mt-2 text-text-base">
                        InfoClear is an advanced tool designed to combat the spread of misinformation. It leverages the power of cutting-edge AI to provide users with a deeper understanding of the content they encounter online, whether it's a news article, a social media post, or an image.
                    </p>
                </section>
                <section>
                    <h3 className="text-xl font-bold font-orbitron text-primary/80 uppercase">How It Works</h3>
                    <p className="mt-2 text-text-base">
                        Our application uses Google's powerful Gemini family of AI models to perform a multi-faceted analysis:
                    </p>
                    <ul className="list-none mt-2 space-y-2 text-text-muted">
                        <li className="flex items-start">
                            <span className="text-primary/80 mr-2">»</span>
                            <span><strong>Text Analysis:</strong> The AI scans for manipulative language, checks for consistency, evaluates the credibility of claims, and can use Google Search for real-time fact-checking.</span>
                        </li>
                        <li className="flex items-start">
                            <span className="text-primary/80 mr-2">»</span>
                            <span><strong>Image Analysis:</strong> The AI looks for signs of digital alteration, AI generation, or out-of-context usage. When multiple images are submitted, it can identify a common narrative or campaign.</span>
                        </li>
                        <li className="flex items-start">
                            <span className="text-primary/80 mr-2">»</span>
                            <span><strong>Confidence Score:</strong> Based on its findings, the AI generates a verdict and a confidence score to help you quickly assess the potential risk of the content.</span>
                        </li>
                    </ul>
                </section>
                <section>
                    <h3 className="text-xl font-bold font-orbitron text-primary/80 uppercase">Manually Checking Links</h3>
                    <p className="mt-2 text-text-base">
                        Beyond AI analysis, you can perform these manual checks to increase your confidence in a website's legitimacy:
                    </p>
                    <ul className="list-none mt-2 space-y-2 text-text-muted">
                        <li className="flex items-start">
                            <span className="text-primary/80 mr-2">»</span>
                            <span><strong>Look for HTTPS:</strong> A legitimate website should use <code>https://</code> at the beginning of the URL and show a padlock icon. This indicates the connection is secure, though it does not guarantee the site itself is safe.</span>
                        </li>
                        <li className="flex items-start">
                            <span className="text-primary/80 mr-2">»</span>
                            <span><strong>Check for Professionalism:</strong> Be wary of websites with poor spelling, grammar, or unprofessional design, as these are often signs of fake sites.</span>
                        </li>
                        <li className="flex items-start">
                            <span className="text-primary/80 mr-2">»</span>
                            <span><strong>Find Contact Information:</strong> Look for a contact page with a legitimate physical address, phone number, and email address.</span>
                        </li>
                        <li className="flex items-start">
                            <span className="text-primary/80 mr-2">»</span>
                            <span><strong>Read Reviews and Check Social Media:</strong> Search for the company's name online to see what other users are saying and check for an official social media presence.</span>
                        </li>
                        <li className="flex items-start">
                            <span className="text-primary/80 mr-2">»</span>
                            <span><strong>Look for a Privacy Policy:</strong> Legitimate websites typically have a privacy policy page that explains how they handle user data.</span>
                        </li>
                    </ul>
                </section>
                 <section>
                    <h3 className="text-xl font-bold font-orbitron text-primary/80 uppercase">Understanding URL Structure</h3>
                    <p className="mt-2 text-text-base">
                        A URL (Uniform Resource Locator) has several parts that tell your browser where to find a resource on the internet. Understanding them can help you spot suspicious links.
                    </p>
                    <ul className="list-none mt-2 space-y-2 text-text-muted">
                        <li className="flex items-start">
                            <span className="text-primary/80 mr-2">»</span>
                            <span><strong>Protocol:</strong> Starts with a protocol, most commonly <code>http://</code> or <code>https://</code>. The 's' in https stands for secure.</span>
                        </li>
                        <li className="flex items-start">
                            <span className="text-primary/80 mr-2">»</span>
                            <span><strong>Domain Name:</strong> The main address of the website, like <code>www.example.com</code>. Pay close attention to this part for misspellings that mimic real sites.</span>
                        </li>
                        <li className="flex items-start">
                            <span className="text-primary/80 mr-2">»</span>
                            <span><strong>Path:</strong> The specific page or resource on the server, such as <code>/page</code> or <code>/news/article.html</code>.</span>
                        </li>
                        <li className="flex items-start">
                            <span className="text-primary/80 mr-2">»</span>
                            <span><strong>Query Parameters:</strong> Optional key-value pairs after a <code>?</code>, like <code>?id=123&source=email</code>, used to send extra info to the server.</span>
                        </li>
                        <li className="flex items-start">
                            <span className="text-primary/80 mr-2">»</span>
                            <span><strong>Port:</strong> An optional number after the domain (e.g., <code>:8080</code>) specifying the "gate" to access resources on the server. Rarely seen in everyday browsing.</span>
                        </li>
                    </ul>
                </section>
                <section>
                    <h3 className="text-xl font-bold font-orbitron text-primary/80 uppercase">Common URL Errors</h3>
                    <p className="mt-2 text-text-base">
                        A URL might be invalid or lead to an error if it contains:
                    </p>
                    <ul className="list-none mt-2 space-y-2 text-text-muted">
                        <li className="flex items-start">
                            <span className="text-primary/80 mr-2">»</span>
                            <span><strong>Incorrect Formatting:</strong> Small typos matter, like missing the second forward slash after the protocol (e.g., <code>http:/example.com</code> instead of <code>http://example.com</code>).</span>
                        </li>
                        <li className="flex items-start">
                            <span className="text-primary/80 mr-2">»</span>
                            <span><strong>Unsafe Characters:</strong> URLs cannot contain spaces or certain symbols unless they are properly encoded (e.g., a space becomes <code>%20</code>).</span>
                        </li>
                        <li className="flex items-start">
                            <span className="text-primary/80 mr-2">»</span>
                            <span><strong>Incorrect Slashes:</strong> Web addresses use forward slashes (<code>/</code>). Using backslashes (<code>\</code>) will not work.</span>
                        </li>
                        <li className="flex items-start">
                            <span className="text-primary/80 mr-2">»</span>
                            <span><strong>Non-ASCII Characters:</strong> Characters not found in the standard English alphabet (like é or ü) must be specially encoded to work correctly in a URL.</span>
                        </li>
                    </ul>
                </section>
                <section>
                    <h3 className="text-xl font-bold font-orbitron text-primary/80 uppercase">Disclaimer</h3>
                    <div className="mt-2 p-4 border-l-4 border-yellow-500 bg-yellow-900/30 text-yellow-200 rounded-r-lg">
                        <p className="font-bold">AI analysis is a tool, not a final verdict.</p>
                        <p className="mt-1 text-sm">
                            While powerful, AI models are not infallible. They can make mistakes, misinterpret context, or lack access to the very latest information. The analysis provided by InfoClear should be used as a supplementary guide to aid your own judgment. Always consider multiple sources and think critically.
                        </p>
                    </div>
                </section>
            </div>
            <div className="p-4 bg-black/30 border-t border-primary/20 text-right mt-auto">
                <button
                    onClick={onClose}
                    className="font-bold py-2 px-6 btn-primary"
                >
                    CLOSE
                </button>
            </div>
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
  );
};