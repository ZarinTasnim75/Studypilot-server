// src/routes/ai.ts
import { Router } from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';
const router = Router();
// Alias that always resolves to Google's currently active Flash model
const MODEL_NAME = 'gemini-flash-latest';
// 1. AI Content Generator: Study Notes & Roadmap
router.post('/generate-notes', async (req, res) => {
    try {
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey) {
            console.error('❌ CRITICAL ERROR: GEMINI_API_KEY is missing in backend .env');
            return res.status(500).json({ error: 'GEMINI_API_KEY is missing in backend .env' });
        }
        const { topic, depth, includeRoadmap } = req.body;
        if (!topic)
            return res.status(400).json({ error: 'Topic is required.' });
        const prompt = `You are StudyPilot AI, an expert academic tutor. 
Generate comprehensive, structured study material for the topic: "${topic}".
Output Depth level: ${depth || 'Detailed Guide'}.

Please format your response in clear Markdown with the following sections:
1. Key Concepts & Summary
2. Detailed Explanation
3. 3 Quick Flashcard Q&As
${includeRoadmap ? '4. 5-Step Learning Roadmap with Actionable Milestones' : ''}`;
        // Initialize Google Gen AI
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({ model: MODEL_NAME });
        const result = await model.generateContent(prompt);
        const resultText = result.response.text();
        if (!resultText) {
            return res.status(500).json({ error: 'AI produced empty content.' });
        }
        return res.status(200).json({ result: resultText });
    }
    catch (error) {
        console.error('❌ Gemini Notes Error:', error?.message || error);
        return res.status(500).json({ error: error?.message || 'Failed to generate study notes.' });
    }
});
// 2. AI Chat Assistant
// src/routes/ai.ts
router.post('/chat', async (req, res) => {
    try {
        const apiKey = process.env.GEMINI_API_KEY;
        if (!apiKey)
            return res.status(500).json({ error: 'GEMINI_API_KEY is missing.' });
        const { messages } = req.body;
        if (!messages || !Array.isArray(messages)) {
            return res.status(400).json({ error: 'Message history is required.' });
        }
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({
            model: 'gemini-flash-latest',
            systemInstruction: 'You are StudyPilot AI Chatbot, an expert academic tutor. Provide clear, helpful, and concise answers.',
        });
        // 1. Format raw messages from frontend
        const formatted = messages.map((m) => ({
            role: m.role === 'user' ? 'user' : 'model',
            parts: [{ text: m.content }],
        }));
        // 2. Drop leading 'model' messages so history strictly starts with 'user'
        while (formatted.length > 0 && formatted[0].role === 'model') {
            formatted.shift();
        }
        if (formatted.length === 0) {
            return res.status(400).json({ error: 'No user messages found in history.' });
        }
        // 3. Extract the last user message as current prompt
        const lastMessage = formatted.pop();
        const lastUserText = lastMessage?.parts[0]?.text || '';
        // 4. Send clean history to Gemini
        const chat = model.startChat({ history: formatted });
        const result = await chat.sendMessage(lastUserText);
        const reply = result.response.text();
        return res.status(200).json({ reply });
    }
    catch (error) {
        console.error('❌ Gemini Chat Error:', error?.message || error);
        return res.status(500).json({ error: error?.message || 'Chat service error.' });
    }
});
export default router;
