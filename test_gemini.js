import { GoogleGenerativeAI } from "@google/generative-ai";
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.join(__dirname, '.env');

// Simple .env parser
const envContent = fs.readFileSync(envPath, 'utf-8');
const env = {};
envContent.split('\n').forEach(line => {
    const [key, value] = line.split('=');
    if (key && value) {
        env[key.trim()] = value.trim();
    }
});

const apiKey = env.VITE_GEMINI_API_KEY;

if (!apiKey) {
    console.error("API Key not found in .env");
    process.exit(1);
}

console.log("Testing Gemini with API Key: " + apiKey.substring(0, 5) + "...");

const genAI = new GoogleGenerativeAI(apiKey);
const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

async function testGemini() {
    const text = "play some sad songs";
    console.log("Input:", text);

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
        console.log("Raw Response:", textResponse);

        const cleanJson = textResponse.replace(/```json/g, '').replace(/```/g, '').trim();
        console.log("Parsed JSON:", JSON.parse(cleanJson));
    } catch (e) {
        console.error("Error:", e);
    }
}

testGemini();
