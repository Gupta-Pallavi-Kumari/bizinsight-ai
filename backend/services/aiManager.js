import { streamGroq } from './groqService.js';
import { streamGemini } from './geminiService.js';
import { streamOpenRouter } from './openrouterService.js';

const MAX_RETRIES_PER_API = 2;

export const handleChatStream = async (messages, res) => {
    // 1. Try Groq (Fastest - Primary)
    if (await tryApiStream(streamGroq, messages, res, 'Groq')) return;

    // 2. Try Gemini (Backup)
    if (await tryApiStream(streamGemini, messages, res, 'Gemini')) return;

    // 3. Try OpenRouter (Secondary Backup)
    if (await tryApiStream(streamOpenRouter, messages, res, 'OpenRouter')) return;

    // 4. Fallback response if all fail
    sendFallbackResponse(res);
};

const tryApiStream = async (apiGeneratorFunc, messages, res, apiName) => {
    for (let attempt = 1; attempt <= MAX_RETRIES_PER_API; attempt++) {
        try {
            console.log(`[${apiName}] Attempt ${attempt}...`);
            const generator = await apiGeneratorFunc(messages);
            
            let firstChunkReceived = false;
            
            for await (const chunk of generator) {
                if (!firstChunkReceived) {
                    firstChunkReceived = true;
                    console.log(`[${apiName}] Stream successfully established.`);
                }
                // Send chunk to frontend
                res.write(`data: ${JSON.stringify({ content: chunk })}\n\n`);
            }
            
            if (firstChunkReceived) {
                res.write('data: [DONE]\n\n');
                res.end();
                return true; 
            }
        } catch (error) {
            console.error(`[${apiName}] Attempt ${attempt} failed:`, error.message);
            // If it fails AFTER streaming started, we must close the stream cleanly.
            if (res.headersSent) {
                res.write(`data: ${JSON.stringify({ error: '\n\n[Connection interrupted. Please try asking again.]' })}\n\n`);
                res.write('data: [DONE]\n\n');
                res.end();
                return true; 
            }
        }
    }
    console.log(`[${apiName}] Exhausted all attempts.`);
    return false; // Proceed to next API fallback
};

const sendFallbackResponse = (res) => {
    const fallbackMessage = "I'm currently experiencing high traffic and my AI services are temporarily unavailable. Please try again in a few moments. I apologize for the inconvenience!";
    res.write(`data: ${JSON.stringify({ content: fallbackMessage })}\n\n`);
    res.write('data: [DONE]\n\n');
    res.end();
};
