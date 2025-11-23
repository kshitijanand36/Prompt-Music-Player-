import { GoogleGenerativeAI } from "@google/generative-ai";

export const getMusicIntent = async (text, apiKey) => {
    if (!apiKey) throw new Error('API Key is required');

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const prompt = `
    You are a music assistant. Extract the song name and artist from the user's request. 
    Return a JSON object with keys 'song' and 'artist'. 
    If the user wants to play a specific genre or mood, return a search query in 'query'. 
    Example: {'song': 'Bohemian Rhapsody', 'artist': 'Queen'} or {'query': 'relaxing jazz music'}. 
    Only return the JSON string, no markdown formatting.
    
    User Request: ${text}
    `;

    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const textResponse = response.text();
        console.log("Raw Gemini response:", textResponse);

        // Clean up potential markdown code blocks if Gemini adds them
        const cleanJson = textResponse.replace(/```json/g, '').replace(/```/g, '').trim();

        return JSON.parse(cleanJson);
    } catch (e) {
        console.error("Failed to parse Gemini response", e);
        return null;
    }
};
