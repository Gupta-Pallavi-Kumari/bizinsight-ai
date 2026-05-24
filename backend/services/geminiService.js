import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
dotenv.config();

export const streamGemini = async function* (messages) {
    if (!process.env.GEMINI_API_KEY) throw new Error("GEMINI_API_KEY is missing");

    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    
    // Format messages for Gemini SDK specifications
    let systemInstruction = undefined;
    const formattedMessages = [];
    
    for (const msg of messages) {
        if (msg.role === 'system') {
            systemInstruction = msg.content;
        } else {
            formattedMessages.push({
                role: msg.role === 'assistant' ? 'model' : 'user',
                parts: [{ text: msg.content }]
            });
        }
    }

    const modelOptions = { model: 'gemini-1.5-flash' };
    if (systemInstruction) {
        modelOptions.systemInstruction = systemInstruction;
    }

    const model = genAI.getGenerativeModel(modelOptions);

    const responseStream = await model.generateContentStream({
        contents: formattedMessages
    });

    for await (const chunk of responseStream.stream) {
        const chunkText = chunk.text();
        if (chunkText) yield chunkText;
    }
};
