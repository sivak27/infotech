import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, ImagePart, NewsArticle, TextAnalysisProfile } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const analysisResponseSchema = {
    type: Type.OBJECT,
    properties: {
        verdict: {
            type: Type.STRING,
            description: "A short, descriptive verdict from the allowed list: 'Authentic', 'Potentially Misleading', 'High Risk', 'Uncertain', 'Coordinated Misinformation', 'Consistent Narrative', 'Mixed Signals', 'Largely Authentic'."
        },
        confidence: {
            type: Type.NUMBER,
            description: "A confidence score from 0 to 100 for the verdict."
        },
        keyPoints: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "A bulleted list of key findings, red flags, or comparative points."
        },
        explanation: {
            type: Type.STRING,
            description: "A detailed explanation of the reasoning behind the verdict. For comparisons, this should detail similarities and differences."
        },
        redFlags: {
            type: Type.ARRAY,
            items: {
                type: Type.OBJECT,
                properties: {
                    type: { type: Type.STRING, description: "The category of the red flag (e.g., 'Phishing Indicator', 'Domain Reputation', 'Misleading Content')." },
                    description: { type: Type.STRING, description: "A detailed description of the specific red flag found." }
                },
                required: ["type", "description"]
            },
            description: "An array of specific red flags or security warnings identified during the analysis. If none are found, this should be an empty array."
        }
    },
    required: ["verdict", "confidence", "keyPoints", "explanation"]
};

const newsResponseSchema = {
    type: Type.ARRAY,
    items: {
        type: Type.OBJECT,
        properties: {
            title: { type: Type.STRING },
            summary: { type: Type.STRING },
            source: { type: Type.STRING },
        },
        required: ["title", "summary", "source"],
    }
};

const parseAndValidateResult = (jsonString: string): AnalysisResult => {
    try {
        // Attempt to gracefully handle markdown-wrapped JSON
        const sanitizedString = jsonString.trim().replace(/^```json\s*|```\s*$/g, '');
        const parsed = JSON.parse(sanitizedString);
        
        if (typeof parsed.verdict !== 'string' || 
            typeof parsed.confidence !== 'number' ||
            !Array.isArray(parsed.keyPoints) ||
            typeof parsed.explanation !== 'string') {
            throw new Error("Parsed JSON does not match the AnalysisResult structure.");
        }
        
        if (parsed.redFlags && !Array.isArray(parsed.redFlags)) {
            console.warn("Parsed JSON 'redFlags' is not an array, ignoring.");
            delete parsed.redFlags;
        }

        return parsed as AnalysisResult;
    } catch (e) {
        console.error("Failed to parse or validate Gemini response:", e, "Original string:", jsonString);
        throw new Error("The AI returned an unexpected response format. Please try again.");
    }
};


export const analyzeText = async (text: string, profile: TextAnalysisProfile): Promise<AnalysisResult> => {
    
    if (profile === 'web') {
        const webPrompt = `Analyze the following text for misinformation, fake news, and malicious links, using Google Search to find up-to-date information. Assess its language, sources, and claims based on current events and web data.
        
Your response MUST be a single JSON object matching this structure:
{
  "verdict": "'Authentic' | 'Potentially Misleading' | 'High Risk' | 'Uncertain'",
  "confidence": number (0-100),
  "keyPoints": string[],
  "explanation": "A detailed explanation of your reasoning."
}

Text to analyze: "${text}"`;

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: webPrompt,
            config: {
                tools: [{googleSearch: {}}],
            },
        });

        const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
        const sources = groundingChunks
            .filter(chunk => chunk.web && chunk.web.uri && chunk.web.title)
            .map(chunk => ({
                uri: chunk.web.uri,
                title: chunk.web.title,
            }));
        
        const analysisResult = parseAndValidateResult(response.text);
        analysisResult.sources = sources;
        
        return analysisResult;
    }

    const prompt = `Analyze the following text for misinformation, fake news, and malicious links. Assess its language, sources, and claims. Provide a structured analysis. Text to analyze: "${text}"`;
    
    let modelName: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const config: any = {
        responseMimeType: "application/json",
        responseSchema: analysisResponseSchema,
    };

    switch (profile) {
        case 'quick':
            modelName = "gemini-2.5-flash-lite";
            config.temperature = 0.2;
            break;
        case 'deep':
            modelName = "gemini-2.5-pro";
            config.temperature = 0.3;
            config.thinkingConfig = { thinkingBudget: 32768 };
            break;
        case 'standard':
        default:
            modelName = "gemini-2.5-pro";
            config.temperature = 0.2;
            break;
    }

    const response = await ai.models.generateContent({
        model: modelName,
        contents: prompt,
        config: config,
    });

    return parseAndValidateResult(response.text);
};

export const analyzeUrl = async (url: string): Promise<AnalysisResult> => {
    const prompt = `Perform a comprehensive investigation of the following URL. Your analysis should go beyond the content on the page itself. Use Google Search extensively to:
1.  **Assess Domain Reputation:** Check for the website's reputation, history, and any known associations with misinformation or scams. Look for reviews, scam reports, or mentions on fact-checking sites.
2.  **Verify Key Claims:** Identify the main claims made in the content and cross-reference them with multiple independent and reputable news sources.
3.  **Analyze for Phishing Indicators:** Look for signs of phishing, such as misleading subdomains, use of IP addresses, non-standard characters, or attempts to mimic legitimate sites.
4.  **Detect Malicious Intent:** Look for signs of malware distribution or other malicious activities associated with the domain.

Provide a detailed report in a single JSON object. If any security risks or specific manipulation tactics (like phishing indicators) are found, detail them in the 'redFlags' array. Your response must be grounded in the search results.

Your response MUST be a single JSON object matching this structure:
{
  "verdict": "'Authentic' | 'Potentially Misleading' | 'High Risk' | 'Uncertain'",
  "confidence": number (0-100),
  "keyPoints": string[],
  "explanation": "A detailed explanation of your reasoning, including findings about domain reputation and external verification of claims.",
  "redFlags": [{ "type": "Warning Type", "description": "Details about the warning." }] | []
}

URL to analyze: "${url}"`;

    const response = await ai.models.generateContent({
        model: "gemini-2.5-pro", // Upgraded model for more thorough analysis
        contents: prompt,
        config: {
            tools: [{googleSearch: {}}],
            temperature: 0.1, // Lower temperature for more factual, less creative responses
        },
    });

    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    const sources = groundingChunks
        .filter(chunk => chunk.web && chunk.web.uri && chunk.web.title)
        .map(chunk => ({
            uri: chunk.web.uri,
            title: chunk.web.title,
        }));
    
    const analysisResult = parseAndValidateResult(response.text);
    analysisResult.sources = sources;
    
    return analysisResult;
};

export const analyzeImage = async (image: ImagePart, text?: string): Promise<AnalysisResult> => {
    const textPrompt = `You are a misinformation expert. Analyze the provided image for signs of manipulation (photoshopping, AI generation), out-of-context usage, or association with known misinformation. If text is provided, analyze it in conjunction with the image to determine the overall claim's validity. Provide a structured JSON response. Additional text context: "${text || 'No additional text provided.'}"`;
    
    const imagePart = {
        inlineData: image,
    };
    
    const textPart = {
        text: textPrompt,
    };

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: { parts: [imagePart, textPart] },
        config: {
            responseMimeType: "application/json",
            responseSchema: analysisResponseSchema,
            temperature: 0.3,
        },
    });

    return parseAndValidateResult(response.text);
};

export const analyzeImageBatch = async (images: ImagePart[], text?: string, useDeepAnalysis?: boolean): Promise<AnalysisResult> => {
    const textPrompt = `You are a misinformation expert. Analyze the following collection of images together. Look for a common narrative, theme, or campaign. Assess if they are being used collectively to mislead. Also analyze any additional text context provided. Provide a single, consolidated structured JSON response that covers the entire batch. Additional text context: "${text || 'No additional text provided.'}"`;

    const contents = {
        parts: [
            ...images.map(image => ({ inlineData: image })),
            { text: textPrompt }
        ]
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const config: any = {
        responseMimeType: "application/json",
        responseSchema: analysisResponseSchema,
        temperature: 0.4,
    };
    
    if (useDeepAnalysis) {
        config.thinkingConfig = { thinkingBudget: 32768 };
    }
    
    const response = await ai.models.generateContent({
        model: "gemini-2.5-pro", // Using pro for better multi-image reasoning
        contents: contents,
        config: config,
    });

    return parseAndValidateResult(response.text);
};

export const compareImageAnalyses = async (results: AnalysisResult[]): Promise<AnalysisResult> => {
    const prompt = `You are an expert misinformation analyst. The user has provided you with a set of individual analyses for multiple images. Your task is to perform a comparative analysis.
1. Summarize the findings for each image briefly.
2. Identify any common patterns, themes, or narratives across the images.
3. Highlight any contradictions or inconsistencies between the images or their analyses.
4. Provide an overall summary verdict for the entire set of images.
The input is a JSON stringified array of analysis objects. Provide your output in the standard analysis JSON format. The 'verdict' should reflect the overall assessment (e.g., 'Coordinated Misinformation', 'Consistent Narrative', 'Mixed Signals', 'Largely Authentic'). The 'explanation' should contain your detailed comparison, and 'keyPoints' should list the most critical comparative findings.
Here is the data: ${JSON.stringify(results.map(({imagePreview, ...rest}) => rest))}`; // remove preview from payload

    const response = await ai.models.generateContent({
        model: "gemini-2.5-pro",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: analysisResponseSchema,
            temperature: 0.3,
        },
    });

    return parseAndValidateResult(response.text);
};


export const fetchRealtimeNews = async (language: string = 'English'): Promise<NewsArticle[]> => {
    const prompt = `Generate a list of 6 diverse, current, and impactful news headlines from around the world in ${language}. For each, provide a brief, neutral summary and a plausible news source. The title, summary, and source should all be in ${language}.`;
    
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: newsResponseSchema,
            temperature: 0.8,
        },
    });

    try {
        const parsed = JSON.parse(response.text) as NewsArticle[];
        if (!Array.isArray(parsed) || parsed.some(item => !item.title || !item.summary || !item.source)) {
            throw new Error("Invalid news article format");
        }
        return parsed;
    } catch (e) {
        console.error("Failed to parse news response:", e);
        throw new Error("Could not fetch real-time news due to an unexpected format.");
    }
};